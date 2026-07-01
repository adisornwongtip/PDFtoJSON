namespace PDF2JSON.API.Models;

public class BoundingBox
{
    public double X1 { get; set; }
    public double Y1 { get; set; }
    public double X2 { get; set; }
    public double Y2 { get; set; }
}

public class MappingField
{
    public string Key { get; set; } = string.Empty;
    public BoundingBox Bbox { get; set; } = new();
}

public class ExtractionRequest
{
    public IFormFile? PdfFile { get; set; }
    public string? PdfBase64 { get; set; }
    public List<MappingField> MappingFields { get; set; } = new();
}

public class ExtractionJob
{
    public int Id { get; set; }
    public string JobId { get; set; } = Guid.NewGuid().ToString("N");
    public string FileName { get; set; } = string.Empty;
    public string PdfFilePath { get; set; } = string.Empty;
    public string MappingFieldsJson { get; set; } = "[]";
    public JobStatus Status { get; set; } = JobStatus.Queued;
    public string? ResultJson { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CompletedAt { get; set; }
}

public enum JobStatus
{
    Queued = 0,
    Processing = 1,
    ExtractingText = 2,
    CallingAI = 3,
    Validating = 4,
    Completed = 5,
    Failed = 6
}

public class ExtractionResult
{
    public string JobId { get; set; } = string.Empty;
    public JobStatus Status { get; set; }
    public string? ResultJson { get; set; }
    public string? ErrorMessage { get; set; }
    public DateTime? CompletedAt { get; set; }
}

public class JobStatusUpdate
{
    public string JobId { get; set; } = string.Empty;
    public JobStatus Status { get; set; }
    public string StatusText { get; set; } = string.Empty;
    public string? ResultJson { get; set; }
    public string? ErrorMessage { get; set; }
    public int Progress { get; set; }
}
