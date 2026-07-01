using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PDF2JSON.API.Data;
using PDF2JSON.API.Models;
using PDF2JSON.API.Services;

namespace PDF2JSON.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ExtractionController : ControllerBase
{
    private readonly AppDbContext _dbContext;
    private readonly QueueService _queueService;
    private readonly OllamaService _ollamaService;
    private readonly ILogger<ExtractionController> _logger;
    private readonly IWebHostEnvironment _environment;

    public ExtractionController(
        AppDbContext dbContext,
        QueueService queueService,
        OllamaService ollamaService,
        ILogger<ExtractionController> logger,
        IWebHostEnvironment environment)
    {
        _dbContext = dbContext;
        _queueService = queueService;
        _ollamaService = ollamaService;
        _logger = logger;
        _environment = environment;
    }

    /// <summary>
    /// Upload a PDF and mapping fields to start an extraction job.
    /// Returns a Job_ID immediately for async status tracking.
    /// </summary>
    [HttpPost("upload")]
    [RequestSizeLimit(50_000_000)] // 50MB limit
    public async Task<IActionResult> Upload([FromForm] IFormFile pdfFile, [FromForm] string mappingFieldsJson)
    {
        if (pdfFile == null || pdfFile.Length == 0)
        {
            return BadRequest(new { error = "PDF file is required" });
        }

        if (!pdfFile.ContentType.Contains("pdf") && !pdfFile.FileName.EndsWith(".pdf", StringComparison.OrdinalIgnoreCase))
        {
            return BadRequest(new { error = "Only PDF files are accepted" });
        }

        List<MappingField> mappingFields;
        try
        {
            mappingFields = JsonSerializer.Deserialize<List<MappingField>>(mappingFieldsJson,
                new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new();
        }
        catch (JsonException)
        {
            return BadRequest(new { error = "Invalid mapping fields JSON format" });
        }

        // Save the PDF file
        var uploadsDir = Path.Combine(_environment.ContentRootPath, "uploads");
        Directory.CreateDirectory(uploadsDir);

        var jobId = Guid.NewGuid().ToString("N");
        var fileName = $"{jobId}_{pdfFile.FileName}";
        var filePath = Path.Combine(uploadsDir, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await pdfFile.CopyToAsync(stream);
        }

        // Create job record
        var job = new ExtractionJob
        {
            JobId = jobId,
            FileName = pdfFile.FileName,
            PdfFilePath = filePath,
            MappingFieldsJson = JsonSerializer.Serialize(mappingFields),
            Status = JobStatus.Queued,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.ExtractionJobs.Add(job);
        await _dbContext.SaveChangesAsync();

        // Enqueue for processing
        _queueService.Enqueue(jobId);

        _logger.LogInformation("Job {JobId} created for file {FileName} with {FieldCount} mapping fields",
            jobId, pdfFile.FileName, mappingFields.Count);

        return Ok(new
        {
            jobId = job.JobId,
            status = job.Status.ToString(),
            message = "File uploaded and queued for processing",
            queuePosition = _queueService.Count
        });
    }

    /// <summary>
    /// Get the current status and result of a job.
    /// </summary>
    [HttpGet("status/{jobId}")]
    public async Task<IActionResult> GetStatus(string jobId)
    {
        var job = await _dbContext.ExtractionJobs.FirstOrDefaultAsync(j => j.JobId == jobId);
        if (job == null)
        {
            return NotFound(new { error = "Job not found" });
        }

        return Ok(new ExtractionResult
        {
            JobId = job.JobId,
            Status = job.Status,
            ResultJson = job.ResultJson,
            ErrorMessage = job.ErrorMessage,
            CompletedAt = job.CompletedAt
        });
    }

    /// <summary>
    /// Get all jobs with optional status filter.
    /// </summary>
    [HttpGet("jobs")]
    public async Task<IActionResult> GetJobs([FromQuery] JobStatus? status = null)
    {
        var query = _dbContext.ExtractionJobs.AsQueryable();

        if (status.HasValue)
        {
            query = query.Where(j => j.Status == status.Value);
        }

        var jobs = await query
            .OrderByDescending(j => j.CreatedAt)
            .Take(50)
            .Select(j => new
            {
                j.JobId,
                j.FileName,
                Status = j.Status.ToString(),
                j.CreatedAt,
                j.CompletedAt,
                HasResult = j.ResultJson != null
            })
            .ToListAsync();

        return Ok(jobs);
    }

    /// <summary>
    /// Download the JSON result for a completed job.
    /// </summary>
    [HttpGet("result/{jobId}")]
    public async Task<IActionResult> GetResult(string jobId)
    {
        var job = await _dbContext.ExtractionJobs.FirstOrDefaultAsync(j => j.JobId == jobId);
        if (job == null)
        {
            return NotFound(new { error = "Job not found" });
        }

        if (job.Status != JobStatus.Completed || string.IsNullOrEmpty(job.ResultJson))
        {
            return BadRequest(new { error = "Job has not completed or has no result" });
        }

        return Content(job.ResultJson, "application/json");
    }

    /// <summary>
    /// Check if Ollama AI service is available.
    /// </summary>
    [HttpGet("health")]
    public async Task<IActionResult> Health()
    {
        var ollamaAvailable = await _ollamaService.IsAvailableAsync();

        return Ok(new
        {
            status = "running",
            ollamaAvailable,
            queueSize = _queueService.Count,
            timestamp = DateTime.UtcNow
        });
    }
}
