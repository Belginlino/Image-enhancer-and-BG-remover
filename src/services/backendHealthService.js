/**
 * Service to check Python FastAPI AI Backend Health & Server Status.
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
        isAvailable: true,
        status: data.status || 'ok',
        aiModel: data.ai_model || 'Real-ESRGAN x4plus',
        faceModel: data.face_model || 'GFPGAN v1.4',
        device: data.device || 'cpu',
        modelLoaded: !!data.model_loaded
      };
    }
  } catch (err) {
    // Backend offline / un-reachable
  }

  return {
    isAvailable: false,
    status: 'offline',
    aiModel: 'Unavailable',
    faceModel: 'Unavailable',
    device: 'none',
    modelLoaded: false
  };
}
