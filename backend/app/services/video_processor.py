import os
import cv2
import tempfile
import base64
import numpy as np
from typing import List, Tuple, Dict, Any

class VideoProcessingError(Exception):
    """Custom exception for video processing failures."""
    pass

class VideoProcessor:
    def __init__(self, max_frames: int = 16, max_dimension: int = 768):
        self.max_frames = max_frames
        self.max_dimension = max_dimension

    def process_video_bytes(self, video_bytes: bytes, filename: str) -> Dict[str, Any]:
        """
        Processes video bytes, extracts representative base64 JPEG frames,
        and calculates video duration.
        """
        if not video_bytes or len(video_bytes) == 0:
            raise VideoProcessingError("Uploaded file is empty.")

        # Determine suffix from filename
        _, ext = os.path.splitext(filename)
        if not ext:
            ext = ".mp4"
            
        temp_file = tempfile.NamedTemporaryFile(suffix=ext, delete=False)
        temp_path = temp_file.name

        try:
            temp_file.write(video_bytes)
            temp_file.flush()
            temp_file.close()

            cap = cv2.VideoCapture(temp_path)
            if not cap.isOpened():
                raise VideoProcessingError(
                    "Could not open or decode the video file. Format may be unsupported or file corrupted."
                )

            total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
            fps = cap.get(cv2.CAP_PROP_FPS)

            if fps <= 0 or total_frames <= 0:
                raise VideoProcessingError(
                    "Unable to read video frame rate or total frame count. File may be corrupted."
                )

            duration_seconds = round(total_frames / fps, 2)

            # Determine number of frames to sample (between 8 and max_frames)
            if duration_seconds <= 5.0:
                num_samples = min(8, total_frames)
            elif duration_seconds <= 30.0:
                num_samples = min(12, total_frames)
            else:
                num_samples = min(self.max_frames, total_frames)

            num_samples = max(1, num_samples)

            # Uniform sampling of frame indices across the video
            frame_indices = np.linspace(0, total_frames - 1, num=num_samples, dtype=int)

            frames_b64: List[str] = []

            for idx in frame_indices:
                cap.set(cv2.CAP_PROP_POS_FRAMES, int(idx))
                ret, frame = cap.read()
                if not ret or frame is None:
                    continue

                # Resize frame to reduce payload size while preserving aspect ratio
                h, w = frame.shape[:2]
                if max(h, w) > self.max_dimension:
                    scale = self.max_dimension / float(max(h, w))
                    new_w, new_h = int(w * scale), int(h * scale)
                    frame = cv2.resize(frame, (new_w, new_h), interpolation=cv2.INTER_AREA)

                # Encode to JPEG
                encode_param = [int(cv2.IMWRITE_JPEG_QUALITY), 85]
                success, buffer = cv2.imencode(".jpg", frame, encode_param)
                if not success:
                    continue

                b64_str = base64.b64encode(buffer).decode("utf-8")
                frames_b64.append(f"data:image/jpeg;base64,{b64_str}")

            cap.release()

            if not frames_b64:
                raise VideoProcessingError("Failed to extract any readable frames from the video.")

            return {
                "frames": frames_b64,
                "duration_seconds": duration_seconds,
                "frames_analyzed": len(frames_b64),
            }

        finally:
            # Clean up temp file
            if os.path.exists(temp_path):
                try:
                    os.unlink(temp_path)
                except Exception:
                    pass
