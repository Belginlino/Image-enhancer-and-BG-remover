import { useState, useCallback } from 'react';
import { processInputFile } from '../services/fileService';
import { removeBackground } from '../services/backgroundRemovalService';
import { enhanceImage } from '../services/imageEnhancementService';
import { exportProcessedImage } from '../services/imageExportService';
import { useLocalStorage } from './useLocalStorage';

export function useImageProcessor() {
  const [activeTool, setActiveTool] = useState(null); // 'remover' | 'enhancer' | null (landing)
  const [currentImage, setCurrentImage] = useState(null); // Metadata + Image object
  const [processedResult, setProcessedResult] = useState(null); // Processed Blob, Canvas, Metadata
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressState, setProgressState] = useState({ stage: '', progress: 0 });
  const [errorMessage, setErrorMessage] = useState(null);

  // Background Remover Options
  const [removerOptions, setRemoverOptions] = useState({
    edgeRefinement: 'High Precision',
    hairDetail: 'Standard',
    edgeSmoothing: 15,
    feather: 5,
    decontaminate: true,
    backgroundMode: 'transparent', // 'transparent', 'white', 'black', 'color', 'gradient', 'image'
    customColor: '#ffffff',
    customGradient: 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
    bgImageUrl: null
  });

  // Enhancer Options
  const [enhancerOptions, setEnhancerOptions] = useState({
    preset: 'standard',
    scalePreset: '4k', // '2x', '4x', '4k', 'original', 'custom'
    customWidth: '',
    customHeight: '',
    lockAspect: true,
    sharpness: 35,
    noiseReduction: 20,
    detailRecovery: 40,
    texture: 30,
    faceEnhancement: false,
    colorEnhancement: true,
    deblur: false,
    compressionArtifactRemoval: false
  });

  // Recent Projects History stored in localStorage (meta only, zero giant blob leaks)
  const [recentProjects, setRecentProjects] = useLocalStorage('pixelforge_projects', []);

  // Batch queue
  const [batchQueue, setBatchQueue] = useState([]);
  const [batchProcessing, setBatchProcessing] = useState(false);

  // Load new file
  const handleFileUpload = useCallback(async (file, toolToOpen = null) => {
    try {
      setErrorMessage(null);
      setIsProcessing(true);
      setProgressState({ stage: 'Reading image data...', progress: 10 });

      const parsed = await processInputFile(file);

      setCurrentImage(parsed);
      setProcessedResult(null);

      if (toolToOpen) {
        setActiveTool(toolToOpen);
      } else if (!activeTool) {
        setActiveTool('remover');
      }

      setIsProcessing(false);
      return parsed;
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Failed to upload image.');
      throw err;
    }
  }, [activeTool]);

  // Execute Background Removal
  const runBackgroundRemover = useCallback(async (customOpts = {}) => {
    if (!currentImage) return;

    const activeOpts = { ...removerOptions, ...customOpts };
    setRemoverOptions(activeOpts);

    try {
      setIsProcessing(true);
      setErrorMessage(null);

      const result = await removeBackground(
        currentImage.imageElement || currentImage.previewUrl,
        activeOpts,
        (progressInfo) => setProgressState(progressInfo)
      );

      setProcessedResult(result);

      // Save to recent projects history
      addHistoryItem({
        name: currentImage.name,
        tool: 'Background Remover',
        date: new Date().toISOString(),
        origWidth: currentImage.width,
        origHeight: currentImage.height,
        outWidth: result.width,
        outHeight: result.height
      });

      setIsProcessing(false);
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Background removal failed.');
    }
  }, [currentImage, removerOptions]);

  // Execute Image Enhancement
  const runImageEnhancer = useCallback(async (customOpts = {}) => {
    if (!currentImage) return;

    const activeOpts = { ...enhancerOptions, ...customOpts };
    setEnhancerOptions(activeOpts);

    try {
      setIsProcessing(true);
      setErrorMessage(null);

      const result = await enhanceImage(
        currentImage.imageElement,
        activeOpts,
        (progressInfo) => setProgressState(progressInfo)
      );

      setProcessedResult(result);

      // Save to recent projects history
      addHistoryItem({
        name: currentImage.name,
        tool: 'AI Image Enhancer',
        date: new Date().toISOString(),
        origWidth: currentImage.width,
        origHeight: currentImage.height,
        outWidth: result.width,
        outHeight: result.height,
        is4K: result.is4K
      });

      setIsProcessing(false);
    } catch (err) {
      setIsProcessing(false);
      setErrorMessage(err.message || 'Image enhancement failed.');
    }
  }, [currentImage, enhancerOptions]);

  // Export & Download
  const handleExport = useCallback(async (exportOpts) => {
    if (!processedResult && !currentImage) return;

    const source = processedResult?.canvas || currentImage.imageElement;

    try {
      await exportProcessedImage(source, {
        fileName: currentImage?.name || 'pixelforge_export',
        ...exportOpts
      });
    } catch (err) {
      setErrorMessage(`Export failed: ${err.message}`);
    }
  }, [processedResult, currentImage]);

  // Add metadata item to history
  const addHistoryItem = (item) => {
    setRecentProjects((prev) => [
      { id: Date.now().toString(), ...item },
      ...prev.slice(0, 14) // Keep up to 15 recent projects
    ]);
  };

  const clearHistory = () => {
    setRecentProjects([]);
  };

  const resetEditor = () => {
    setCurrentImage(null);
    setProcessedResult(null);
    setErrorMessage(null);
    setIsProcessing(false);
  };

  return {
    activeTool,
    setActiveTool,
    currentImage,
    processedResult,
    setProcessedResult,
    isProcessing,
    progressState,
    errorMessage,
    setErrorMessage,
    removerOptions,
    setRemoverOptions,
    enhancerOptions,
    setEnhancerOptions,
    recentProjects,
    clearHistory,
    handleFileUpload,
    runBackgroundRemover,
    runImageEnhancer,
    handleExport,
    resetEditor,
    batchQueue,
    setBatchQueue,
    batchProcessing,
    setBatchProcessing
  };
}
