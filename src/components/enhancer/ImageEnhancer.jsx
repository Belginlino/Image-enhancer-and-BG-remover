import React, { useState } from 'react';
import { ArrowLeft, Sparkles, RefreshCw } from 'lucide-react';
import { ImageCanvas } from '../editor/ImageCanvas';
import { ImageInfo } from '../editor/ImageInfo';
import { EnhancementControls } from './EnhancementControls';
import { BackendStatusBadge } from './BackendStatusBadge';
import { ExportPanel } from '../export/ExportPanel';
import { LoadingState } from '../common/LoadingState';

export function ImageEnhancer({
  currentImage,
  processedResult,
  isProcessing,
  progressState,
  options,
  onOptionsChange,
  onRunEnhancer,
  onExport,
  onReset
}) {
  const [serverHealth, setServerHealth] = useState({ isAvailable: true });

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border/60 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onReset}
            className="p-2 rounded-xl bg-surface border border-border text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
            title="Back to Homepage"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-blue-500" />
              <h2 className="font-extrabold text-xl text-text">AI Image Enhancer & 4K Upscaler</h2>
            </div>
            <p className="text-xs text-text-muted">
              Real-ESRGAN sub-pixel super-resolution & GFPGAN multi-face photo restoration.
            </p>
          </div>
        </div>

        <button
          onClick={() => onRunEnhancer()}
          disabled={isProcessing}
          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
          <span>{processedResult ? 'Re-Enhance Image' : 'Enhance & Upscale'}</span>
        </button>
      </div>

      {/* Live AI Engine Status Badge */}
      <BackendStatusBadge onServerStatusChange={setServerHealth} />

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Canvas Viewport (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="h-[450px] sm:h-[550px] w-full shadow-2xl">
            {isProcessing ? (
              <div className="h-full flex items-center justify-center bg-slate-950 rounded-3xl border border-border">
                <LoadingState stage={progressState.stage} progress={progressState.progress} />
              </div>
            ) : (
              <ImageCanvas
                currentImage={currentImage}
                processedResult={processedResult}
              />
            )}
          </div>

          <ImageInfo
            currentImage={currentImage}
            processedResult={processedResult}
            activeTool="enhancer"
          />
        </div>

        {/* Right Column: Controls & Download Center (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Enhancement Presets & Advanced Sliders */}
          <EnhancementControls
            options={options}
            onChange={onOptionsChange}
            onApply={() => onRunEnhancer()}
          />

          {/* Download Center Panel */}
          <ExportPanel
            currentImage={currentImage}
            processedResult={processedResult}
            onExport={onExport}
          />

        </div>

      </div>

    </div>
  );
}
