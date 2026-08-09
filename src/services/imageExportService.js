import { jsPDF } from 'jspdf';
import { renderHighDefUpscale, createCanvas, canvasToBlob } from '../utils/canvasUtils';
import { calculateOutputDimensions } from '../utils/imageDimensions';
import { vectorizeImage } from './vectorizationService';
import { downloadFile, generateExportFileName } from '../utils/downloadUtils';

/**
 * High-performance Export Service.
 * Converts canvas/image to target format (PNG, JPG, WEBP, SVG, PDF),
 * rescales to 4K/2K/Custom maintaining aspect ratio, and triggers download.
 */

export async function exportProcessedImage(sourceCanvasOrImage, options = {}) {
  const {
    fileName = 'pixelforge_image',
    format = 'png',               // 'png', 'jpg', 'webp', 'svg', 'pdf'
    resolution = '4k',            // 'original', '2k', '4k', 'custom'
    quality = 100,                // 60 - 100
    customWidth = null,
    customHeight = null,
    lockAspect = true,
    // PDF specific options
    pdfPageSize = 'a4',           // 'a4', 'a3', 'letter', 'original', 'custom'
    pdfOrientation = 'portrait',  // 'portrait', 'landscape'
    pdfMargin = 10                // in mm
  } = options;

  let baseCanvas;

  const isCanvas = (typeof HTMLCanvasElement !== 'undefined' && sourceCanvasOrImage instanceof HTMLCanvasElement) ||
                   (typeof OffscreenCanvas !== 'undefined' && sourceCanvasOrImage instanceof OffscreenCanvas) ||
                   (sourceCanvasOrImage && typeof sourceCanvasOrImage.getContext === 'function');

  if (isCanvas) {
    baseCanvas = sourceCanvasOrImage;
  } else if (sourceCanvasOrImage instanceof HTMLImageElement) {
    baseCanvas = createCanvas(sourceCanvasOrImage.naturalWidth || sourceCanvasOrImage.width, sourceCanvasOrImage.naturalHeight || sourceCanvasOrImage.height);
    const ctx = baseCanvas.getContext('2d');
    ctx.drawImage(sourceCanvasOrImage, 0, 0);
  } else if (sourceCanvasOrImage?.canvas && (sourceCanvasOrImage.canvas.getContext || sourceCanvasOrImage.canvas instanceof HTMLCanvasElement)) {
    baseCanvas = sourceCanvasOrImage.canvas;
  } else if (typeof sourceCanvasOrImage === 'string' || sourceCanvasOrImage?.previewUrl || sourceCanvasOrImage?.url) {
    const img = await loadImage(sourceCanvasOrImage?.url || sourceCanvasOrImage?.previewUrl || sourceCanvasOrImage);
    baseCanvas = createCanvas(img.naturalWidth || img.width, img.naturalHeight || img.height);
    const ctx = baseCanvas.getContext('2d');
    ctx.drawImage(img, 0, 0);
  } else {
    throw new Error('Invalid source image element for export.');
  }

  const origW = baseCanvas.width;
  const origH = baseCanvas.height;

  // 1. Calculate Target Dimensions for Resolution Preset
  const targetDims = calculateOutputDimensions(origW, origH, resolution, customWidth, customHeight, lockAspect);

  // 2. High-definition upscale/resample pass to target resolution
  const targetCanvas = (targetDims.width === origW && targetDims.height === origH)
    ? baseCanvas
    : await renderHighDefUpscale(baseCanvas, targetDims.width, targetDims.height);

  const cleanFormat = format.toLowerCase();
  const exportName = generateExportFileName(fileName, 'pixelforge', targetDims.label.toLowerCase(), cleanFormat);

  // 3. Export according to target format
  if (cleanFormat === 'svg') {
    const vectorResult = await vectorizeImage(targetCanvas, { maxColors: 16 });
    downloadFile(vectorResult.blob, exportName);
    return { success: true, fileName: exportName, width: targetDims.width, height: targetDims.height };
  }

  if (cleanFormat === 'pdf') {
    const pdfBlob = await generatePDFDocument(targetCanvas, {
      pageSize: pdfPageSize,
      orientation: pdfOrientation,
      margin: pdfMargin
    });
    downloadFile(pdfBlob, exportName);
    return { success: true, fileName: exportName, width: targetDims.width, height: targetDims.height };
  }

  // PNG, JPG, WEBP formats
  let mimeType = 'image/png';
  if (cleanFormat === 'jpg' || cleanFormat === 'jpeg') mimeType = 'image/jpeg';
  if (cleanFormat === 'webp') mimeType = 'image/webp';

  // If JPG, render background over white canvas (since JPG doesn't support transparency)
  let exportCanvas = targetCanvas;
  if (mimeType === 'image/jpeg') {
    exportCanvas = createCanvas(targetDims.width, targetDims.height);
    const ctx = exportCanvas.getContext('2d');
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetDims.width, targetDims.height);
    ctx.drawImage(targetCanvas, 0, 0);
  }

  const qualityFactor = quality / 100;

  const blob = await canvasToBlob(exportCanvas, mimeType, qualityFactor);
  downloadFile(blob, exportName);

  return {
    success: true,
    fileName: exportName,
    width: targetDims.width,
    height: targetDims.height,
    blob
  };
}

/**
 * Generates a PDF document containing the processed image using jsPDF.
 */
async function generatePDFDocument(canvas, { pageSize, orientation, margin }) {
  const blob = await canvasToBlob(canvas, 'image/png');
  const imgData = await new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
  const imgWidth = canvas.width;
  const imgHeight = canvas.height;

  let doc;

  if (pageSize === 'original') {
    // PDF document dimensions match exact image pixels converted to pt
    doc = new jsPDF({
      orientation: imgWidth >= imgHeight ? 'landscape' : 'portrait',
      unit: 'px',
      format: [imgWidth, imgHeight]
    });
    doc.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
  } else {
    doc = new jsPDF({
      orientation: orientation || (imgWidth >= imgHeight ? 'landscape' : 'portrait'),
      unit: 'mm',
      format: pageSize || 'a4'
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const availWidth = pageWidth - (margin * 2);
    const availHeight = pageHeight - (margin * 2);

    const imgRatio = imgWidth / imgHeight;
    const pageRatio = availWidth / availHeight;

    let renderW, renderH;
    if (imgRatio > pageRatio) {
      renderW = availWidth;
      renderH = availWidth / imgRatio;
    } else {
      renderH = availHeight;
      renderW = availHeight * imgRatio;
    }

    const posX = margin + (availWidth - renderW) / 2;
    const posY = margin + (availHeight - renderH) / 2;

    doc.addImage(imgData, 'PNG', posX, posY, renderW, renderH);
  }

  return doc.output('blob');
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    if (src instanceof Image) return resolve(src);
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = typeof src === 'string' ? src : URL.createObjectURL(src);
  });
}
