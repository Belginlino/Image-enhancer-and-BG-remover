import React from 'react';
import { FileText, Sparkles, UserCheck, Cpu, Clock, CheckCircle2, ShieldCheck } from 'lucide-react';
import { formatBytes, getResolutionCategory } from '../../utils/imageDimensions';

export function ImageInfo({ currentImage, processedResult, activeTool }) {
  if (!currentImage) return null;

  const origCat = getResolutionCategory(currentImage.width, currentImage.height);
  const outWidth = processedResult?.width || currentImage.width;
  const outHeight = processedResult?.height || currentImage.height;
  const outCat = getResolutionCategory(outWidth, outHeight);

  const isUpscaled = outWidth > currentImage.width || outHeight > currentImage.height;
  const scaleFactor = (outWidth / currentImage.width).toFixed(1);
  const meta = processedResult?.metadata || {};

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Image & AI Metadata</span>
        </h4>
        
        {processedResult && (
          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border border-indigo-500/30">
            {outCat.is4K ? 'REAL AI 4K OUTPUT' : `${scaleFactor}× AI UPSCALE`}
          </span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 text-xs">
        {/* Filename */}
        <div className="col-span-2">
          <span className="text-text-muted block text-[11px]">Filename</span>
          <span className="font-semibold text-text truncate block" title={currentImage.name}>
            {currentImage.name}
          </span>
        </div>

        {/* Original Dimensions */}
        <div>
          <span className="text-text-muted block text-[11px]">Original Size</span>
          <span className="font-semibold text-text">
            {currentImage.width} × {currentImage.height}
          </span>
        </div>

        {/* Aspect Ratio */}
        <div>
          <span className="text-text-muted block text-[11px]">Aspect Ratio</span>
          <span className="font-semibold text-text">
            {currentImage.aspectRatio}
          </span>
        </div>
      </div>

      {/* Processed Output Metadata */}
      {processedResult && (
        <div className="mt-3 pt-3 border-t border-border/60 bg-surface-hover/50 rounded-xl p-3 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-text-muted font-medium">Enhanced 4K Size:</span>
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
              {outWidth} × {outHeight} ({scaleFactor}×)
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-text-muted font-medium">AI Super-Res Engine:</span>
            <span className="font-bold text-text flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-indigo-500" />
              <span>{meta.aiModel || 'RealESRGAN_x4plus'}</span>
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-text-muted font-medium">Face Restoration:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span>{meta.faceModel || 'GFPGANv1.4'} ({meta.facesRestored || 0} faces)</span>
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-text-muted font-medium">Hardware Acceleration:</span>
            <span className="font-bold text-amber-500">
              {meta.aiDevice || 'CPU'} Mode
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-text-muted font-medium">Processing Duration:</span>
            <span className="font-semibold text-text flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-text-muted" />
              <span>{meta.elapsedSec ? `${meta.elapsedSec}s` : 'Done'}</span>
            </span>
          </div>

          {meta.pixelDiff !== undefined && (
            <div className="flex items-center justify-between text-[11px] pt-1 border-t border-border/40">
              <span className="text-text-muted">Empirical Detail Delta:</span>
              <span className="font-mono font-bold text-emerald-500 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" />
                <span>{meta.pixelDiff}% Verified Detail</span>
              </span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
