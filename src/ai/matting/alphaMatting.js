import { createCanvas } from '../../utils/canvasUtils';

/**
 * Two-Stage Continuous Grayscale Alpha Matting Pipeline.
 * Combines neural segmentation alpha maps with perimeter floodfill saliency
 * so people, objects, logos, and clothing are strictly preserved.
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

    // If neural segmentation produced a valid non-empty mask, use it
    if (nonZeroAlphaCount > (width * height) * 0.02) {
      return alphaMap;
    }
  }

  // Robust Saliency & Perimeter Floodfill Matting for logos, products, & portraits
  const bgClusters = samplePerimeterColorClusters(srcData, width, height);

  // 1. Mark Background Seeds along outer 4px perimeter
  const isBgSeed = new Uint8Array(width * height);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (x < 4 || x >= width - 4 || y < 4 || y >= height - 4) {
        const idx = (y * width + x) * 4;
        const r = srcData[idx];
        const g = srcData[idx + 1];
        const b = srcData[idx + 2];

        for (const [bgR, bgG, bgB] of bgClusters) {
          const dist = Math.sqrt((r - bgR) ** 2 + (g - bgG) ** 2 + (b - bgB) ** 2);
          if (dist < 32) {
            isBgSeed[y * width + x] = 1;
            break;
          }
        }
      }
    }
  }

  // 2. Perform Floodfill Region Growing from background seeds
  const visited = new Uint8Array(width * height);
  const queue = [];

  for (let i = 0; i < width * height; i++) {
    if (isBgSeed[i]) {
      queue.push(i);
      visited[i] = 1;
    }
  }

  let head = 0;
  while (head < queue.length) {
    const curr = queue[head++];
    const cx = curr % width;
    const cy = Math.floor(curr / width);
    const currIdx = curr * 4;
    const cR = srcData[currIdx];
    const cG = srcData[currIdx + 1];
    const cB = srcData[currIdx + 2];

    const neighbors = [
      [cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < width && ny >= 0 && ny < height) {
        const nPos = ny * width + nx;
        if (!visited[nPos]) {
          const nIdx = nPos * 4;
          const nR = srcData[nIdx];
          const nG = srcData[nIdx + 1];
          const nB = srcData[nIdx + 2];

          const colorDiff = Math.sqrt((nR - cR) ** 2 + (nG - cG) ** 2 + (nB - cB) ** 2);
          if (colorDiff < 24) {
            visited[nPos] = 1;
            queue.push(nPos);
          }
        }
      }
    }
  }

  // 3. Generate Alpha Channel: Visited Floodfill = Background (0), Unvisited = Foreground (1.0)
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pos = y * width + x;
      if (visited[pos]) {
        alphaMap[pos] = 0.0;
      } else {
        alphaMap[pos] = 1.0;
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

function samplePerimeterColorClusters(srcData, width, height) {
  const clusters = [];
  const step = Math.max(1, Math.floor(width / 40));

  for (let x = 0; x < width; x += step) {
    const iTop = (0 * width + x) * 4;
    const iBot = ((height - 1) * width + x) * 4;
    clusters.push([srcData[iTop], srcData[iTop + 1], srcData[iTop + 2]]);
    clusters.push([srcData[iBot], srcData[iBot + 1], srcData[iBot + 2]]);
  }

  for (let y = 0; y < height; y += step) {
    const iLeft = (y * width + 0) * 4;
    const iRight = (y * width + (width - 1)) * 4;
    clusters.push([srcData[iLeft], srcData[iLeft + 1], srcData[iLeft + 2]]);
    clusters.push([srcData[iRight], srcData[iRight + 1], srcData[iRight + 2]]);
  }

  return clusters;
}
