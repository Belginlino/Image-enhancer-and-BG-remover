import os
import requests

WEIGHTS_DIR = os.path.join(os.path.dirname(__file__), "weights")

MODEL_URLS = {
    "RealESRGAN_x4plus.pth": "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth",
    "GFPGANv1.4.pth": "https://github.com/TencentARC/GFPGAN/releases/download/v1.3.0/GFPGANv1.4.pth"
}

def ensure_models_downloaded():
    os.makedirs(WEIGHTS_DIR, exist_ok=True)
    for model_name, url in MODEL_URLS.items():
        dest_path = os.path.join(WEIGHTS_DIR, model_name)
        if not os.path.exists(dest_path):
            print(f"[AI] Downloading model weights for {model_name}...")
            try:
                response = requests.get(url, stream=True, timeout=60)
                response.raise_for_status()
                with open(dest_path, "wb") as f:
                    for chunk in response.iter_content(chunk_size=8192):
                        f.write(chunk)
                print(f"[AI] Successfully downloaded {model_name}.")
            except Exception as e:
                print(f"[AI] Warning: Failed to download {model_name}: {e}")
        else:
            print(f"[AI] Model weights present: {model_name}")

if __name__ == "__main__":
    ensure_models_downloaded()
