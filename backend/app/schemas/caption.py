from pydantic import BaseModel, Field
from typing import Optional

class CaptionResponse(BaseModel):
    caption: str = Field(..., description="Generated coherent video caption")
    duration_seconds: float = Field(..., description="Video duration in seconds")
    frames_analyzed: int = Field(..., description="Number of representative frames sampled and analyzed")
    processing_time_seconds: float = Field(..., description="Backend processing time in seconds")

class HealthResponse(BaseModel):
    status: str = Field(..., description="Overall API health status")
    model: str = Field(..., description="Configured Qwen vision-language model")
    api_key_configured: bool = Field(..., description="Whether a Qwen API key is provided")
    base_url: str = Field(..., description="Base URL of the Qwen API provider")

class ErrorResponse(BaseModel):
    detail: str = Field(..., description="Detailed error description")
    error_type: Optional[str] = Field(None, description="Category of error")
