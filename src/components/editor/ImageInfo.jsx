import React from 'react';
import { FileText, Sparkles, CheckCircle2, UserCheck, Cpu } from 'lucide-react';
import { formatBytes, getResolutionCategory } from '../../utils/imageDimensions';

export function ImageInfo({ currentImage, processedResult, activeTool }) {
  if (!currentImage) return null;

  const origCat = getResolutionCategory(currentImage.width, currentImage.height);
  const outWidth = processedResult?.width || currentImage.width;
  const outHeight = processedResult?.height || currentImage.height;
  const outCat = getResolutionCategory(outWidth, outHeight);

  const isUpscaled = outWidth > currentImage.width || outHeight > currentImage.height;
  const scaleFactor = (outWidth / currentImage.width).toFixed(1);

  return (
    <div className="bg-surface border border-border rounded-2xl p-4 space-y-4 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <FileText className="w-4 h-4 text-indigo-500" />
          <span>Image Information</span>
        </h4>
        
        {processedResult && isUpscaled && (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            {outCat.is4K ? 'AI 4K Target' : `${scaleFactor}× Super-Res`}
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

        {/* Input Format */}
        <div>
          <span className="text-text-muted block text-[11px]">Original Format</span>
          <span className="font-bold text-text uppercase">
            {currentImage.type}
          </span>
        </div>

        {/* Input File Size */}
        <div>
          <span className="text-text-muted block text-[11px]">File Size</span>
          <span className="font-semibold text-text">
            {formatBytes(currentImage.size)}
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
        <div className="mt-3 pt-3 border-t border-border/60 bg-surface-hover/50 rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted font-medium">Enhanced Dimensions:</span>
            <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
              {outWidth} × {outHeight} ({scaleFactor}×)
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted font-medium">Face Restoration:</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
              <UserCheck className="w-3.5 h-3.5" />
              <span>Multi-Face Active</span>
            </span>
          </div>

          <div className="flex items-center justify-between text-xs">
            <span className="text-text-muted font-medium">AI Super-Res Engine:</span>
            <span className="font-bold text-indigo-500 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5" />
              <span>Real-ESRGAN Tile Engine</span>
            </span>
          </div>
        </div>
      )}

    </div>
  );
}
