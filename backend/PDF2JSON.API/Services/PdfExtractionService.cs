using System;
using System.Collections.Generic;
using System.Linq;
using Microsoft.Extensions.Logging;
using UglyToad.PdfPig;
using UglyToad.PdfPig.Content;
using UglyToad.PdfPig.Core;
using PDF2JSON.API.Models;

namespace PDF2JSON.API.Services;

/// <summary>
/// Extracts raw text from specific bounding box regions of a PDF using PdfPig.
/// This pre-processing step reduces the context sent to the AI model.
/// </summary>
public class PdfExtractionService
{
    private readonly ILogger<PdfExtractionService> _logger;

    public PdfExtractionService(ILogger<PdfExtractionService> logger)
    {
        _logger = logger;
    }

    /// <summary>
    /// Extracts text from the PDF at the specified bounding box coordinates.
    /// Returns a dictionary mapping each key to the extracted text.
    /// </summary>
    public Dictionary<string, string> ExtractTextFromRegions(string pdfFilePath, List<MappingField> mappingFields)
    {
        var results = new Dictionary<string, string>();

        try
        {
            using var document = PdfDocument.Open(pdfFilePath);

            foreach (var field in mappingFields)
            {
                var extractedText = new List<string>();

                foreach (var page in document.GetPages())
                {
                    var words = page.GetWords();
                    foreach (var word in words)
                    {
                        // Check if the word's bounding box intersects with the mapping field's bbox
                        var wordBounds = word.BoundingBox;
                        if (IsInRegion(wordBounds, field.Bbox, page.Height))
                        {
                            extractedText.Add(word.Text);
                        }
                    }
                }

                results[field.Key] = string.Join(" ", extractedText);
                _logger.LogInformation("Extracted text for key '{Key}': {Text}", field.Key,
                    results[field.Key].Length > 100 ? results[field.Key][..100] + "..." : results[field.Key]);
            }
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting text from PDF: {FilePath}", pdfFilePath);
            throw;
        }

        return results;
    }

    /// <summary>
    /// Fallback method to extract all text if no mapping fields are provided.
    /// </summary>
    public string ExtractAllText(string pdfFilePath)
    {
        try
        {
            using var document = PdfDocument.Open(pdfFilePath);
            var text = string.Join("\n", document.GetPages().Select(p => p.Text));
            return text;
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error extracting all text from PDF: {FilePath}", pdfFilePath);
            throw;
        }
    }

    private bool IsInRegion(PdfRectangle wordBounds, BoundingBox targetRegion, double pageHeight)
    {
        // PdfPig coordinates have origin at bottom-left
        // Frontend coordinates (usually from HTML/Canvas) have origin at top-left
        // We need to invert the Y coordinates for comparison
        double invertedTargetY1 = pageHeight - targetRegion.Y2;
        double invertedTargetY2 = pageHeight - targetRegion.Y1;

        // Check for intersection
        bool intersectX = wordBounds.Left <= targetRegion.X2 && wordBounds.Right >= targetRegion.X1;
        bool intersectY = wordBounds.Bottom <= invertedTargetY2 && wordBounds.Top >= invertedTargetY1;

        return intersectX && intersectY;
    }
}
