import { removeBackground as imglyRemoveBackground } from '@imgly/background-removal';

/**
 * RMBG Neural Background Removal Model Abstraction.
 * Executes neural network segmentation at original image resolution
 * and produces a continuous Float32/Uint8 alpha mask.
 */

export async function runRMBGModel(imageInput, onProgress = () => {}) {
  try {
    const rawBlob = await imglyRemoveBackground(imageInput, {
      publicPath: 'https://static.imgly.com/assets/imgly/background-removal-js/1.7.0/dist/',
      progress: (key, current, total) => {
        if (total > 0) {
          const p = 25 + Math.round((current / total) * 45);
          onProgress({ stage: `AI Model Execution (${key})...`, progress: Math.min(75, p) });
        }
      }
    });
    return rawBlob;
  } catch (err) {
    console.warn('RMBG Model primary load failed:', err?.message || err);
    return null;
  }
}
