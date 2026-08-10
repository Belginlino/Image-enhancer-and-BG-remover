import React, { useState } from 'react';
import { ArrowLeft, Sparkles, RefreshCw, ZoomIn, Eye, AlertTriangle, Cpu, CheckCircle2 } from 'lucide-react';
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
  const [serverHealth, setServerHealth] = useState({ isAvailable: true, modelLoaded: true });
  const [isDetailInspectionActive, setIsDetailInspectionActive] = useState(false);

  const isModelAvailable = serverHealth.isAvailable && serverHealth.modelLoaded;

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
              <Sparkles className="w-5 h-5 text-indigo-500" />
              <h2 className="font-extrabold text-xl text-text">AI Image Restoration & 4K Super-Resolution</h2>
            </div>
            <p className="text-xs text-text-muted">
              Real-ESRGAN x4plus tile upscaling & GFPGAN v1.4 multi-face restoration engine.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {processedResult && (
            <button
              type="button"
              onClick={() => setIsDetailInspectionActive(!isDetailInspectionActive)}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-extrabold flex items-center gap-1.5 transition-all ${
                isDetailInspectionActive
                  ? 'bg-amber-500/15 border-amber-500/40 text-amber-600 dark:text-amber-400 shadow-sm'
                  : 'bg-surface border-border text-text-muted hover:text-text'
              }`}
              title="Toggle Detail Inspection Mode"
            >
              <Eye className="w-4 h-4" />
              <span>{isDetailInspectionActive ? 'Inspection Mode ON' : 'Detail Inspection'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onRunEnhancer()}
            disabled={isProcessing || !isModelAvailable}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 text-white font-bold text-xs shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
          >
            <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
            <span>{processedResult ? 'Re-Enhance 4K' : 'Enhance & Upscale 4K'}</span>
          </button>
        </div>
      </div>

      {/* Live AI Engine Status Badge */}
      <BackendStatusBadge onServerStatusChange={setServerHealth} />

      {/* Backend Unavailable Error Banner */}
      {!isModelAvailable && (
        <div className="p-4 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="font-extrabold text-sm text-text">AI enhancement is currently unavailable.</h4>
              <p className="text-xs text-text-muted">
                The Python PyTorch Real-ESRGAN backend is offline or model weights are missing on <code className="text-rose-500 font-mono">http://localhost:8000</code>.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onRunEnhancer()}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-colors shrink-0"
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Canvas Viewport (7 Cols) */}
        <div className="lg:col-span-7 flex flex-col space-y-4">
          <div className="h-[480px] sm:h-[580px] w-full shadow-2xl">
            {isProcessing ? (
              <div className="h-full flex items-center justify-center bg-slate-950 rounded-3xl border border-border">
                <LoadingState stage={progressState.stage} progress={progressState.progress} />
              </div>
            ) : (
              <ImageCanvas
                currentImage={currentImage}
                processedResult={processedResult}
                isEdgeInspectionActive={isDetailInspectionActive}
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
            onApply={isModelAvailable ? () => onRunEnhancer() : null}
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
