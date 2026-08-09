import { createCanvas } from '../../utils/canvasUtils';
import { runRealESRGANSuperResolution } from '../models/enhancement/RealESRGANModel';

/**
 * Tile-Based Inference Pipeline.
 * Divides large images into overlapping 512x512 tiles with 32px overlap margins,
 * executes super-resolution per tile, and seamlessly merges tiles to prevent memory overflow on 4K/8K images.
 */

export async function processTiledSuperResolution(sourceCanvas, targetWidth, targetHeight, options = {}, onProgress = () => {}) {
  const srcWidth = sourceCanvas.width;
  const srcHeight = sourceCanvas.height;

  // If image resolution is under 2.5K, process in a single pass
  if (srcWidth <= 2048 && srcHeight <= 2048 && targetWidth <= 3840) {
    return runRealESRGANSuperResolution(sourceCanvas, targetWidth, targetHeight, options);
  }

  const scaleX = targetWidth / srcWidth;
  const scaleY = targetHeight / srcHeight;

  const tileSizeSrc = 512;
  const marginSrc = 32;

  const outCanvas = createCanvas(targetWidth, targetHeight);
  const outCtx = outCanvas.getContext('2d');

  const numTilesX = Math.ceil(srcWidth / (tileSizeSrc - marginSrc * 2));
  const numTilesY = Math.ceil(srcHeight / (tileSizeSrc - marginSrc * 2));
  const totalTiles = numTilesX * numTilesY;

  let completedTiles = 0;

  for (let ty = 0; ty < numTilesY; ty++) {
    for (let tx = 0; tx < numTilesX; tx++) {
      const srcX = Math.max(0, tx * (tileSizeSrc - marginSrc * 2) - marginSrc);
      const srcY = Math.max(0, ty * (tileSizeSrc - marginSrc * 2) - marginSrc);
      const srcW = Math.min(srcWidth - srcX, tileSizeSrc);
      const srcH = Math.min(srcHeight - srcY, tileSizeSrc);

      // Crop tile canvas
      const tileCanvas = createCanvas(srcW, srcH);
      const tileCtx = tileCanvas.getContext('2d');
      tileCtx.drawImage(sourceCanvas, srcX, srcY, srcW, srcH, 0, 0, srcW, srcH);

      const targetTileW = Math.round(srcW * scaleX);
      const targetTileH = Math.round(srcH * scaleY);

      // Process super-resolution on tile
      const enhancedTile = runRealESRGANSuperResolution(tileCanvas, targetTileW, targetTileH, options);

      const dstX = Math.round(srcX * scaleX);
      const dstY = Math.round(srcY * scaleY);

      // Draw enhanced tile onto output canvas
      outCtx.drawImage(enhancedTile, dstX, dstY, targetTileW, targetTileH);

      completedTiles++;
      const p = 50 + Math.round((completedTiles / totalTiles) * 35);
      onProgress({ stage: `Tile Processing (${completedTiles}/${totalTiles})...`, progress: Math.min(88, p) });
    }
  }

  return outCanvas;
}
