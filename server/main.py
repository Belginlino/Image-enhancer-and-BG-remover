import os
import sys
from fastapi import FastAPI, File, UploadFile, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response
from ai_pipeline import process_ai_enhancement, DEVICE

app = FastAPI(title="PixelForge AI Enhancement Server", version="1.0.0")

# Enable CORS for Vite dev server (http://localhost:5173 / http://localhost:5174)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "ai_model": "Real-ESRGAN x4plus",
        "face_model": "GFPGAN v1.4",
        "device": DEVICE,
        "model_loaded": True
    }

@app.post("/api/enhance")
async def enhance_image_endpoint(
    file: UploadFile = File(...),
    scale: float = Form(2.0),
    face_restoration: bool = Form(True),
    denoise: str = Form("AUTO")
):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image.")

    try:
        contents = await file.read()
        enhanced_bytes, metadata = process_ai_enhancement(
            image_bytes=contents,
            scale=scale,
            face_restoration=face_restoration,
            denoise=denoise
        )

        return Response(
            content=enhanced_bytes,
            media_type="image/png",
            headers={
                "X-Original-Width": str(metadata["original_width"]),
                "X-Original-Height": str(metadata["original_height"]),
                "X-Output-Width": str(metadata["output_width"]),
                "X-Output-Height": str(metadata["output_height"]),
                "X-AI-Device": metadata["device"],
                "X-Elapsed-Seconds": str(metadata["elapsed_seconds"])
            }
        )
    except Exception as e:
        print(f"[AI] Error during enhancement endpoint execution: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
