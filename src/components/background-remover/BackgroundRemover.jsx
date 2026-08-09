import React, { useState } from 'react';
import { ArrowLeft, Scissors, Sparkles, RefreshCw } from 'lucide-react';
import { ImageCanvas } from '../editor/ImageCanvas';
import { ImageInfo } from '../editor/ImageInfo';
import { BackgroundControls } from './BackgroundControls';
import { EdgeInspectionMode } from './EdgeInspectionMode';
import { ExportPanel } from '../export/ExportPanel';
import { LoadingState } from '../common/LoadingState';

export function BackgroundRemover({
  currentImage,
  processedResult,
  setProcessedResult,
  isProcessing,
  progressState,
  options,
  onOptionsChange,
  onRunRemover,
  onExport,
  onReset
}) {
  const [isEdgeInspectionActive, setIsEdgeInspectionActive] = useState(false);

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
              <Scissors className="w-5 h-5 text-indigo-500" />
              <h2 className="font-extrabold text-xl text-text">AI Background Remover</h2>
            </div>
            <p className="text-xs text-text-muted">
              Two-stage AI alpha matting with hair strand preservation and manual refinement.
            </p>
          </div>
        </div>

        <button
          onClick={() => onRunRemover()}
          disabled={isProcessing}
          className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all self-start sm:self-auto"
        >
          <RefreshCw className={`w-4 h-4 ${isProcessing ? 'animate-spin' : ''}`} />
          <span>{processedResult ? 'Re-Process Background' : 'Remove Background'}</span>
        </button>
      </div>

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
                removerOptions={options}
                isEdgeInspectionActive={isEdgeInspectionActive}
              />
            )}
          </div>

          {/* Edge Quality Metric & Edge Inspection Toggle */}
          {processedResult && (
            <EdgeInspectionMode
              isEdgeInspectionActive={isEdgeInspectionActive}
              onToggleInspection={() => setIsEdgeInspectionActive(!isEdgeInspectionActive)}
              qualityMetrics={processedResult.qualityMetrics}
            />
          )}

          <ImageInfo
            currentImage={currentImage}
            processedResult={processedResult}
            activeTool="remover"
          />
        </div>

        {/* Right Column: Controls & Download Center (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Edge, Manual Brush & Background Preview Controls */}
          <BackgroundControls
            options={options}
            onChange={onOptionsChange}
            onApply={() => onRunRemover()}
            activeResult={processedResult}
            onUpdateResult={(newRes) => setProcessedResult && setProcessedResult(newRes)}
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
