using Microsoft.AspNetCore.SignalR;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Hubs;

/// <summary>
/// SignalR Hub for pushing real-time job status updates to the frontend.
/// </summary>
public class JobStatusHub : Hub
{
    private readonly ILogger<JobStatusHub> _logger;

    public JobStatusHub(ILogger<JobStatusHub> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Client joins a group for a specific job to receive updates.
    /// </summary>
    public async Task JoinJobGroup(string jobId)
    {
        await Groups.AddToGroupAsync(Context.ConnectionId, jobId);
        _logger.LogInformation("Client {ConnectionId} joined group for job {JobId}", Context.ConnectionId, jobId);
    }

    /// <summary>
    /// Client leaves a job group.
    /// </summary>
    public async Task LeaveJobGroup(string jobId)
    {
        await Groups.RemoveFromGroupAsync(Context.ConnectionId, jobId);
        _logger.LogInformation("Client {ConnectionId} left group for job {JobId}", Context.ConnectionId, jobId);
    }

    public override async Task OnConnectedAsync()
    {
        _logger.LogInformation("Client connected: {ConnectionId}", Context.ConnectionId);
        await base.OnConnectedAsync();
    }

    public override async Task OnDisconnectedAsync(Exception? exception)
    {
        _logger.LogInformation("Client disconnected: {ConnectionId}", Context.ConnectionId);
        await base.OnDisconnectedAsync(exception);
    }
}
