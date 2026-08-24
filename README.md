# Qwen Video Captioner 🎬 AI-Powered Video Summarization

A simple, fast, and clean full-stack web application that generates coherent natural language captions for uploaded videos using Qwen Vision-Language Models (Qwen-VL / Qwen2.5-VL) and OpenCV frame sampling.

![Qwen Video Captioner Architecture](https://img.shields.io/badge/Stack-React_|_FastAPI_|_OpenCV_|_Qwen_VL-6366f1)

---

## 🌟 Overview

**Qwen Video Captioner** takes an MP4, MOV, WebM, AVI, or MKV video, extracts a small set of representative frames chronologically, formats them into a vision-language prompt, and sends them to a Qwen Vision-Language model (via OpenAI-compatible API endpoints). It produces a unified, 2–4 sentence caption detailing the main subjects, setting, actions, and temporal progression across the video.

---

## 🏗 Architecture & Design

```
                     ┌───────────────────────────────┐
                     │   React + TypeScript Frontend │
                     │   (Vite, Drag & Drop, Player) │
                     └──────────────┬────────────────┘
                                    │ Upload Video File
                                    ▼
┌────────────────────────────────────────────────────────────────────────┐
│                        FastAPI Python Backend                          │
│                                                                        │
│ 1. Video Validation ──► 2. OpenCV Frame Extraction ──► 3. Payload Prep  │
│    (Format & Size)        (Uniform Temporal Sampling)    (Base64 JPEGs)│
└───────────────────────────────────┬────────────────────────────────────┘
                                    │ Vision API Request
                                    ▼
                     ┌───────────────────────────────┐
                     │ Qwen Vision-Language Model    │
                     │ (DashScope / OpenRouter / etc)│
                     └──────────────┬────────────────┘
                                    │ Cohesive Caption Response
                                    ▼
                     ┌───────────────────────────────┐
                     │   Frontend Display & Copy     │
                     └───────────────────────────────┘
```

### How Video → Frames → Qwen → Caption Works

1. **Video Ingestion & Metadata**:
   - The user selects or drags a video file into the web UI.
   - The backend validates file format (MP4, MOV, WebM, AVI, MKV) and size limits (< 100 MB).

2. **Smart Temporal Frame Sampling**:
   - OpenCV (`cv2.VideoCapture`) parses video frame rate (FPS), total frame count, and duration.
   - Instead of processing every frame (which would overflow context windows and incur high API latency/costs), the system calculates uniform frame indices across the video length:
     - **Short videos (≤ 5s)**: 8 frames
     - **Medium videos (5s – 30s)**: 12 frames
     - **Longer videos (> 30s)**: Up to 16 frames (configurable via `MAX_FRAMES`)
   - Frames are extracted, resized to a maximum dimension of 768px (maintaining aspect ratio), and compressed as JPEGs.

3. **Multimodal Qwen Vision Integration**:
   - Sampled frames are converted to base64 `data:image/jpeg;base64,...` data URLs.
   - They are sent chronologically in a single OpenAI-compatible ChatCompletion request to the configured Qwen model.
   - A specialized prompt guides Qwen to synthesize sequential events into 2–4 natural sentences rather than describing individual isolated frames.

4. **Response & Analytics**:
   - Returns the generated caption, total video duration, number of frames analyzed, and end-to-end backend processing time.
   - Temporary video files are immediately cleaned up.

---

## 💡 Why Frame Sampling is Used

- **Token Efficiency**: A 10-second 30fps video contains 300 frames. Sending 300 images to a vision API creates massive payloads and heavy token cost.
- **Payload Latency**: Resizing frames to 768px and sampling 8–16 representative frames reduces payload size by **>90%** while keeping resolution clear enough for object and action detection.
- **Temporal Alignment**: Uniform sampling ensures key transitions (start, middle, end, scene changes) are captured accurately.

---

## 🛠 Tech Stack

- **Frontend**: React 18, TypeScript, Vite, Lucide React icons, CSS Custom Properties.
- **Backend**: Python 3.10+, FastAPI, Uvicorn, OpenCV (`opencv-python-headless`), OpenAI Python SDK (`openai`), Pydantic.
- **Model**: Qwen Vision-Language Models (`qwen-vl-max`, `qwen2.5-vl-72b-instruct`, etc.).

---

## 🚀 Setup & Installation

### Prerequisites

- Node.js (v18+) & npm
- Python (v3.10+)

### 1. Environment Configuration

Copy `.env.example` to `.env` in the root directory:

```bash
cp .env.example .env
```

Configure your Qwen model parameters:

```env
# Qwen Vision-Language Model identifier
QWEN_MODEL=qwen-vl-max

# API Key for DashScope / OpenRouter / provider
QWEN_API_KEY=your_qwen_api_key_here

# OpenAI-compatible Base URL
# DashScope default: https://dashscope.aliyuncs.com/compatible-mode/v1
# OpenRouter default: https://openrouter.ai/api/v1
QWEN_BASE_URL=https://dashscope.aliyuncs.com/compatible-mode/v1

# Max sampled frames (default: 16)
MAX_FRAMES=16
```

---

### 2. Run Backend (FastAPI)

From the project root:

```bash
cd backend

# Create virtual environment (if not already created)
python -m venv venv

# Activate venv:
# On Windows PowerShell:
.\venv\Scripts\Activate.ps1
# On Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start FastAPI server
python -m app.main
```

The backend server runs at `http://localhost:8000`. You can inspect interactive OpenAPI docs at `http://localhost:8000/docs`.

---

### 3. Run Frontend (React + Vite)

In a new terminal window, from the project root:

```bash
cd frontend

# Install npm dependencies
npm install

# Start Vite dev server
npm run dev
```

Open your browser to `http://localhost:5173`.

---

## 📡 API Reference

### Health Check

```http
GET /api/health
```

**Response:**
```json
{
  "status": "ok",
  "model": "qwen-vl-max",
  "api_key_configured": true,
  "base_url": "https://dashscope.aliyuncs.com/compatible-mode/v1"
}
```

---

### Generate Caption

```http
POST /api/caption
Content-Type: multipart/form-data
```

**Parameters:**
- `file`: Video file (`.mp4`, `.mov`, `.webm`, `.avi`, `.mkv`)

**Example `curl` Request:**

```bash
curl -X POST "http://localhost:8000/api/caption" \
  -H "accept: application/json" \
  -H "Content-Type: multipart/form-data" \
  -F "file=@/path/to/sample_video.mp4"
```

**Response:**

```json
{
  "caption": "A person in a red jacket is cooking in a modern kitchen. They chop vegetables on a wooden cutting board, sauté them in a stainless steel pan, and serve the dish onto a ceramic plate.",
  "duration_seconds": 14.5,
  "frames_analyzed": 12,
  "processing_time_seconds": 6.82
}
```

---

## 🎯 Key Features & UX Highlights

- **Clean Drag-and-Drop Dropzone**: Supports file drag-over feedback, validation checks, and instant preview.
- **Built-in HTML5 Video Player**: Preview video duration and file size before processing.
- **One-Click Copy**: Copy generated captions directly to your clipboard with confirmation toast states.
- **Comprehensive Error Handling**: Displays clear messages for missing API keys, corrupted videos, or oversized files.

---

## ⚠️ Limitations

- **Video Duration**: Best suited for short to medium clip lengths (up to a few minutes).
- **Audio Stream**: Currently analyzes visual frames only (audio commentary is not transcribed).

---

## 🔮 Future Improvements

- **Audio Track Integration**: Add Whisper speech-to-text to combine audio transcription with visual frame analysis.
- **Keyframe Scene Detection**: Use OpenCV histogram comparison or PySceneDetect to sample frames based on scene cuts rather than fixed time steps.
- **Customizable Prompt Presets**: Allow users to toggle between "Detailed Summary", "Short Tweet", "Social Media Hashtags", or "Action Index".
