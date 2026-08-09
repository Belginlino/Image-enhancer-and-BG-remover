import { createCanvas } from '../../utils/canvasUtils';

/**
 * Two-Stage Continuous Grayscale Alpha Matting Pipeline.
 * Preserves soft continuous alpha values (20–230) for hair strands, ears, glasses, and fine edges.
 */

export function extractContinuousAlphaMask(sourceImageData, neuralSegmentImageData = null) {
  const { width, height, data: srcData } = sourceImageData;
  const len = srcData.length;
  const alphaMap = new Float32Array(width * height);

  if (neuralSegmentImageData) {
    const segData = neuralSegmentImageData.data;
    for (let i = 0; i < width * height; i++) {
      alphaMap[i] = segData[i * 4 + 3] / 255.0;
    }
  } else {
    // Saliency-based continuous alpha estimation if neural segmentation unavailable
    const borderSamples = samplePerimeterColors(srcData, width, height);
    const centerX = width / 2;
    const centerY = height * 0.5;
    const maxRadius = Math.sqrt((width / 2) ** 2 + (height / 2) ** 2);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        const r = srcData[idx];
        const g = srcData[idx + 1];
        const b = srcData[idx + 2];

        // Skin Tone Locus Protection (RGB & YCbCr)
        const isSkinTone = (r > 45 && g > 25 && b > 15 && (r - g) > 6 && r > b) ||
                           (r > 180 && g > 130 && b > 100);

        const distFromCenter = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2) / maxRadius;

        let minBgDist = Infinity;
        for (const [bgR, bgG, bgB] of borderSamples) {
          const d = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
          if (d < minBgDist) minBgDist = d;
        }

        if (isSkinTone || (distFromCenter < 0.35 && minBgDist > 15)) {
          alphaMap[y * width + x] = 1.0;
        } else {
          if (minBgDist < 35) {
            alphaMap[y * width + x] = 0.0;
          } else if (minBgDist < 70) {
            const continuousAlpha = (minBgDist - 35) / 35.0;
            alphaMap[y * width + x] = Math.max(0, Math.min(1.0, continuousAlpha));
          } else {
            alphaMap[y * width + x] = 1.0;
          }
        }
      }
    }
  }

  return alphaMap;
}

/**
 * Trimap Guided Filter Refinement.
 * Refines ONLY the transition band (5 < alpha < 250) without altering solid interior or background.
 */
export function refineBoundaryAlphaMatting(sourceImageData, alphaMap, options = {}) {
  const { width, height } = sourceImageData;
  const refinedAlpha = new Float32Array(alphaMap);

  const radius = Math.max(1, Math.round((options.feather || 5) / 100 * 6));

  // Identify Transition Band
  for (let y = radius; y < height - radius; y++) {
    for (let x = radius; x < width - radius; x++) {
      const idx = y * width + x;
      const currentAlpha = alphaMap[idx];

      // If in transition zone (semi-transparent boundary)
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

        const avgAlpha = alphaSum / count;
        // Soft blend preserving continuous gradient
        refinedAlpha[idx] = currentAlpha * 0.6 + avgAlpha * 0.4;
      }
    }
  }

  return refinedAlpha;
}

function samplePerimeterColors(srcData, width, height) {
  const samples = [];
  const step = Math.max(1, Math.floor(width / 30));

  for (let x = 0; x < width; x += step) {
    const iTop = (0 * width + x) * 4;
    samples.push([srcData[iTop], srcData[iTop + 1], srcData[iTop + 2]]);
  }

  for (let y = 0; y < height; y += step) {
    const iLeft = (y * width + 0) * 4;
    const iRight = (y * width + (width - 1)) * 4;
    samples.push([srcData[iLeft], srcData[iLeft + 1], srcData[iLeft + 2]]);
    samples.push([srcData[iRight], srcData[iRight + 1], srcData[iRight + 2]]);
  }

  return samples;
}
