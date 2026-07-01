using System.Text.Json;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;
using PDF2JSON.API.Data;
using PDF2JSON.API.Hubs;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Services;

/// <summary>
/// Background worker that processes extraction jobs from the queue.
/// Implements the async pipeline: Dequeue → PdfPig Extract → Ollama AI → Validate → Push Result
/// </summary>
public class ExtractionWorker : BackgroundService
{
    private readonly QueueService _queueService;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<ExtractionWorker> _logger;

    public ExtractionWorker(
        QueueService queueService,
        IServiceScopeFactory scopeFactory,
        ILogger<ExtractionWorker> logger)
    {
        _queueService = queueService;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("ExtractionWorker started. Waiting for jobs...");

        while (!stoppingToken.IsCancellationRequested)
        {
            try
            {
                var jobId = await _queueService.DequeueAsync(stoppingToken);
                if (jobId == null) continue;

                _logger.LogInformation("Processing job: {JobId}", jobId);
                await ProcessJobAsync(jobId, stoppingToken);
            }
            catch (OperationCanceledException) when (stoppingToken.IsCancellationRequested)
            {
                _logger.LogInformation("ExtractionWorker stopping...");
                break;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Error in worker loop");
                await Task.Delay(1000, stoppingToken); // Brief pause before retrying
            }
        }
    }

    private async Task ProcessJobAsync(string jobId, CancellationToken ct)
    {
        using var scope = _scopeFactory.CreateScope();
        var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var pdfService = scope.ServiceProvider.GetRequiredService<PdfExtractionService>();
        var ollamaService = scope.ServiceProvider.GetRequiredService<OllamaService>();
        var hubContext = scope.ServiceProvider.GetRequiredService<IHubContext<JobStatusHub>>();

        var job = await dbContext.ExtractionJobs.FirstOrDefaultAsync(j => j.JobId == jobId, ct);
        if (job == null)
        {
            _logger.LogWarning("Job {JobId} not found in database", jobId);
            return;
        }

        try
        {
            // Step 1: Update status to Processing
            await UpdateJobStatus(job, JobStatus.Processing, "กำลังเริ่มประมวลผล...", 10, dbContext, hubContext);

            // Step 2: Extract text using PdfPig
            await UpdateJobStatus(job, JobStatus.ExtractingText, "กำลังสกัดข้อความจาก PDF...", 30, dbContext, hubContext);

            var mappingFields = JsonSerializer.Deserialize<List<MappingField>>(job.MappingFieldsJson) ?? new();
            Dictionary<string, string> extractedTexts;

            if (mappingFields.Any())
            {
                extractedTexts = pdfService.ExtractTextFromRegions(job.PdfFilePath, mappingFields);
            }
            else
            {
                // If no bounding boxes, extract all text
                var allText = pdfService.ExtractAllText(job.PdfFilePath);
                extractedTexts = new Dictionary<string, string> { { "full_text", allText } };
            }

            _logger.LogInformation("Extracted {Count} text regions for job {JobId}", extractedTexts.Count, jobId);

            // Step 3: Send to Ollama AI
            await UpdateJobStatus(job, JobStatus.CallingAI, "กำลังส่งข้อมูลให้ AI ประมวลผล...", 50, dbContext, hubContext);

            var jsonResult = await ollamaService.ExtractToJsonAsync(extractedTexts, mappingFields);

            // Step 4: Validate JSON
            await UpdateJobStatus(job, JobStatus.Validating, "กำลังตรวจสอบความถูกต้อง...", 80, dbContext, hubContext);

            // Validate the JSON structure
            var parsedJson = JsonDocument.Parse(jsonResult);
            var formattedJson = JsonSerializer.Serialize(
                parsedJson.RootElement,
                new JsonSerializerOptions 
                { 
                    WriteIndented = true,
                    Encoder = System.Text.Encodings.Web.JavaScriptEncoder.UnsafeRelaxedJsonEscaping
                });

            // Step 5: Complete
            job.ResultJson = formattedJson;
            job.Status = JobStatus.Completed;
            job.CompletedAt = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(ct);

            await UpdateJobStatus(job, JobStatus.Completed, "ประมวลผลเสร็จสิ้น!", 100, dbContext, hubContext);
            _logger.LogInformation("Job {JobId} completed successfully", jobId);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Job {JobId} failed", jobId);
            job.Status = JobStatus.Failed;
            job.ErrorMessage = ex.Message;
            job.CompletedAt = DateTime.UtcNow;
            await dbContext.SaveChangesAsync(ct);

            await UpdateJobStatus(job, JobStatus.Failed, $"เกิดข้อผิดพลาด: {ex.Message}", 0, dbContext, hubContext);
        }
    }

    private async Task UpdateJobStatus(
        ExtractionJob job,
        JobStatus status,
        string statusText,
        int progress,
        AppDbContext dbContext,
        IHubContext<JobStatusHub> hubContext)
    {
        job.Status = status;
        await dbContext.SaveChangesAsync();

        var update = new JobStatusUpdate
        {
            JobId = job.JobId,
            Status = status,
            StatusText = statusText,
            Progress = progress,
            ResultJson = job.ResultJson,
            ErrorMessage = job.ErrorMessage
        };

        await hubContext.Clients.Group(job.JobId).SendAsync("JobStatusChanged", update);
        _logger.LogInformation("Job {JobId} status: {Status} ({Progress}%)", job.JobId, statusText, progress);
    }
}
