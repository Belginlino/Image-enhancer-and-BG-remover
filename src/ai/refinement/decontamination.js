/**
 * Alpha-Aware Foreground Color Decontamination Engine.
 * Solves C_fg = (C_obs - (1 - alpha) * C_bg) / alpha to eliminate
 * background color spill (cyan, blue, white halos) around hair, ears, shoulders, and clothing.
 */

export function decontaminateSpill(sourceImageData, alphaMap, options = {}) {
  const { decontaminate = true } = options;
  if (!decontaminate) return sourceImageData;

  const { width, height, data: srcData } = sourceImageData;
  const result = new ImageData(new Uint8ClampedArray(srcData), width, height);
  const outData = result.data;

  // 1. Identify Background Color Key (Sampled from alpha = 0 regions)
  let bgSumR = 0, bgSumG = 0, bgSumB = 0, bgCount = 0;
  for (let i = 0; i < width * height; i += 20) {
    if (alphaMap[i] === 0) {
      bgSumR += srcData[i * 4];
      bgSumG += srcData[i * 4 + 1];
      bgSumB += srcData[i * 4 + 2];
      bgCount++;
    }
  }

  const bgR = bgCount > 0 ? bgSumR / bgCount : 255;
  const bgG = bgCount > 0 ? bgSumG / bgCount : 255;
  const bgB = bgCount > 0 ? bgSumB / bgCount : 255;

  // 2. Process Boundary Band Pixels
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      const idx = y * width + x;
      const alpha = alphaMap[idx];
      const pixIdx = idx * 4;

      // Apply alpha channel value to output
      outData[pixIdx + 3] = Math.round(alpha * 255);

      if (alpha > 0.05 && alpha < 0.98) {
        // Sample nearby solid interior foreground pixels (alpha > 0.95)
        let fgSumR = 0, fgSumG = 0, fgSumB = 0, fgCount = 0;

        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nIdx = (y + dy) * width + (x + dx);
            if (alphaMap[nIdx] > 0.92) {
              const nPix = nIdx * 4;
              fgSumR += srcData[nPix];
              fgSumG += srcData[nPix + 1];
              fgSumB += srcData[nPix + 2];
              fgCount++;
            }
          }
        }

        if (fgCount > 0) {
          const avgFgR = fgSumR / fgCount;
          const avgFgG = fgSumG / fgCount;
          const avgFgB = fgSumB / fgCount;

          // Reconstruct foreground color by stripping background spill contribution
          const rObs = srcData[pixIdx];
          const gObs = srcData[pixIdx + 1];
          const bObs = srcData[pixIdx + 2];

          // Un-mix background color: C_fg = (C_obs - (1 - alpha) * C_bg) / alpha
          let cleanR = (rObs - (1 - alpha) * bgR) / Math.max(0.1, alpha);
          let cleanG = (gObs - (1 - alpha) * bgG) / Math.max(0.1, alpha);
          let cleanB = (bObs - (1 - alpha) * bgB) / Math.max(0.1, alpha);

          // Blend with solid neighbor foreground to preserve natural tones
          outData[pixIdx] = Math.round(Math.min(255, Math.max(0, cleanR * 0.5 + avgFgR * 0.5)));
          outData[pixIdx + 1] = Math.round(Math.min(255, Math.max(0, cleanG * 0.5 + avgFgG * 0.5)));
          outData[pixIdx + 2] = Math.round(Math.min(255, Math.max(0, cleanB * 0.5 + avgFgB * 0.5)));
        }
      }
    }
  }

  return result;
}
