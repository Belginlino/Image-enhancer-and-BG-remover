import { runRMBGModel } from '../models/backgroundRemoval/RMBGModel';
import { extractContinuousAlphaMask, refineBoundaryAlphaMatting } from '../matting/alphaMatting';
import { preserveHairDetails } from '../matting/hairMatting';
import { decontaminateSpill } from '../refinement/decontamination';
import { evaluateEdgeQuality } from '../refinement/qualityEvaluator';
import { createCanvas, canvasToBlob } from '../../utils/canvasUtils';

/**
 * Main AI Segmentation & Alpha Matting Pipeline.
 * Implements two-stage processing:
 * Stage 1: Continuous Neural Alpha Segmentation.
 * Stage 2: Hair-Aware Trimap Alpha Matting & Color Decontamination.
 */

export async function processAISegmentationPipeline(imageInput, options = {}, onProgress = () => {}) {
  const {
    processingMode = 'BALANCED', // 'FAST', 'BALANCED', 'ULTRA QUALITY'
    hairDetail = 'Standard',
    edgeSmoothing = 15,
    feather = 5,
    decontaminate = true
  } = options;

  onProgress({ stage: 'Loading source image bitmap...', progress: 10 });

  const { img, canvas: srcCanvas, ctx: srcCtx } = await loadImageCanvas(imageInput);
  const width = img.naturalWidth || img.width;
  const height = img.naturalHeight || img.height;
  const sourceImageData = srcCtx.getImageData(0, 0, width, height);

  let neuralSegmentData = null;

  if (processingMode !== 'FAST') {
    onProgress({ stage: 'Running Stage 1: AI Neural Segmentation...', progress: 30 });
    const rawBlob = await runRMBGModel(imageInput, onProgress);
    if (rawBlob) {
      const segImg = await loadImageFromBlob(rawBlob);
      const segCanvas = createCanvas(width, height);
      const segCtx = segCanvas.getContext('2d');
      segCtx.drawImage(segImg, 0, 0, width, height);
      neuralSegmentData = segCtx.getImageData(0, 0, width, height);
    }
  }

  onProgress({ stage: 'Stage 2: Continuous Grayscale Alpha Matting...', progress: 65 });

  // 1. Extract Continuous Grayscale Alpha Map
  let alphaMap = extractContinuousAlphaMask(sourceImageData, neuralSegmentData);

  // 2. Hair Strand Preservation Pass
  alphaMap = preserveHairDetails(sourceImageData, alphaMap, { hairDetail });

  // 3. Trimap Edge Refinement Matting
  alphaMap = refineBoundaryAlphaMatting(sourceImageData, alphaMap, { feather, smoothing: edgeSmoothing });

  onProgress({ stage: 'Stage 3: Purging Background Color Spill...', progress: 85 });

  // 4. Alpha-Aware Color Decontamination
  const finalImageData = decontaminateSpill(sourceImageData, alphaMap, { decontaminate });

  // 5. Evaluate Empirical Edge Quality Index
  const qualityMetrics = evaluateEdgeQuality(sourceImageData, alphaMap);

  const finalCanvas = createCanvas(width, height);
  const finalCtx = finalCanvas.getContext('2d');
  finalCtx.putImageData(finalImageData, 0, 0);

  const blob = await canvasToBlob(finalCanvas, 'image/png');

  onProgress({ stage: 'Finalizing high-precision cutout...', progress: 100 });

  return {
    blob,
    url: URL.createObjectURL(blob),
    width,
    height,
    canvas: finalCanvas,
    alphaMap,
    sourceImageData,
    qualityMetrics
  };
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
