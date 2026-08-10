import os
import sys
import time
import cv2
import numpy as np

# Ensure server folder is in Python path for testing
SERVER_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "..", "server"))
sys.path.insert(0, SERVER_DIR)

from ai_pipeline import (
    process_ai_enhancement,
    analyze_image_degradation,
    init_ai_models,
    is_models_ready,
    DEVICE
)

TEST_DIR = os.path.dirname(os.path.abspath(__file__))

def create_synthetic_test_images():
    """Generates synthetic test images covering all required categories."""
    os.makedirs(TEST_DIR, exist_ok=True)

    # 1. Low Resolution Portrait
    img_portrait = np.zeros((240, 180, 3), dtype=np.uint8)
    img_portrait[:] = (210, 220, 230)
    # Simple face shape
    cv2.ellipse(img_portrait, (90, 120), (50, 65), 0, 0, 360, (180, 150, 130), -1)
    cv2.circle(img_portrait, (70, 105), 8, (60, 40, 30), -1)
    cv2.circle(img_portrait, (110, 105), 8, (60, 40, 30), -1)
    cv2.ellipse(img_portrait, (90, 145), (20, 10), 0, 0, 180, (120, 50, 50), 2)
    cv2.imwrite(os.path.join(TEST_DIR, "low_resolution_portrait.jpg"), img_portrait)

    # 2. Group Photo (2 faces)
    img_group = np.zeros((300, 400, 3), dtype=np.uint8)
    img_group[:] = (240, 240, 240)
    # Face 1
    cv2.circle(img_group, (120, 150), 40, (190, 160, 140), -1)
    cv2.circle(img_group, (105, 140), 6, (40, 40, 40), -1)
    cv2.circle(img_group, (135, 140), 6, (40, 40, 40), -1)
    # Face 2
    cv2.circle(img_group, (280, 150), 40, (190, 160, 140), -1)
    cv2.circle(img_group, (265, 140), 6, (40, 40, 40), -1)
    cv2.circle(img_group, (295, 140), 6, (40, 40, 40), -1)
    cv2.imwrite(os.path.join(TEST_DIR, "group_photo.jpg"), img_group)

    # 3. Old Photo / Grainy
    img_old = np.zeros((320, 320, 3), dtype=np.uint8)
    noise = np.random.normal(128, 40, (320, 320, 3)).astype(np.uint8)
    img_old = cv2.addWeighted(img_old, 0.5, noise, 0.5, 0)
    cv2.imwrite(os.path.join(TEST_DIR, "old_photo.jpg"), img_old)

    # 4. Compressed Photo
    img_comp = np.zeros((200, 300, 3), dtype=np.uint8)
    cv2.rectangle(img_comp, (50, 50), (250, 150), (100, 180, 220), -1)
    cv2.imwrite(os.path.join(TEST_DIR, "compressed_photo.jpg"), img_comp, [int(cv2.IMWRITE_JPEG_QUALITY), 15])

    # 5. Landscape
    img_land = np.zeros((300, 500, 3), dtype=np.uint8)
    img_land[:150, :] = (230, 180, 120)  # Sky
    img_land[150:, :] = (50, 120, 40)    # Hills
    cv2.imwrite(os.path.join(TEST_DIR, "landscape.jpg"), img_land)

    # 6. Product Photo
    img_prod = np.zeros((350, 350, 3), dtype=np.uint8)
    img_prod[:] = (255, 255, 255)
    cv2.rectangle(img_prod, (100, 80), (250, 270), (40, 80, 200), -1)
    cv2.imwrite(os.path.join(TEST_DIR, "product.jpg"), img_prod)

    # 7. Screenshot PNG
    img_shot = np.zeros((300, 400, 3), dtype=np.uint8)
    cv2.putText(img_shot, "PIXELFORGE AI", (50, 150), cv2.FONT_HERSHEY_SIMPLEX, 1.2, (255, 255, 255), 2)
    cv2.imwrite(os.path.join(TEST_DIR, "screenshot.png"), img_shot)

    # 8. Document PNG
    img_doc = np.zeros((400, 300, 3), dtype=np.uint8)
    img_doc[:] = (255, 255, 255)
    cv2.putText(img_doc, "SPECIFICATION DOCUMENT", (20, 60), cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 0, 0), 2)
    cv2.imwrite(os.path.join(TEST_DIR, "document.png"), img_doc)

    # 9. Already 4K Image
    img_4k = np.zeros((2160, 3840, 3), dtype=np.uint8)
    img_4k[:] = (40, 40, 40)
    cv2.putText(img_4k, "4K ULTRA HD SOURCE", (1200, 1080), cv2.FONT_HERSHEY_SIMPLEX, 3.0, (255, 255, 255), 4)
    cv2.imwrite(os.path.join(TEST_DIR, "already_4k.jpg"), img_4k)

    print("[Test Suite] Synthetic test images generated in tests/images/")


def run_pipeline_test_suite():
    print("=" * 60)
    print("  PixelForge AI -- PyTorch Model Verification Suite")
    print("=" * 60)
    print(f"Device: {DEVICE.upper()}")

    ready, err = init_ai_models()
    if not ready:
        print(f"[Test Error] AI Models failed to load: {err}")
        sys.exit(1)

    create_synthetic_test_images()

    test_files = [
        "low_resolution_portrait.jpg",
        "group_photo.jpg",
        "old_photo.jpg",
        "compressed_photo.jpg",
        "landscape.jpg",
        "product.jpg",
        "screenshot.png",
        "document.png",
        "already_4k.jpg"
    ]

    passed = 0
    failed = 0

    for filename in test_files:
        filepath = os.path.join(TEST_DIR, filename)
        if not os.path.exists(filepath):
            print(f"[SKIP] File missing: {filename}")
            continue

        print(f"\n--- Testing: {filename} ---")
        with open(filepath, "rb") as f:
            img_bytes = f.read()

        try:
            start = time.time()
            out_bytes, meta = process_ai_enhancement(
                image_bytes=img_bytes,
                scale=4.0,
                target_preset="4k",
                face_restoration=True,
                denoise_mode="AUTO"
            )
            elapsed = time.time() - start

            out_np = np.frombuffer(out_bytes, np.uint8)
            out_cv = cv2.imdecode(out_np, cv2.IMREAD_UNCHANGED)
            out_h, out_w = out_cv.shape[:2]

            print(f"[PASS] Success! Output: {out_w}x{out_h} | Model: {meta['ai_model']} | Device: {meta['device']} | Time: {elapsed:.2f}s")
            print(f"       Pixel Diff: {meta['pixel_diff_percent']}% | Faces Restored: {meta['faces_restored']}")

            assert out_w > 0 and out_h > 0, "Output dimensions must be > 0"
            assert meta['pixel_diff_percent'] > 0.0, "Pixel diff must be non-zero"
            passed += 1

        except Exception as e:
            print(f"[FAIL] {filename}: {e}")
            failed += 1

    print("\n" + "=" * 60)
    print(f"TEST RESULTS: {passed} PASSED, {failed} FAILED.")
    print("=" * 60)

    if failed > 0:
        sys.exit(1)

if __name__ == "__main__":
    run_pipeline_test_suite()
