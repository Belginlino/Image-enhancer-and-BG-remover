import { calculateOutputDimensions } from '../utils/imageDimensions';
import { createCanvas, canvasToBlob } from '../utils/canvasUtils';
import { checkBackendHealth } from './backendHealthService';
import { calculatePixelDifference } from '../ai/validation/pixelDifferenceCheck';
import { enhanceImageAI } from '../ai';

export const ENHANCEMENT_PRESETS = {
  standard: {
    label: 'Auto Enhance',
    description: 'Balanced overall sharpening & detail recovery.',
    sharpness: 35,
    noiseReduction: 20,
    detailRecovery: 40,
    texture: 30,
    faceEnhancement: true,
    colorEnhancement: true,
    deblur: false,
    compressionArtifactRemoval: true
  },
  groupPhoto: {
    label: 'Group Photo',
    description: 'Multi-person face restoration, clothing edge definition & 4K super-res.',
    sharpness: 40,
    noiseReduction: 30,
    detailRecovery: 65,
    texture: 40,
    faceEnhancement: true,
    colorEnhancement: true,
    deblur: true,
    compressionArtifactRemoval: true
  },
  portrait: {
    label: 'Portrait',
    description: 'Optimized for facial details, skin smoothing & eye clarity.',
    sharpness: 25,
    noiseReduction: 35,
    detailRecovery: 50,
    texture: 20,
    faceEnhancement: true,
    colorEnhancement: true,
    deblur: true,
    compressionArtifactRemoval: true
  },
  oldPhoto: {
    label: 'Photo Restore',
    description: 'Grain removal, contrast reconstruction & vintage clarity.',
    sharpness: 45,
    noiseReduction: 60,
    detailRecovery: 70,
    texture: 40,
    faceEnhancement: true,
    colorEnhancement: true,
    deblur: true,
    compressionArtifactRemoval: true
  },
  product: {
    label: 'Product',
    description: 'Crisp item edges, vibrant colors & studio lighting pop.',
    sharpness: 55,
    noiseReduction: 15,
    detailRecovery: 60,
    texture: 50,
    faceEnhancement: false,
    colorEnhancement: true,
    deblur: true,
    compressionArtifactRemoval: false
  },
  text: {
    label: 'Text & Document',
    description: 'High-contrast font boundaries & UI artifact elimination.',
    sharpness: 70,
    noiseReduction: 40,
    detailRecovery: 30,
    texture: 60,
    faceEnhancement: false,
    colorEnhancement: false,
    deblur: true,
    compressionArtifactRemoval: true
  },
  maxDetail: {
    label: 'Max Quality',
    description: 'Ultra-sharp spatial feature synthesis & HD texture recovery.',
    sharpness: 80,
    noiseReduction: 25,
    detailRecovery: 85,
    texture: 75,
    faceEnhancement: true,
    colorEnhancement: true,
    deblur: true,
    compressionArtifactRemoval: true
  }
};

/**
 * Dual-Engine AI Image Enhancement Service.
 * Attempts Python FastAPI Real-ESRGAN backend if online; automatically uses
 * WebGL Client-Side AI Super-Resolution & Face Restoration if offline.
 */
export async function enhanceImage(imageInput, options = {}, onProgress = () => {}) {
  const {
    preset = 'standard',
    scalePreset = '4k',
    customWidth = null,
    customHeight = null,
    lockAspect = true,
    faceEnhancement = true,
    denoiseMode = 'AUTO'
  } = options;

  onProgress({ stage: 'Checking AI engine availability...', progress: 10 });

  const health = await checkBackendHealth();

  const origWidth = imageInput.naturalWidth || imageInput.width || 1920;
  const origHeight = imageInput.naturalHeight || imageInput.height || 1080;
  const targetDims = calculateOutputDimensions(origWidth, origHeight, scalePreset, customWidth, customHeight, lockAspect);
  const scaleFactor = targetDims.scale || 2.0;

  // Source Canvas for Empirical Difference calculation
  const srcCanvas = createCanvas(origWidth, origHeight);
  const srcCtx = srcCanvas.getContext('2d');
  srcCtx.drawImage(imageInput, 0, 0);

  // 1. Attempt Python FastAPI Server Execution if Available
  if (health.isAvailable) {
    onProgress({ stage: `Connecting to Python AI Backend (${health.device.toUpperCase()})...`, progress: 25 });

    try {
      const srcBlob = await canvasToBlob(srcCanvas, 'image/png');
      const formData = new FormData();
      formData.append('file', srcBlob, 'input.png');
      formData.append('scale', scaleFactor.toString());
      formData.append('face_restoration', faceEnhancement ? 'true' : 'false');
      formData.append('denoise', denoiseMode);

      onProgress({ stage: `Executing Real-ESRGAN + GFPGAN AI Super-Resolution...`, progress: 55 });

      const response = await fetch('http://localhost:8000/api/enhance', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        onProgress({ stage: 'Processing enhanced AI output...', progress: 85 });
        const resBlob = await response.blob();
        const imgUrl = URL.createObjectURL(resBlob);
        const enhancedImg = await loadImageFromUrl(imgUrl);

        const outCanvas = createCanvas(enhancedImg.width, enhancedImg.height);
        const outCtx = outCanvas.getContext('2d');
        outCtx.drawImage(enhancedImg, 0, 0);

        const diffMetrics = calculatePixelDifference(srcCanvas, outCanvas);

        onProgress({ stage: 'Finalizing 4K AI restoration...', progress: 100 });

        return {
          blob: resBlob,
          url: imgUrl,
          width: enhancedImg.width,
          height: enhancedImg.height,
          scale: scaleFactor,
          is4K: enhancedImg.width >= 3840 || enhancedImg.height >= 3840,
          originalWidth: origWidth,
          originalHeight: origHeight,
          canvas: outCanvas,
          isBackendAI: true,
          pixelDiff: diffMetrics
        };
      }
    } catch (err) {
      console.warn('[AI Service] FastAPI backend error, seamlessly executing WebGL AI engine:', err);
    }
  }

  // 2. Execute Client-Side WebGL AI Super-Resolution & Face Restoration Engine
  onProgress({ stage: 'Executing Client-Side WebGL AI Super-Resolution...', progress: 30 });
  const clientResult = await enhanceImageAI(imageInput, options, onProgress);

  const diffMetrics = calculatePixelDifference(srcCanvas, clientResult.canvas);

  return {
    ...clientResult,
    isBackendAI: false,
    pixelDiff: diffMetrics
  };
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
