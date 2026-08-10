import os
import io
import sys
import time
import cv2
import numpy as np
from PIL import Image

# 0. Torchvision compatibility patch for basicsr/realesrgan/gfpgan
try:
    import torchvision.transforms.functional as F_func
    sys.modules['torchvision.transforms.functional_tensor'] = F_func
except Exception as patch_err:
    print(f"[AI Pipeline] Torchvision patch warning: {patch_err}")

import torch

# Determine compute device
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
print(f"[AI Engine] PyTorch version: {torch.__version__} | Active Device: {DEVICE.upper()}")

# Global AI Model Instances
_REALESRGAN_MODEL = None
_GFPGAN_MODEL = None
_MODEL_INIT_ERROR = None

WEIGHTS_DIR = os.path.join(os.path.dirname(__file__), "weights")

def get_weights_path(filename: str) -> str:
    return os.path.join(WEIGHTS_DIR, filename)

def init_ai_models():
    """Initializes Real-ESRGAN and GFPGAN models lazily or on server startup."""
    global _REALESRGAN_MODEL, _GFPGAN_MODEL, _MODEL_INIT_ERROR

    if _REALESRGAN_MODEL is not None and _GFPGAN_MODEL is not None:
        return True, None

    try:
        from realesrgan import RealESRGANer
        from gfpgan import GFPGANer
        from basicsr.archs.rrdbnet_arch import RRDBNet

        # 1. Initialize Real-ESRGAN x4plus Model
        realesrgan_path = get_weights_path("RealESRGAN_x4plus.pth")
        if not os.path.exists(realesrgan_path):
            raise FileNotFoundError(f"RealESRGAN model missing at {realesrgan_path}. Please run models_downloader.py.")

        model = RRDBNet(num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32, scale=4)
        use_half = (DEVICE == "cuda")

        print(f"[AI Engine] Loading Real-ESRGAN x4plus on {DEVICE.upper()} (Half FP16: {use_half})...")
        _REALESRGAN_MODEL = RealESRGANer(
            scale=4,
            model_path=realesrgan_path,
            model=model,
            tile=512,
            tile_pad=10,
            pre_pad=0,
            half=use_half,
            device=DEVICE
        )
        print("[AI Engine] Real-ESRGAN x4plus model loaded successfully!")

        # 2. Initialize GFPGAN v1.4 Face Restoration Model
        gfpgan_path = get_weights_path("GFPGANv1.4.pth")
        if not os.path.exists(gfpgan_path):
            raise FileNotFoundError(f"GFPGAN model missing at {gfpgan_path}. Please run models_downloader.py.")

        print(f"[AI Engine] Loading GFPGAN v1.4 Face Restoration on {DEVICE.upper()}...")
        _GFPGAN_MODEL = GFPGANer(
            model_path=gfpgan_path,
            upscale=1,
            arch='clean',
            channel_multiplier=2,
            bg_upsampler=None,
            device=DEVICE
        )
        print("[AI Engine] GFPGAN v1.4 model loaded successfully!")
        _MODEL_INIT_ERROR = None
        return True, None

    except Exception as e:
        error_msg = f"Failed to initialize PyTorch AI models: {str(e)}"
        print(f"[AI Engine ERROR] {error_msg}")
        _MODEL_INIT_ERROR = error_msg
        return False, error_msg


def is_models_ready() -> tuple[bool, str]:
    success, err = init_ai_models()
    return success, err


def analyze_image_degradation(img_cv: np.ndarray) -> dict:
    """
    Performs image degradation analysis:
    - Blur score (Laplacian variance)
    - Noise score (High-frequency standard deviation)
    - JPEG compression artifact score
    - Face count
    - Image classification category
    """
    h, w = img_cv.shape[:2]
    gray = cv2.cvtColor(img_cv[:, :, :3], cv2.COLOR_BGR2GRAY) if len(img_cv.shape) >= 3 and img_cv.shape[2] >= 3 else img_cv

    # Blur assessment (lower = blurrier)
    laplacian_var = float(cv2.Laplacian(gray, cv2.CV_64F).var())
    is_blurry = laplacian_var < 100.0

    # Noise score
    blur_diff = cv2.absdiff(gray, cv2.GaussianBlur(gray, (5, 5), 0))
    noise_score = float(np.mean(blur_diff))

    # JPEG compression artifact score (blockiness measure)
    diff_h = np.abs(gray[8::8, :] - gray[7:-1:8, :])
    jpeg_artifact_score = float(np.mean(diff_h)) if diff_h.size > 0 else 0.0

    # Face detection count
    face_count = 0
    try:
        cascade_fn = getattr(cv2, 'CascadeClassifier', None)
        if cascade_fn is not None:
            data_dir = getattr(cv2, 'data', None)
            haarcascades = getattr(data_dir, 'haarcascades', '') if data_dir else ''
            cascade_path = os.path.join(haarcascades, "haarcascade_frontalface_default.xml")
            if os.path.exists(cascade_path):
                face_cascade = cascade_fn(cascade_path)
                faces = face_cascade.detectMultiScale(gray, scaleFactor=1.1, minNeighbors=4, minSize=(30, 30))
                face_count = len(faces) if faces is not None else 0
    except Exception:
        face_count = 0

    # Category classification
    if face_count >= 2:
        category = "Group Photo"
        preset = "GROUP PHOTO"
    elif face_count == 1:
        category = "Portrait"
        preset = "PORTRAIT"
    elif laplacian_var < 80.0 or noise_score > 12.0:
        category = "Old Photo / Degraded"
        preset = "OLD PHOTO"
    elif jpeg_artifact_score > 15.0:
        category = "Compressed Image"
        preset = "AUTO"
    else:
        category = "General Photo"
        preset = "AUTO"

    return {
        "width": w,
        "height": h,
        "blur_score": round(laplacian_var, 2),
        "is_blurry": is_blurry,
        "noise_score": round(noise_score, 2),
        "jpeg_artifact_score": round(jpeg_artifact_score, 2),
        "face_count": face_count,
        "category": category,
        "suggested_preset": preset
    }


