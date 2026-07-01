export interface BoundingBox {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface MappingField {
  key: string;
  bbox: BoundingBox;
}

export enum JobStatus {
  Queued = 0,
  Processing = 1,
  ExtractingText = 2,
  CallingAI = 3,
  Validating = 4,
  Completed = 5,
  Failed = 6,
}

export interface JobStatusUpdate {
  jobId: string;
  status: JobStatus;
  statusText: string;
  resultJson?: string;
  errorMessage?: string;
  progress: number;
}

export interface ExtractionResult {
  jobId: string;
  status: JobStatus;
  resultJson?: string;
  errorMessage?: string;
  completedAt?: string;
}

export interface UploadResponse {
  jobId: string;
  status: string;
  message: string;
  queuePosition: number;
}

export interface HealthResponse {
  status: string;
  ollamaAvailable: boolean;
  queueSize: number;
  timestamp: string;
}

export interface DrawingBox {
  id: string;
  key: string;
  startX: number;
  startY: number;
  width: number;
  height: number;
  color: string;
}
