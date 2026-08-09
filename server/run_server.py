import os
import sys
import subprocess

def main():
    print("=" * 60)
    print("  PixelForge AI — Python FastAPI Enhancement Server")
    print("=" * 60)

    server_dir = os.path.dirname(os.path.abspath(__file__))
    os.chdir(server_dir)

    print("[AI] Starting FastAPI server on http://localhost:8000 ...")
    cmd = [sys.executable, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"]
    
    try:
        subprocess.run(cmd, check=True)
    except KeyboardInterrupt:
        print("\n[AI] Server stopped by user.")
    except Exception as e:
        print(f"[AI] Error launching server: {e}")

if __name__ == "__main__":
    main()