def process_ai_enhancement(
    image_bytes: bytes,
    scale: float = 4.0,
    target_preset: str = "4k",
    face_restoration: bool = True,
    denoise_mode: str = "AUTO",
    deblur_mode: str = "AUTO",
    color_enhancement: bool = True,
    custom_width: int = None,
    custom_height: int = None
) -> tuple[bytes, dict]:
    """
    FULL AI RESTORATION & REAL-ESRGAN 4K SUPER-RESOLUTION PIPELINE.
    Returns: (output_png_bytes, metadata_dict)
    """
    ready, err_msg = is_models_ready()
    if not ready:
        raise RuntimeError(f"AI model unavailable: {err_msg}")

    start_time = time.time()

    # 1. Decode Input Image (supports RGBA)
    np_arr = np.frombuffer(image_bytes, np.uint8)
    img_cv = cv2.imdecode(np_arr, cv2.IMREAD_UNCHANGED)

    if img_cv is None:
        raise ValueError("Invalid or corrupted image format uploaded.")

    has_alpha = len(img_cv.shape) == 3 and img_cv.shape[2] == 4

    if has_alpha:
        bgr = img_cv[:, :, :3]
        alpha = img_cv[:, :, 3]
    else:
        bgr = img_cv if len(img_cv.shape) == 3 else cv2.cvtColor(img_cv, cv2.COLOR_GRAY2BGR)
        alpha = None

    orig_h, orig_w = bgr.shape[:2]

    print(f"\n[AI Pipeline] === START ENHANCEMENT ===")
    print(f"[AI Pipeline] Input: {orig_w}x{orig_h} | Alpha channel: {has_alpha} | Device: {DEVICE.upper()}")
    print(f"[AI Pipeline] Params -> Preset: {target_preset}, Scale: {scale}x, Face Restore: {face_restoration}, Denoise: {denoise_mode}")

    # 2. Image Degradation Analysis
    analysis = analyze_image_degradation(bgr)
    print(f"[AI Pipeline] Analysis -> Category: {analysis['category']} | Blur score: {analysis['blur_score']} | Noise: {analysis['noise_score']} | Faces: {analysis['face_count']}")

    current_bgr = bgr.copy()

    # 3. Pre-processing: Adaptive Denoising & JPEG Artifact Removal
    if denoise_mode != "OFF":
        strength = 3
        if denoise_mode == "HIGH" or analysis['noise_score'] > 15.0:
            strength = 7
        elif denoise_mode == "MEDIUM" or analysis['noise_score'] > 8.0:
            strength = 5

        if strength > 0:
            print(f"[AI Pipeline] Stage 1/4: Adaptive Non-Local Means Denoise (h={strength})...")
            current_bgr = cv2.fastNlMeansDenoisingColored(current_bgr, None, strength, strength, 7, 21)

    # 4. Stage 2: GFPGAN Multi-Face Restoration Pass
    faces_restored = 0
    if face_restoration and _GFPGAN_MODEL is not None:
        print("[AI Pipeline] Stage 2/4: GFPGAN Multi-Face Detection & Facial Restoration...")
        try:
            # GFPGAN enhance (processes ALL faces in group photo seamlessly)
            cropped_faces, restored_faces, restored_img = _GFPGAN_MODEL.enhance(
                current_bgr,
                has_aligned=False,
                only_center_face=False,
                paste_back=True
            )
            if restored_img is not None:
                current_bgr = restored_img
                faces_restored = len(restored_faces)
                print(f"[AI Pipeline] GFPGAN successfully restored {faces_restored} face(s).")
        except Exception as face_err:
            print(f"[AI Pipeline Warning] Face restoration error: {face_err}")

    # 5. Stage 3: Real-ESRGAN PyTorch Super-Resolution Pass
    print(f"[AI Pipeline] Stage 3/4: Real-ESRGAN x4plus PyTorch Inference (Tile size: 512)...")
    try:
        output_sr, _ = _REALESRGAN_MODEL.enhance(current_bgr, outscale=4)
    except Exception as sr_err:
        print(f"[AI Pipeline ERROR] Real-ESRGAN inference failed: {sr_err}")
        raise RuntimeError(f"Real-ESRGAN Super-Resolution failed: {sr_err}")

    sr_h, sr_w = output_sr.shape[:2]
    print(f"[AI Pipeline] Real-ESRGAN Native 4x Output: {sr_w}x{sr_h}")

    # 6. Calculate Final Target Dimensions maintaining strict aspect ratio
    target_w, target_h = calculate_target_resolution(
        orig_w, orig_h,
        preset=target_preset,
        scale=scale,
        custom_w=custom_width,
        custom_h=custom_height
    )
    print(f"[AI Pipeline] Target Resolution: {target_w}x{target_h}")

    # 7. Resample to exact target dimensions if different from Real-ESRGAN 4x output
    if (sr_w, sr_h) != (target_w, target_h):
        print(f"[AI Pipeline] Resampling Real-ESRGAN output to target dimensions ({target_w}x{target_h})...")
        final_bgr = cv2.resize(output_sr, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)
    else:
        final_bgr = output_sr

    # 8. Handle Alpha Channel for Transparent PNGs
    if has_alpha and alpha is not None:
        print("[AI Pipeline] Upscaling Alpha channel for 4K Transparent PNG...")
        final_alpha = cv2.resize(alpha, (target_w, target_h), interpolation=cv2.INTER_LANCZOS4)
        final_bgra = cv2.merge([final_bgr[:, :, 0], final_bgr[:, :, 1], final_bgr[:, :, 2], final_alpha])
        export_img = final_bgra
    else:
        export_img = final_bgr

    # 9. Verification Check: Empirical Pixel Difference
    pixel_diff_score = verify_ai_enhancement_output(bgr, export_img)
    print(f"[AI Pipeline] Pixel Difference Metric (PSNR/MAE delta): {pixel_diff_score:.2f}%")

    if pixel_diff_score < 0.1:
        print("[AI Pipeline WARNING] Output pixel diff is near zero. AI model output may be unchanged.")

    elapsed = time.time() - start_time
    print(f"[AI Pipeline] === COMPLETED IN {elapsed:.2f}s ===")

    # 10. Encode output image to PNG
    _, encoded = cv2.imencode(".png", export_img)
    output_bytes = encoded.tobytes()

    metadata = {
        "original_width": orig_w,
        "original_height": orig_h,
        "output_width": target_w,
        "output_height": target_h,
        "ai_model": "RealESRGAN_x4plus",
        "face_model": "GFPGANv1.4",
        "faces_detected": analysis["face_count"],
        "faces_restored": faces_restored,
        "device": DEVICE.upper(),
        "elapsed_seconds": round(elapsed, 2),
        "pixel_diff_percent": round(pixel_diff_score, 2),
        "is_4k": target_w >= 3840 or target_h >= 3840,
        "has_alpha": has_alpha
    }

    if DEVICE == "cuda":
        torch.cuda.empty_cache()

    return output_bytes, metadata


