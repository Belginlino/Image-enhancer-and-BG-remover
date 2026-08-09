import { processAISegmentationPipeline } from './segmentation/segmentationPipeline';
import { processAIEnhancementPipeline } from './enhancement/enhancementPipeline';

/**
 * AI Module Entry Point.
 */
export async function removeBackgroundAI(imageInput, options = {}, onProgress = () => {}) {
  return await processAISegmentationPipeline(imageInput, options, onProgress);
}

export async function enhanceImageAI(imageInput, options = {}, onProgress = () => {}) {
  return await processAIEnhancementPipeline(imageInput, options, onProgress);
}

export { evaluateEdgeQuality } from './refinement/qualityEvaluator';
export { decontaminateSpill } from './refinement/decontamination';
