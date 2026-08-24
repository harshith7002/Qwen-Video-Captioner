export interface CaptionResult {
  caption: string;
  duration_seconds: number;
  frames_analyzed: number;
  processing_time_seconds: number;
}

export interface HealthStatus {
  status: string;
  model: string;
  api_key_configured: boolean;
  base_url: string;
}

export interface VideoMetadata {
  file: File;
  name: string;
  sizeFormatted: string;
  durationFormatted: string;
  durationSeconds: number;
  previewUrl: string;
}
