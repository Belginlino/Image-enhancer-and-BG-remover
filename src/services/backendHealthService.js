/**
 * Service to check Python FastAPI Real-ESRGAN & GFPGAN Server Health.
 */

const BACKEND_URL = 'http://localhost:8000';

export async function checkBackendHealth() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/health`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' }
    });

    if (response.ok) {
      const data = await response.json();
      return {
        isAvailable: data.status === 'ok',
        status: data.status,
        superResolutionModel: data.super_resolution_model || 'RealESRGAN_x4plus',
        superResolutionLoaded: !!data.super_resolution_loaded,
        faceModel: data.face_model || 'GFPGANv1.4',
        faceModelLoaded: !!data.face_model_loaded,
        device: data.device || 'cpu',
        modelLoaded: !!data.super_resolution_loaded && !!data.face_model_loaded,
        error: data.error
      };
    }
  } catch (err) {
    // Server unreachable
  }

  return {
    isAvailable: false,
    status: 'offline',
    superResolutionModel: 'RealESRGAN_x4plus',
    superResolutionLoaded: false,
    faceModel: 'GFPGANv1.4',
    faceModelLoaded: false,
    device: 'cpu',
    modelLoaded: false,
    error: 'Python backend server is offline on http://localhost:8000'
  };
}
