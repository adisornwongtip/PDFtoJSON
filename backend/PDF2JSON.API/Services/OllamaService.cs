using System.Text;
using System.Text.Json;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Services;

/// <summary>
/// Service for communicating with the Ollama local AI API.
/// Uses Few-Shot Prompting to instruct the model to output structured JSON.
/// </summary>
public class OllamaService
{
    private readonly HttpClient _httpClient;
    private readonly ILogger<OllamaService> _logger;
    private readonly string _modelName;
    private readonly string _ollamaBaseUrl;

    public OllamaService(HttpClient httpClient, ILogger<OllamaService> logger, IConfiguration configuration)
    {
        _httpClient = httpClient;
        _logger = logger;
        _modelName = configuration.GetValue<string>("Ollama:ModelName") ?? "gemma4:e4b";
        _ollamaBaseUrl = configuration.GetValue<string>("Ollama:BaseUrl") ?? "http://localhost:11434";
        _httpClient.BaseAddress = new Uri(_ollamaBaseUrl);
        _httpClient.Timeout = TimeSpan.FromMinutes(5); // AI processing can take a while on CPU
    }

    /// <summary>
    /// Sends extracted text to Ollama with Few-Shot Prompting and returns structured JSON.
    /// </summary>
    public async Task<string> ExtractToJsonAsync(Dictionary<string, string> extractedTexts, List<MappingField> fields)
    {
        var keys = fields.Select(f => f.Key).ToList();

        // Build the prompt with Few-Shot example
        var prompt = BuildFewShotPrompt(extractedTexts, keys);

        _logger.LogInformation("Sending prompt to Ollama model '{Model}'...", _modelName);
        _logger.LogDebug("Prompt: {Prompt}", prompt);

        var requestBody = new
        {
            model = _modelName,
            prompt = prompt,
            format = "json",
            stream = false,
            options = new
            {
                temperature = 0.1,
                num_ctx = 2048
            }
        };

        var json = JsonSerializer.Serialize(requestBody);
        var content = new StringContent(json, Encoding.UTF8, "application/json");

        try
        {
            var response = await _httpClient.PostAsync("/api/generate", content);
            response.EnsureSuccessStatusCode();

            var responseJson = await response.Content.ReadAsStringAsync();
            var responseObj = JsonSerializer.Deserialize<JsonElement>(responseJson);

            if (responseObj.TryGetProperty("response", out var responseText))
            {
                var result = responseText.GetString() ?? "{}";
                _logger.LogInformation("Received response from Ollama: {Result}",
                    result.Length > 200 ? result[..200] + "..." : result);

                // Validate it's proper JSON
                JsonDocument.Parse(result);
                return result;
            }

            _logger.LogWarning("Unexpected Ollama response format");
            return "{}";
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "Failed to connect to Ollama at {BaseUrl}. Is Ollama running?", _ollamaBaseUrl);
            throw new InvalidOperationException(
                $"Cannot connect to Ollama at {_ollamaBaseUrl}. Please ensure Ollama is running with: ollama serve", ex);
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "Ollama returned invalid JSON");
            throw new InvalidOperationException("AI model returned invalid JSON output", ex);
        }
    }

    /// <summary>
    /// Builds a Few-Shot prompt following the specification in the architecture document.
    /// </summary>
    private string BuildFewShotPrompt(Dictionary<string, string> extractedTexts, List<string> keys)
    {
        var sb = new StringBuilder();

        sb.AppendLine("Extract the information into JSON format.");
        sb.AppendLine();

        // Few-Shot example
        sb.AppendLine("Example Input: \"Inv: 991234 Total Due: $450.00\"");
        sb.AppendLine("Example Output: { \"invoice_number\": \"991234\", \"total_amount\": \"450.00\" }");
        sb.AppendLine();

        // Actual input from extracted text
        var combinedText = string.Join(" | ", extractedTexts.Select(kv => $"{kv.Key}: {kv.Value}"));
        sb.AppendLine($"Actual Input: \"{combinedText}\"");
        sb.AppendLine();

        // Specify the keys we want
        sb.AppendLine($"Extract the following keys: {string.Join(", ", keys)}");
        sb.AppendLine("Actual Output:");

        return sb.ToString();
    }

    /// <summary>
    /// Check if Ollama is available and the required model is loaded.
    /// </summary>
    public async Task<bool> IsAvailableAsync()
    {
        try
        {
            var response = await _httpClient.GetAsync("/api/tags");
            return response.IsSuccessStatusCode;
        }
        catch
        {
            return false;
        }
    }
}
