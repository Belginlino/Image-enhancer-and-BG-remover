import { removeBackgroundAI } from '../ai';

/**
 * Background Removal Service Entry Point.
 * Proxy to high-precision two-stage AI segmentation & alpha matting engine.
 */

export async function removeBackground(imageInput, options = {}, onProgress = () => {}) {
  return await removeBackgroundAI(imageInput, options, onProgress);
}