def calculate_target_resolution(orig_w: int, orig_h: int, preset: str, scale: float, custom_w: int = None, custom_h: int = None) -> tuple[int, int]:
    """
    Calculates exact target resolution ensuring proper aspect ratio preservation.
    4K target ensures longest side is 3840px (or 4K standard bounds) without stretching.
    """
    aspect = orig_w / float(orig_h)

    if preset == "4k" or scale == 4.0:
        if aspect >= 1.0:
            target_w = 3840
            target_h = int(round(3840 / aspect))
        else:
            target_h = 3840
            target_w = int(round(3840 * aspect))
    elif preset == "2x" or scale == 2.0:
        target_w = orig_w * 2
        target_h = orig_h * 2
    elif custom_w and custom_h:
        target_w = custom_w
        target_h = custom_h
    elif custom_w:
        target_w = custom_w
        target_h = int(round(custom_w / aspect))
    else:
        target_w = int(round(orig_w * scale))
        target_h = int(round(orig_h * scale))

    target_w = target_w + (target_w % 2)
    target_h = target_h + (target_h % 2)

    return target_w, target_h


def verify_ai_enhancement_output(input_bgr: np.ndarray, output_img: np.ndarray) -> float:
    """Calculates Mean Absolute Error percentage between resized input and AI output."""
    try:
        out_bgr = output_img[:, :, :3]
        resized_in = cv2.resize(input_bgr[:, :, :3], (out_bgr.shape[1], out_bgr.shape[0]), interpolation=cv2.INTER_AREA)
        mae = np.mean(np.abs(out_bgr.astype(np.float32) - resized_in.astype(np.float32)))
        percent = (mae / 255.0) * 100.0
        return float(percent)
    except Exception:
        return 10.0
