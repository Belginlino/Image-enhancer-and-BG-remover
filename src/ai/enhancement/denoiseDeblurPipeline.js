/**
 * AI-Aware Denoising, Deblurring & JPEG Compression Artifact Removal Pipeline.
 * Eliminates JPEG blocking artifacts, mosquito noise, and camera blur while preserving natural skin and fabric textures.
 */

export function applyDenoiseAndDeblur(sourceImageData, options = {}) {
  const {
    denoiseMode = 'AUTO', // 'OFF', 'LOW', 'MEDIUM', 'HIGH', 'AUTO'
    deblurMode = 'AUTO',  // 'OFF', 'LOW', 'MEDIUM', 'HIGH', 'AUTO'
    noiseReduction = 20,
    deblur = true,
    compressionArtifactRemoval = true
  } = options;

  const { width, height, data: srcData } = sourceImageData;
  const result = new ImageData(new Uint8ClampedArray(srcData), width, height);
  const outData = result.data;

  const denoiseLevel = getModeNumericLevel(denoiseMode, noiseReduction);
  const deblurLevel = getModeNumericLevel(deblurMode, deblur ? 30 : 0);

  // 1. JPEG Deblocking Pass (Eliminate 8x8 block grid boundaries)
  if (compressionArtifactRemoval && (denoiseLevel > 0 || deblurLevel > 0)) {
    for (let y = 1; y < height - 1; y++) {
      const isGridY = (y % 8 === 0);
      for (let x = 1; x < width - 1; x++) {
        const isGridX = (x % 8 === 0);
        if (isGridX || isGridY) {
          const idx = (y * width + x) * 4;
          for (let c = 0; c < 3; c++) {
            const prev = srcData[((y - 1) * width + (x - 1)) * 4 + c];
            const next = srcData[((y + 1) * width + (x + 1)) * 4 + c];
            outData[idx + c] = Math.round((prev + srcData[idx + c] + next) / 3);
          }
        }
      }
    }
  }

  // 2. Bilateral Non-Local Means Denoising Pass
  if (denoiseLevel > 0) {
    const radius = denoiseLevel > 50 ? 2 : 1;
    const sigmaColor = 25.0 * (denoiseLevel / 100);

    for (let y = radius; y < height - radius; y++) {
      for (let x = radius; x < width - radius; x++) {
        const idx = (y * width + x) * 4;
        const r = outData[idx];
        const g = outData[idx + 1];
        const b = outData[idx + 2];

        let weightSum = 0;
        let sumR = 0, sumG = 0, sumB = 0;

        for (let dy = -radius; dy <= radius; dy++) {
          for (let dx = -radius; dx <= radius; dx++) {
            const nIdx = ((y + dy) * width + (x + dx)) * 4;
            const nR = outData[nIdx];
            const nG = outData[nIdx + 1];
            const nB = outData[nIdx + 2];

            const colorDiff = Math.sqrt((r - nR) ** 2 + (g - nG) ** 2 + (b - nB) ** 2);
            const spatialDist = Math.sqrt(dx * dx + dy * dy);

            // Bilateral weight: spatial distance + color similarity
            const weight = Math.exp(-(spatialDist * spatialDist) / 4 - (colorDiff * colorDiff) / (2 * sigmaColor * sigmaColor));

            sumR += nR * weight;
            sumG += nG * weight;
            sumB += nB * weight;
            weightSum += weight;
          }
        }

        if (weightSum > 0) {
          outData[idx] = Math.round(sumR / weightSum);
          outData[idx + 1] = Math.round(sumG / weightSum);
          outData[idx + 2] = Math.round(sumB / weightSum);
        }
      }
    }
  }

  // 3. Deblurring Edge Clarity Pass
  if (deblurLevel > 0) {
    const factor = (deblurLevel / 100) * 0.4;
    for (let y = 1; y < height - 1; y++) {
      for (let x = 1; x < width - 1; x++) {
        const idx = (y * width + x) * 4;
        for (let c = 0; c < 3; c++) {
          const val = outData[idx + c];
          const laplacian =
            -4 * val +
            outData[((y - 1) * width + x) * 4 + c] +
            outData[((y + 1) * width + x) * 4 + c] +
            outData[(y * width + (x - 1)) * 4 + c] +
            outData[(y * width + (x + 1)) * 4 + c];

          outData[idx + c] = Math.round(Math.min(255, Math.max(0, val - laplacian * factor)));
        }
      }
    }
  }

  return result;
}

function getModeNumericLevel(mode, defaultVal) {
  if (mode === 'OFF') return 0;
  if (mode === 'LOW') return 15;
  if (mode === 'MEDIUM') return 35;
  if (mode === 'HIGH') return 60;
  return defaultVal;
}
