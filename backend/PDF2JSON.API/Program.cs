using Microsoft.EntityFrameworkCore;
using PDF2JSON.API.Data;
using PDF2JSON.API.Hubs;
using PDF2JSON.API.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddOpenApi();

// Database - SQLite for R&D phase
builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlite(builder.Configuration.GetConnectionString("DefaultConnection") ?? "Data Source=pdf2json.db"));

// SignalR for real-time updates
builder.Services.AddSignalR();

// Application services
builder.Services.AddSingleton<QueueService>();
builder.Services.AddScoped<PdfExtractionService>();
builder.Services.AddHttpClient<OllamaService>();

// Background worker
builder.Services.AddHostedService<ExtractionWorker>();

// CORS - Allow Next.js frontend
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                builder.Configuration.GetValue<string>("Frontend:Url") ?? "http://localhost:3000")
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials(); // Required for SignalR
    });
});

var app = builder.Build();

// Ensure database is created
using (var scope = app.Services.CreateScope())
{
    var dbContext = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    await dbContext.Database.EnsureCreatedAsync();
}

// Configure middleware
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseCors("AllowFrontend");
app.UseAuthorization();
app.MapControllers();
app.MapHub<JobStatusHub>("/hubs/jobstatus");

Console.WriteLine(@"
╔══════════════════════════════════════════════════════════╗
║        PDF2JSON Local AI Extractor - Backend API        ║
╠══════════════════════════════════════════════════════════╣
║  API:      http://localhost:5000                        ║
║  Swagger:  http://localhost:5000/swagger                ║
║  SignalR:  http://localhost:5000/hubs/jobstatus          ║
╠══════════════════════════════════════════════════════════╣
║  Ensure Ollama is running: ollama serve                 ║
║  Model: gemma4:e4b                                      ║
╚══════════════════════════════════════════════════════════╝
");

app.Run();
