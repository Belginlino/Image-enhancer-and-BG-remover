# PixelForge AI — Python AI Backend Server

This is the dedicated **Python FastAPI AI Server** running **Real-ESRGAN** (sub-pixel 4K super-resolution) and **GFPGAN** (multi-person face restoration) for **PixelForge AI**.

---

## 1. Quick Start Guide

### Step 1: Install Python Dependencies
Ensure you have **Python 3.9+** installed:
```bash
pip install -r server/requirements.txt
```

### Step 2: Start the AI Server
Run the automated launcher:
```bash
python server/run_server.py
```
The FastAPI server will start at:
```bash
http://localhost:8000
```

---

## 2. API Endpoints

### Health Check
- **`GET /api/health`**
- Returns live server status, loaded models, and hardware acceleration device (`cuda` or `cpu`).
- Response:
  ```json
  {
    "status": "ok",
    "ai_model": "Real-ESRGAN x4plus",
    "face_model": "GFPGAN v1.4",
    "device": "cuda",
    "model_loaded": true
  }
  ```

### Image Enhancement
- **`POST /api/enhance`**
- Form Parameters:
  - `file`: Multipart image file
  - `scale`: Super-resolution multiplier (`2.0`, `4.0`)
  - `face_restoration`: `true` / `false`
  - `denoise`: `AUTO`, `LOW`, `MEDIUM`, `HIGH`
- Returns: Enhanced high-resolution PNG image.

---

## 3. GPU vs CPU Hardware Acceleration

- **NVIDIA CUDA GPU**: Automatically detected and used for sub-second 4K inference.
- **CPU Fallback**: Runs on multi-threaded CPU if GPU is not available.
