import React, { useState } from 'react';
import { BeforeAfterSlider } from './BeforeAfterSlider';
import { ZoomControls } from './ZoomControls';

export function ImageCanvas({
  currentImage,
  processedResult,
  removerOptions,
  isEdgeInspectionActive = false
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);

  if (!currentImage) return null;

  const originalUrl = currentImage.previewUrl;
  const processedUrl = processedResult?.url || null;

  return (
    <div className={`relative flex flex-col h-full w-full bg-slate-950 rounded-3xl overflow-hidden border border-border ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      
      {/* Viewport Canvas */}
      <div className="relative flex-1 w-full h-full min-h-[400px]">
        <BeforeAfterSlider
          originalUrl={originalUrl}
          processedUrl={processedUrl}
          backgroundMode={removerOptions?.backgroundMode || 'transparent'}
          customColor={removerOptions?.customColor}
          customGradient={removerOptions?.customGradient}
          bgImageUrl={removerOptions?.bgImageUrl}
          isEdgeInspectionActive={isEdgeInspectionActive}
          zoom={zoom}
          panX={pan.x}
          panY={pan.y}
        />
      </div>

      {/* Floating Viewport Controls */}
      <div className="absolute bottom-4 right-4 z-30">
        <ZoomControls
          zoom={zoom}
          setZoom={setZoom}
          onResetPan={() => setPan({ x: 0, y: 0 })}
          onToggleFullscreen={() => setIsFullscreen(!isFullscreen)}
        />
      </div>

    </div>
  );
}
