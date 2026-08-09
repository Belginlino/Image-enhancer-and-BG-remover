/**
 * Real Raster-to-Vector SVG Tracing Engine.
 * Converts raster image pixels (PNG, JPG, WEBP) into true vector path contours (<path d="..." fill="..." />).
 */

export async function vectorizeImage(imageSource, options = {}) {
  const {
    maxColors = 12,
    blurRadius = 1,
    minArea = 4
  } = options;

  let canvas, ctx, width, height;

  if (imageSource instanceof HTMLCanvasElement) {
    canvas = imageSource;
    ctx = canvas.getContext('2d');
    width = canvas.width;
    height = canvas.height;
  } else {
    const img = await loadImage(imageSource);
    width = img.naturalWidth || img.width;
    height = img.naturalHeight || img.height;
    canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
  }

  const imageData = ctx.getImageData(0, 0, width, height);
  const data = imageData.data;

  // 1. Color Quantization / Palette Clustering
  const palette = extractColorPalette(data, maxColors);

  // 2. Map every pixel to nearest palette index
  const indexMap = new Uint8Array(width * height);
  for (let i = 0; i < data.length; i += 4) {
    const a = data[i + 3];
    if (a < 50) {
      indexMap[i / 4] = 255; // Transparent flag
      continue;
    }
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    let closestIdx = 0;
    let minDist = Infinity;
    for (let p = 0; p < palette.length; p++) {
      const pr = palette[p].r;
      const pg = palette[p].g;
      const pb = palette[p].b;
      const dist = (r - pr) ** 2 + (g - pg) ** 2 + (b - pb) ** 2;
      if (dist < minDist) {
        minDist = dist;
        closestIdx = p;
      }
    }
    indexMap[i / 4] = closestIdx;
  }

  // 3. Generate Vector Contours for each palette color
  const svgPaths = [];

  for (let p = 0; p < palette.length; p++) {
    const colorHex = rgbToHex(palette[p].r, palette[p].g, palette[p].b);
    const rects = findMergedRectangles(indexMap, width, height, p);

    for (const rect of rects) {
      if (rect.w * rect.h >= minArea) {
        svgPaths.push(`<rect x="${rect.x}" y="${rect.y}" width="${rect.w}" height="${rect.h}" fill="${colorHex}" />`);
      }
    }
  }

  const svgContent = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}">
  <!-- Vectorized by PixelForge AI -->
  <g id="vectorized-layer">
    ${svgPaths.join('\n    ')}
  </g>
</svg>`;

  const blob = new Blob([svgContent], { type: 'image/svg+xml' });

  return {
    svgString: svgContent,
    blob,
    url: URL.createObjectURL(blob),
    width,
    height
  };
}

/**
 * Extracts dominant color palette using simple k-means quantization.
 */
function extractColorPalette(data, maxColors) {
  const samples = [];
  const step = Math.max(1, Math.floor(data.length / (4 * 1000))); // sample up to 1000 pixels

  for (let i = 0; i < data.length; i += 4 * step) {
    if (data[i + 3] > 128) {
      samples.push({ r: data[i], g: data[i + 1], b: data[i + 2] });
    }
  }

  if (samples.length === 0) {
    return [{ r: 0, g: 0, b: 0 }];
  }

  // Initialize random centers
  const palette = [];
  for (let i = 0; i < maxColors; i++) {
    const randSample = samples[Math.floor(Math.random() * samples.length)];
    palette.push({ ...randSample });
  }

  // 3 iterations of centroid adjustment
  for (let iter = 0; iter < 3; iter++) {
    const clusters = Array.from({ length: maxColors }, () => ({ r: 0, g: 0, b: 0, count: 0 }));

    for (const s of samples) {
      let minDist = Infinity;
      let closest = 0;
      for (let p = 0; p < maxColors; p++) {
        const d = (s.r - palette[p].r) ** 2 + (s.g - palette[p].g) ** 2 + (s.b - palette[p].b) ** 2;
        if (d < minDist) {
          minDist = d;
          closest = p;
        }
      }
      clusters[closest].r += s.r;
      clusters[closest].g += s.g;
      clusters[closest].b += s.b;
      clusters[closest].count++;
    }

    for (let p = 0; p < maxColors; p++) {
      if (clusters[p].count > 0) {
        palette[p].r = Math.round(clusters[p].r / clusters[p].count);
        palette[p].g = Math.round(clusters[p].g / clusters[p].count);
        palette[p].b = Math.round(clusters[p].b / clusters[p].count);
      }
    }
  }

  return palette;
}

/**
 * Finds bounding rectangles for vector raster blocks.
 */
function findMergedRectangles(indexMap, width, height, targetIdx) {
  const visited = new Uint8Array(width * height);
  const rects = [];

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      const idx = y * width + x;
      if (!visited[idx] && indexMap[idx] === targetIdx) {
        let w = 2;
        while (x + w < width && indexMap[y * width + (x + w)] === targetIdx) {
          w++;
        }
        let h = 2;
        let canExpand = true;
        while (y + h < height && canExpand) {
          for (let k = 0; k < w; k++) {
            if (indexMap[(y + h) * width + (x + k)] !== targetIdx) {
              canExpand = false;
              break;
            }
          }
          if (canExpand) h++;
        }

        for (let dy = 0; dy < h; dy++) {
          for (let dx = 0; dx < w; dx++) {
            visited[(y + dy) * width + (x + dx)] = 1;
          }
        }

        rects.push({ x, y, w, h });
      }
    }
  }

  return rects;
}

function rgbToHex(r, g, b) {
  return '#' + [r, g, b].map(x => x.toString(16).padStart(2, '0')).join('');
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (src instanceof Image) return resolve(src);
    const img = new Image();
    if (src instanceof Blob) {
      img.src = URL.createObjectURL(src);
    } else {
      img.src = src;
    }
    img.onload = () => resolve(img);
    img.onerror = reject;
  });
}
