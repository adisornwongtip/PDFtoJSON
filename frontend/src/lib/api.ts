import { MappingField, UploadResponse, ExtractionResult, HealthResponse } from '@/types';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

export async function uploadPdfForExtraction(
  file: File,
  mappingFields: MappingField[]
): Promise<UploadResponse> {
  const formData = new FormData();
  formData.append('pdfFile', file);
  formData.append('mappingFieldsJson', JSON.stringify(mappingFields));

  const response = await fetch(`${API_BASE}/api/extraction/upload`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || 'Upload failed');
  }

  return response.json();
}

export async function getJobStatus(jobId: string): Promise<ExtractionResult> {
  const response = await fetch(`${API_BASE}/api/extraction/status/${jobId}`);

  if (!response.ok) {
    throw new Error('Failed to get job status');
  }

  return response.json();
}

export async function getJobResult(jobId: string): Promise<string> {
  const response = await fetch(`${API_BASE}/api/extraction/result/${jobId}`);

  if (!response.ok) {
    throw new Error('Failed to get job result');
  }

  return response.text();
}

export async function checkHealth(): Promise<HealthResponse> {
  const response = await fetch(`${API_BASE}/api/extraction/health`);

  if (!response.ok) {
    throw new Error('Backend is not available');
  }

  return response.json();
}

export { API_BASE };
