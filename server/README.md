# PixelForge AI Backend Server

Real PyTorch AI Image Restoration and 4K Super-Resolution Engine powered by **Real-ESRGAN x4plus** and **GFPGAN v1.4**.

## Architecture & Features

- **Real-ESRGAN x4plus (`RealESRGAN_x4plus.pth`)**: 4× PyTorch super-resolution model with tile-based inference (`tile=512, tile_pad=10`) to handle large images and 4K output without OOM crashes.
- **GFPGAN v1.4 (`GFPGANv1.4.pth`)**: Multi-face detection, alignment, restoration, and identity-preserving facial enhancement.
- **Aspect Ratio Preservation**: Genuine 4K output generation maintaining standard aspect ratios (16:9 -> 3840×2160, 4:3 -> 3840×2880, 1:1 -> 3840×3840, 2:3 -> 2560×3840).
- **Hardware Acceleration**: Automatic NVIDIA CUDA detection; falls back to optimized PyTorch CPU operation with FP32/FP16 precision control.
- **Transparent PNG Support**: Preserves RGBA alpha channel through AI restoration for 4K background-removed graphics.
- **Zero Fake Fallbacks**: Strictly returns HTTP 503 error if PyTorch models fail to load, enabling explicit UI notice to the user.

---

## Installation & Setup

1. **Install Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

2. **Download AI Model Weights**:
   ```bash
   python models_downloader.py
   ```
   This downloads:
   - `weights/RealESRGAN_x4plus.pth` (~67 MB)
   - `weights/GFPGANv1.4.pth` (~348 MB)

3. **Start FastAPI Backend Server**:
   ```bash
   python run_server.py
   ```
   or
   ```bash
   uvicorn main:app --host 0.0.0.0 --port 8000 --reload
   ```

---

## API Endpoints

- **`GET /api/health`**: Returns model readiness, model names, and active compute device (`cuda` or `cpu`).
- **`GET /api/models`**: Detailed hardware and loaded model capability information.
- **`POST /api/analyze`**: Returns degradation statistics (blur, noise, JPEG artifacts, face count, suggested preset).
- **`POST /api/enhance`**: Main PyTorch Real-ESRGAN + GFPGAN super-resolution endpoint.
- **`POST /api/remove-background`**: AI background removal.
- **`POST /api/enhance-and-remove-background`**: Combined background removal + 4K AI upscaling.
