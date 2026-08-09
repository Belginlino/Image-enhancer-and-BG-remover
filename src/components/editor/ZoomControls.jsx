import React from 'react';
import { ZoomIn, ZoomOut, Maximize2, RotateCcw, Expand } from 'lucide-react';

export function ZoomControls({ zoom, setZoom, onResetPan, onToggleFullscreen }) {
  const zoomPresets = [
    { label: 'Fit', value: 1 },
    { label: '100%', value: 1 },
    { label: '200%', value: 2 },
    { label: '400%', value: 4 }
  ];

  return (
    <div className="flex items-center gap-1.5 p-1.5 rounded-xl bg-surface/90 backdrop-blur-md border border-border shadow-lg">
      
      {/* Zoom Out */}
      <button
        onClick={() => setZoom(Math.max(0.5, zoom - 0.25))}
        className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
        title="Zoom Out"
      >
        <ZoomOut className="w-4 h-4" />
      </button>

      {/* Preset Pills */}
      <div className="flex items-center gap-1 px-1 border-x border-border/60">
        {zoomPresets.map((preset) => (
          <button
            key={preset.label}
            onClick={() => {
              setZoom(preset.value);
              onResetPan();
            }}
            className={`px-2 py-1 rounded-md text-xs font-semibold transition-colors ${
              zoom === preset.value
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-text-muted hover:text-text hover:bg-surface-hover'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {/* Zoom In */}
      <button
        onClick={() => setZoom(Math.min(5, zoom + 0.25))}
        className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
        title="Zoom In"
      >
        <ZoomIn className="w-4 h-4" />
      </button>

      {/* Reset Pan */}
      <button
        onClick={() => {
          setZoom(1);
          onResetPan();
        }}
        className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
        title="Reset Viewport"
      >
        <RotateCcw className="w-4 h-4" />
      </button>

      {/* Fullscreen */}
      {onToggleFullscreen && (
        <button
          onClick={onToggleFullscreen}
          className="p-1.5 rounded-lg text-text-muted hover:text-text hover:bg-surface-hover transition-colors"
          title="Fullscreen Preview"
        >
          <Expand className="w-4 h-4" />
        </button>
      )}

    </div>
  );
}
