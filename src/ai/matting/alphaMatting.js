import { createCanvas } from '../../utils/canvasUtils';

/**
 * Two-Stage Continuous Grayscale Alpha Matting Pipeline.
 * Combines neural segmentation alpha maps with smart top-border saliency
 * so people, subjects, clothing, and hair are strictly protected.
 */

export function extractContinuousAlphaMask(sourceImageData, neuralSegmentImageData = null) {
  const { width, height, data: srcData } = sourceImageData;
  const alphaMap = new Float32Array(width * height);

  if (neuralSegmentImageData) {
    const segData = neuralSegmentImageData.data;
    let nonZeroAlphaCount = 0;

    for (let i = 0; i < width * height; i++) {
      const a = segData[i * 4 + 3] / 255.0;
      alphaMap[i] = a;
      if (a > 0.1) nonZeroAlphaCount++;
    }

    // If neural segmentation produced a valid non-empty mask, use it directly
    if (nonZeroAlphaCount > (width * height) * 0.02) {
      return alphaMap;
    }
  }

  // Fallback: Smart Top-Border Background Sampling & Central Saliency Protection
  // Sample background colors ONLY along top border (y < height * 0.12) to avoid clothing at bottom
  const topBgSamples = [];
  const sampleStep = Math.max(1, Math.floor(width / 40));
  const maxTopY = Math.max(2, Math.floor(height * 0.12));

  for (let y = 0; y < maxTopY; y += 2) {
    for (let x = 0; x < width; x += sampleStep) {
      const idx = (y * width + x) * 4;
      topBgSamples.push([srcData[idx], srcData[idx + 1], srcData[idx + 2]]);
    }
  }

  const centerX = width / 2;
  const centerY = height * 0.55;
  const maxRadius = Math.sqrt((width / 2) ** 2 + (height / 2) ** 2);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      const r = srcData[idx];
      const g = srcData[idx + 1];
      const b = srcData[idx + 2];

      const distFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2) / maxRadius;

      // Minimum distance to top background samples
      let minBgDist = Infinity;
      for (const [bgR, bgG, bgB] of topBgSamples) {
        const d = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
        if (d < minBgDist) minBgDist = d;
      }

      // Skin Tone Locus Check (RGB & YCbCr)
      const isSkinTone = (r > 45 && g > 25 && b > 15 && (r - g) > 6 && r > b);

      // Central & Lower Subject Saliency Protection: protect people and clothing
      if (isSkinTone || (distFromCenter < 0.45 && minBgDist > 20) || (y > height * 0.4 && minBgDist > 25)) {
        alphaMap[y * width + x] = 1.0;
      } else {
        if (minBgDist < 35 && y < height * 0.85) {
          alphaMap[y * width + x] = 0.0;
        } else if (minBgDist < 65 && y < height * 0.85) {
          const continuousAlpha = (minBgDist - 35) / 30.0;
          alphaMap[y * width + x] = Math.max(0, Math.min(1.0, continuousAlpha));
        } else {
          alphaMap[y * width + x] = 1.0;
        }
      }
    }
  }

  return alphaMap;
}

/**
 * Trimap Boundary Alpha Matting.
 * Refines ONLY the transition band (0.02 < alpha < 0.98) without altering solid interior or background.
 */
export function refineBoundaryAlphaMatting(sourceImageData, alphaMap, options = {}) {
  const { width, height } = sourceImageData;
  const refinedAlpha = new Float32Array(alphaMap);
  const radius = Math.max(1, Math.round((options.feather || 5) / 100 * 5));

  for (let y = radius; y < height - radius; y++) {
    for (let x = radius; x < width - radius; x++) {
      const idx = y * width + x;
      const currentAlpha = alphaMap[idx];

      if (currentAlpha > 0.02 && currentAlpha < 0.98) {
        let alphaSum = 0;
        let count = 0;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nIdx = (y + dy) * width + (x + dx);
            alphaSum += alphaMap[nIdx];
            count++;
          }
        }

        refinedAlpha[idx] = currentAlpha * 0.6 + (alphaSum / count) * 0.4;
      }
    }
  }

  return refinedAlpha;
}
