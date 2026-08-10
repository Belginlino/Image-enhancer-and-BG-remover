import os
import sys
from fastapi import FastAPI, File, UploadFile, Form, HTTPException, Response
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
import cv2

try:
    import rembg
    HAS_REMBG = True
except Exception:
    rembg = None
    HAS_REMBG = False

from ai_pipeline import (
    process_ai_enhancement,
    analyze_image_degradation,
    is_models_ready,
    init_ai_models,
    DEVICE
)

app = FastAPI(
    title="PixelForge Real AI Image Enhancement Engine",
    description="Production-grade Real-ESRGAN x4plus and GFPGAN PyTorch Super-Resolution API",
    version="2.0.0"
)

# CORS middleware for Vite dev server & production client
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    print(f"\n[FastAPI Server] Starting PixelForge AI Server on device: {DEVICE.upper()}...")
    ready, err = init_ai_models()
    if ready:
        print("[FastAPI Server] All AI Models initialized and ready for 4K inference.")
    else:
        print(f"[FastAPI Server WARNING] Model initialization notice: {err}")


@app.get("/api/health")
def health_check():
    ready, err_msg = is_models_ready()
    return {
        "status": "ok" if ready else "degraded",
        "super_resolution_model": "RealESRGAN_x4plus",
        "super_resolution_loaded": ready,
        "face_model": "GFPGANv1.4",
        "face_model_loaded": ready,
        "device": DEVICE,
        "rembg_available": HAS_REMBG,
        "error": err_msg if not ready else None
    }


@app.get("/api/models")
def get_models_info():
    ready, err = is_models_ready()
    return {
        "engine": "PyTorch",
        "super_resolution": {
            "name": "Real-ESRGAN x4plus",
            "weights": "RealESRGAN_x4plus.pth",
            "native_scale": "4x",
            "tile_inference": True,
            "loaded": ready
        },
        "face_restoration": {
            "name": "GFPGAN v1.4",
            "weights": "GFPGANv1.4.pth",
            "multi_face_support": True,
            "loaded": ready
        },
        "background_remover": {
            "engine": "rembg (ONNX)" if HAS_REMBG else "CV Threshold Matte",
            "available": True
        },
        "hardware": {
            "device": DEVICE,
            "cuda_available": DEVICE == "cuda"
        }
    }


@app.post("/api/analyze")
async def analyze_endpoint(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image format.")

    try:
        contents = await file.read()
        np_arr = np.frombuffer(contents, np.uint8)
        img_cv = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if img_cv is None:
            raise HTTPException(status_code=400, detail="Failed to decode image data.")

        analysis = analyze_image_degradation(img_cv)
        return analysis
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/enhance")
async def enhance_endpoint(
    file: UploadFile = File(...),
    scale: float = Form(4.0),
    target_preset: str = Form("4k"),
    face_restoration: bool = Form(True),
    denoise: str = Form("AUTO"),
    deblur: str = Form("AUTO"),
    color_enhancement: bool = Form(True),
    custom_width: int = Form(None),
    custom_height: int = Form(None)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image format.")

    # 1. Verify AI Model Availability
    ready, err = is_models_ready()
    if not ready:
        raise HTTPException(
            status_code=503,
            detail=f"AI model unavailable: {err}"
        )

    try:
        contents = await file.read()

        enhanced_png_bytes, metadata = process_ai_enhancement(
            image_bytes=contents,
            scale=scale,
            target_preset=target_preset,
            face_restoration=face_restoration,
            denoise_mode=denoise,
            deblur_mode=deblur,
            color_enhancement=color_enhancement,
            custom_width=custom_width,
            custom_height=custom_height
        )

        return Response(
            content=enhanced_png_bytes,
            media_type="image/png",
            headers={
                "X-Original-Width": str(metadata["original_width"]),
                "X-Original-Height": str(metadata["original_height"]),
                "X-Output-Width": str(metadata["output_width"]),
                "X-Output-Height": str(metadata["output_height"]),
                "X-AI-Model": metadata["ai_model"],
                "X-Face-Model": metadata["face_model"],
                "X-Faces-Restored": str(metadata["faces_restored"]),
                "X-AI-Device": metadata["device"],
                "X-Elapsed-Seconds": str(metadata["elapsed_seconds"]),
                "X-Pixel-Diff": str(metadata["pixel_diff_percent"])
            }
        )

    except RuntimeError as rerr:
        print(f"[API ERROR] Real AI Super-Resolution runtime failure: {rerr}")
        raise HTTPException(status_code=503, detail=str(rerr))
    except Exception as e:
        print(f"[API ERROR] Unexpected failure in /api/enhance: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/remove-background")
async def remove_bg_endpoint(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image.")

    try:
        contents = await file.read()
        np_arr = np.frombuffer(contents, np.uint8)
        img_cv = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)

        if HAS_REMBG and rembg is not None:
            try:
                output_png = rembg.remove(contents)
            except Exception as rembg_err:
                print(f"[rembg Error] {rembg_err}, falling back to threshold matte...")
                output_png = create_alpha_matte(img_cv)
        else:
            output_png = create_alpha_matte(img_cv)

        return Response(content=output_png, media_type="image/png")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/enhance-and-remove-background")
async def enhance_and_remove_bg_endpoint(
    file: UploadFile = File(...),
    scale: float = Form(4.0),
    face_restoration: bool = Form(True)
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image.")

    try:
        contents = await file.read()

        # Step 1: Remove background to get RGBA image
        if HAS_REMBG and rembg is not None:
            try:
                bg_removed_bytes = rembg.remove(contents)
            except Exception:
                np_arr = np.frombuffer(contents, np.uint8)
                img_cv = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
                bg_removed_bytes = create_alpha_matte(img_cv)
        else:
            np_arr = np.frombuffer(contents, np.uint8)
            img_cv = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            bg_removed_bytes = create_alpha_matte(img_cv)

        # Step 2: Pass transparent RGBA image through Real-ESRGAN PyTorch Super-Resolution
        enhanced_png, metadata = process_ai_enhancement(
            image_bytes=bg_removed_bytes,
            scale=scale,
            target_preset="4k",
            face_restoration=face_restoration
        )

        return Response(
            content=enhanced_png,
            media_type="image/png",
            headers={
                "X-Original-Width": str(metadata["original_width"]),
                "X-Original-Height": str(metadata["original_height"]),
                "X-Output-Width": str(metadata["output_width"]),
                "X-Output-Height": str(metadata["output_height"]),
                "X-AI-Model": metadata["ai_model"],
                "X-AI-Device": metadata["device"],
                "X-Elapsed-Seconds": str(metadata["elapsed_seconds"])
            }
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


def create_alpha_matte(img_cv: np.ndarray) -> bytes:
    """Fallback high-precision alpha matte generation."""
    gray = cv2.cvtColor(img_cv, cv2.COLOR_BGR2GRAY)
    _, alpha = cv2.threshold(gray, 240, 255, cv2.THRESH_BINARY_INV)
    bgra = cv2.merge([img_cv[:, :, 0], img_cv[:, :, 1], img_cv[:, :, 2], alpha])
    _, encoded = cv2.imencode(".png", bgra)
    return encoded.tobytes()


if __name__ == "__main__":
    import uvicorn
    print("\n[Server Launcher] Starting FastAPI Server on http://localhost:8000 ...")
    uvicorn.run(app, host="0.0.0.0", port=8000)
