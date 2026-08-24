import time
import os
from fastapi import APIRouter, UploadFile, File, HTTPException, status
from app.schemas.caption import CaptionResponse, HealthResponse, ErrorResponse
from app.services.video_processor import VideoProcessor, VideoProcessingError
from app.services.qwen_service import QwenService, QwenServiceError

router = APIRouter(prefix="/api", tags=["Captioning"])

video_processor = VideoProcessor(
    max_frames=int(os.getenv("MAX_FRAMES", "16")),
    max_dimension=768
)
qwen_service = QwenService()

ALLOWED_EXTENSIONS = {".mp4", ".mov", ".webm", ".avi", ".mkv"}
MAX_FILE_SIZE_BYTES = 100 * 1024 * 1024  # 100 MB max limit

@router.get("/health", response_model=HealthResponse)
async def health_check():
    """Health check endpoint to verify backend status and model configuration."""
    return HealthResponse(
        status="ok",
        model=qwen_service.model,
        api_key_configured=qwen_service.is_configured(),
        base_url=qwen_service.base_url
    )

@router.post(
    "/caption",
    response_model=CaptionResponse,
    responses={
        400: {"model": ErrorResponse, "description": "Invalid input video file"},
        500: {"model": ErrorResponse, "description": "Processing or Qwen model error"}
    }
)
async def create_caption(file: UploadFile = File(...)):
    """
    Processes an uploaded video file, extracts representative frames,
    and returns an AI-generated caption from Qwen Vision-Language Model.
    """
    start_time = time.time()

    # Validate file extension
    filename = file.filename or "uploaded_video.mp4"
    _, ext = os.path.splitext(filename.lower())
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported file format '{ext}'. Allowed formats: {', '.join(sorted(ALLOWED_EXTENSIONS))}"
        )

    try:
        content = await file.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read uploaded video file: {str(e)}"
        )

    if len(content) > MAX_FILE_SIZE_BYTES:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Video file exceeds maximum size limit of 100 MB."
        )

    # Step 1: Process Video with OpenCV
    try:
        proc_result = video_processor.process_video_bytes(content, filename)
    except VideoProcessingError as vpe:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(vpe)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error during video frame extraction: {str(e)}"
        )

    # Step 2: Send Frames to Qwen Vision-Language Model
    try:
        caption = await qwen_service.generate_caption(proc_result["frames"])
    except QwenServiceError as qse:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(qse)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate caption with Qwen model: {str(e)}"
        )

    processing_time = round(time.time() - start_time, 2)

    return CaptionResponse(
        caption=caption,
        duration_seconds=proc_result["duration_seconds"],
        frames_analyzed=proc_result["frames_analyzed"],
        processing_time_seconds=processing_time
    )
