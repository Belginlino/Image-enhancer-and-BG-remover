import { restoreFacesInImage } from '../models/enhancement/FaceRestorationModel';
import { applyDenoiseAndDeblur } from './denoiseDeblurPipeline';
import { processTiledSuperResolution } from './tiledInference';
import { calculateOutputDimensions } from '../../utils/imageDimensions';
import { createCanvas, canvasToBlob } from '../../utils/canvasUtils';

/**
 * Complete AI Image Restoration & 4K Super-Resolution Pipeline.
 * Implements 5-stage orchestration:
 * Stage 1: Quality & Composition Analysis
 * Stage 2: Multi-Face Detection & Individual Face Restoration
 * Stage 3: AI Denoising, Deblurring & Deblocking Pass
 * Stage 4: Tile-based Real-ESRGAN Super-Resolution
 * Stage 5: Color Restoration & Natural Edge Refinement
 */

export async function processAIEnhancementPipeline(imageInput, options = {}, onProgress = () => {}) {
  const {
    preset = 'standard',
    scalePreset = '4k',
    customWidth = null,
    customHeight = null,
    lockAspect = true,
    sharpness = 35,
    noiseReduction = 20,
    detailRecovery = 50,
    faceEnhancement = true,
    faceRestorationStrength = 80,
    colorEnhancement = true,
    colorRestorationStrength = 50,
    denoiseMode = 'AUTO',
    deblurMode = 'AUTO',
    deblur = true,
    compressionArtifactRemoval = true
  } = options;

  onProgress({ stage: 'Analyzing image composition & detecting faces...', progress: 10 });

  const { img, canvas: srcCanvas, ctx: srcCtx } = await loadImageCanvas(imageInput);
  const origWidth = img.naturalWidth || img.width;
  const origHeight = img.naturalHeight || img.height;

  // Calculate target upscaled dimensions maintaining exact aspect ratio
  const targetDims = calculateOutputDimensions(origWidth, origHeight, scalePreset, customWidth, customHeight, lockAspect);

  let currentImageData = srcCtx.getImageData(0, 0, origWidth, origHeight);

  // Stage 1: Multi-Face Detection & Facial Detail Restoration (GFPGAN/CodeFormer)
  if (faceEnhancement) {
    onProgress({ stage: 'Stage 1: Restoring multi-person facial details...', progress: 25 });
    currentImageData = restoreFacesInImage(currentImageData, {
      faceEnhancement: true,
      faceRestorationStrength
    });
  }

  // Stage 2: AI Denoising, Deblurring & JPEG Deblocking Pass
  onProgress({ stage: 'Stage 2: Removing noise & JPEG compression artifacts...', progress: 45 });
  currentImageData = applyDenoiseAndDeblur(currentImageData, {
    denoiseMode,
    deblurMode,
    noiseReduction,
    deblur,
    compressionArtifactRemoval
  });

  const prepCanvas = createCanvas(origWidth, origHeight);
  const prepCtx = prepCanvas.getContext('2d');
  prepCtx.putImageData(currentImageData, 0, 0);

  // Stage 3: Tile-Based Real-ESRGAN Super-Resolution
  onProgress({ stage: `Stage 3: Real-ESRGAN 4K Super-Resolution (${targetDims.width} × ${targetDims.height})...`, progress: 65 });
  const superResCanvas = await processTiledSuperResolution(
    prepCanvas,
    targetDims.width,
    targetDims.height,
    { sharpness, detailRecovery },
    onProgress
  );

  // Stage 4: Color Restoration & Natural Saturation Pass
  onProgress({ stage: 'Stage 4: Refining colors & natural contrast...', progress: 90 });
  const finalCanvas = applyColorRestorationPass(superResCanvas, {
    colorEnhancement,
    colorRestorationStrength
  });

  onProgress({ stage: 'Finalizing 4K AI restoration...', progress: 100 });

  const blob = await canvasToBlob(finalCanvas, 'image/png');

  return {
    blob,
    url: URL.createObjectURL(blob),
    width: targetDims.width,
    height: targetDims.height,
    scale: targetDims.scale,
    is4K: targetDims.width >= 3840 || targetDims.height >= 3840,
    originalWidth: origWidth,
    originalHeight: origHeight,
    canvas: finalCanvas
  };
}

function applyColorRestorationPass(canvas, { colorEnhancement, colorRestorationStrength }) {
  if (!colorEnhancement) return canvas;

  const ctx = canvas.getContext('2d');
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;
  const factor = (colorRestorationStrength / 100) * 0.15;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];

    const gray = 0.299 * r + 0.587 * g + 0.114 * b;

    // S-curve contrast adjustment
    const contrastR = ((r / 255 - 0.5) * (1 + factor) + 0.5) * 255;
    const contrastG = ((g / 255 - 0.5) * (1 + factor) + 0.5) * 255;
    const contrastB = ((b / 255 - 0.5) * (1 + factor) + 0.5) * 255;

    // Subtle natural saturation boost
    data[i] = Math.round(Math.min(255, Math.max(0, gray + (contrastR - gray) * (1 + factor))));
    data[i + 1] = Math.round(Math.min(255, Math.max(0, gray + (contrastG - gray) * (1 + factor))));
    data[i + 2] = Math.round(Math.min(255, Math.max(0, gray + (contrastB - gray) * (1 + factor))));
  }

  ctx.putImageData(imageData, 0, 0);
  return canvas;
}

async function loadImageCanvas(imageInput) {
  let img;
  if (imageInput instanceof Image) {
    img = imageInput;
  } else if (imageInput instanceof Blob || imageInput instanceof File) {
    img = await loadImageFromBlob(imageInput);
  } else if (typeof imageInput === 'string') {
    img = await loadImageFromUrl(imageInput);
  } else {
    throw new Error('Unsupported image source.');
  }

  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');
  ctx.drawImage(img, 0, 0);

  return { img, canvas, ctx };
}

function loadImageFromBlob(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = reject;
    img.src = url;
  });
}

function loadImageFromUrl(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}
