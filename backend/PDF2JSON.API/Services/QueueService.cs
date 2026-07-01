using System.Collections.Concurrent;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Services;

/// <summary>
/// In-memory job queue for R&D phase. 
/// In production, this would be replaced with Redis/RabbitMQ.
/// </summary>
public class QueueService
{
    private readonly ConcurrentQueue<string> _queue = new();
    private readonly SemaphoreSlim _signal = new(0);
    private readonly ILogger<QueueService> _logger;

    public QueueService(ILogger<QueueService> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Enqueue a job ID for processing.
    /// </summary>
    public void Enqueue(string jobId)
    {
        _queue.Enqueue(jobId);
        _signal.Release();
        _logger.LogInformation("Job {JobId} added to queue. Queue size: {Size}", jobId, _queue.Count);
    }

    /// <summary>
    /// Dequeue the next job ID, waiting if necessary.
    /// </summary>
    public async Task<string?> DequeueAsync(CancellationToken cancellationToken)
    {
        await _signal.WaitAsync(cancellationToken);
        _queue.TryDequeue(out var jobId);
        _logger.LogInformation("Job {JobId} dequeued. Remaining: {Size}", jobId, _queue.Count);
        return jobId;
    }

    public int Count => _queue.Count;
}
