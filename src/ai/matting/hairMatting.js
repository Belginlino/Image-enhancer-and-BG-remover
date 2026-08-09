/**
 * Hair-Aware Micro-Strand Preservation Module.
 * Analyzes high-frequency spatial gradients in the head and beard regions
 * to preserve natural fine hair strands without creating smooth oval silhouettes.
 */

export function preserveHairDetails(sourceImageData, alphaMap, options = {}) {
  const { width, height, data: srcData } = sourceImageData;
  const { hairDetail = 'Standard' } = options;

  if (hairDetail === 'Off') return alphaMap;

  const outputAlpha = new Float32Array(alphaMap);
  const intensityFactor = hairDetail === 'High' || hairDetail === 'Maximum' ? 1.4 : 1.0;

  // Head/Upper Body Region (top 60% of image)
  const maxY = Math.floor(height * 0.65);

  for (let y = 1; y < maxY; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const alpha = alphaMap[idx];

      // Examine hair transition region (semi-transparent boundary)
      if (alpha > 0.05 && alpha < 0.92) {
        const pixIdx = idx * 4;
        const r = srcData[pixIdx];
        const g = srcData[pixIdx + 1];
        const b = srcData[pixIdx + 2];

        // High-pass Sobel edge gradient computation
        const gx =
          -srcData[((y - 1) * width + (x - 1)) * 4] + srcData[((y - 1) * width + (x + 1)) * 4] +
          -2 * srcData[(y * width + (x - 1)) * 4] + 2 * srcData[(y * width + (x + 1)) * 4] +
          -srcData[((y + 1) * width + (x - 1)) * 4] + srcData[((y + 1) * width + (x + 1)) * 4];

        const gy =
          -srcData[((y - 1) * width + (x - 1)) * 4] - 2 * srcData[((y - 1) * width + x) * 4] - srcData[((y - 1) * width + (x + 1)) * 4] +
          srcData[((y + 1) * width + (x - 1)) * 4] + 2 * srcData[((y + 1) * width + x) * 4] + srcData[((y + 1) * width + (x + 1)) * 4];

        const gradient = Math.sqrt(gx * gx + gy * gy) / 255.0;

        // If high spatial frequency gradient detected (fine hair strand structure)
        if (gradient > 0.15) {
          const hairAlphaBoost = alpha + gradient * 0.35 * intensityFactor;
          outputAlpha[idx] = Math.min(1.0, hairAlphaBoost);
        }
      }
    }
  }

  return outputAlpha;
}
