import { processAISegmentationPipeline } from './segmentation/segmentationPipeline';

/**
 * AI Module Entry Point.
 */
export async function removeBackgroundAI(imageInput, options = {}, onProgress = () => {}) {
  return await processAISegmentationPipeline(imageInput, options, onProgress);
}

export { evaluateEdgeQuality } from './refinement/qualityEvaluator';
export { decontaminateSpill } from './refinement/decontamination';
