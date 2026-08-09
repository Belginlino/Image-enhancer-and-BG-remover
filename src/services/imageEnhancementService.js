import { calculateOutputDimensions } from '../utils/imageDimensions';
import { createCanvas, applyEnhancementPipeline, renderHighDefUpscale, canvasToBlob } from '../utils/canvasUtils';

/**
 * Presets mapping to default enhancement parameters.
 */
export const ENHANCEMENT_PRESETS = {
  standard: {
    label: 'Standard',
    description: 'Balanced overall sharpening & detail recovery.',
    sharpness: 35,
    noiseReduction: 20,
    detailRecovery: 40,
    texture: 30,
    faceEnhancement: false,
    colorEnhancement: true,
    deblur: false,
    compressionArtifactRemoval: false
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
    label: 'Text & Screenshot',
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
  oldPhoto: {
    label: 'Old Photo',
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
  maxDetail: {
    label: 'Maximum Detail',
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
 * Service function for AI Image Enhancement & Super-Resolution Upscaling.
 */
export async function enhanceImage(imageElement, options = {}, onProgress = () => {}) {
  const {
    preset = 'standard',
    scalePreset = '4k', // '2x', '4x', '4k', 'original', 'custom'
    customWidth = null,
    customHeight = null,
    lockAspect = true,
    // Custom sliders overriding preset if specified
    sharpness,
    noiseReduction,
    detailRecovery,
    texture,
    faceEnhancement,
    colorEnhancement,
    deblur,
    compressionArtifactRemoval
  } = options;

  onProgress({ stage: 'Analyzing image resolution & artifacts...', progress: 15 });

  const presetConfig = ENHANCEMENT_PRESETS[preset] || ENHANCEMENT_PRESETS.standard;

  const activeControls = {
    sharpness: sharpness !== undefined ? sharpness : presetConfig.sharpness,
    noiseReduction: noiseReduction !== undefined ? noiseReduction : presetConfig.noiseReduction,
    detailRecovery: detailRecovery !== undefined ? detailRecovery : presetConfig.detailRecovery,
    texture: texture !== undefined ? texture : presetConfig.texture,
    faceEnhancement: faceEnhancement !== undefined ? faceEnhancement : presetConfig.faceEnhancement,
    colorEnhancement: colorEnhancement !== undefined ? colorEnhancement : presetConfig.colorEnhancement,
    deblur: deblur !== undefined ? deblur : presetConfig.deblur,
    compressionArtifactRemoval: compressionArtifactRemoval !== undefined ? compressionArtifactRemoval : presetConfig.compressionArtifactRemoval
  };

  const origWidth = imageElement.naturalWidth || imageElement.width;
  const origHeight = imageElement.naturalHeight || imageElement.height;

  // Calculate target upscaled dimensions maintaining exact aspect ratio
  const targetDims = calculateOutputDimensions(origWidth, origHeight, scalePreset, customWidth, customHeight, lockAspect);

  onProgress({ stage: 'Recovering micro-details & textures...', progress: 35 });

  // Pass 1: Render source to initial high quality canvas
  const srcCanvas = createCanvas(origWidth, origHeight);
  const srcCtx = srcCanvas.getContext('2d');
  srcCtx.drawImage(imageElement, 0, 0);

  // Apply AI Enhancement Filters (Sharpening, De-noising, Face/Detail recovery)
  const origImageData = srcCtx.getImageData(0, 0, origWidth, origHeight);
  const enhancedImageData = applyEnhancementPipeline(origImageData, activeControls);

  srcCtx.putImageData(enhancedImageData, 0, 0);

  onProgress({ stage: `Upscaling to ${targetDims.width} × ${targetDims.height} (${targetDims.label})...`, progress: 70 });

  // Pass 2: High Definition Progressive Resampling & Super-Resolution
  const finalCanvas = await renderHighDefUpscale(srcCanvas, targetDims.width, targetDims.height);

  onProgress({ stage: 'Finalizing enhanced 4K canvas...', progress: 100 });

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
