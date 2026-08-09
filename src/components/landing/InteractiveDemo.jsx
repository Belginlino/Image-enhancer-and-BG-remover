import React, { useState } from 'react';
import { SlidersHorizontal, Sparkles, Check, ZoomIn } from 'lucide-react';

export function InteractiveDemo({ onSelectTool }) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  const handleMove = (clientPosition, rect) => {
    const x = clientPosition - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(percentage);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.clientX, rect);
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !e.touches[0]) return;
    const rect = e.currentTarget.getBoundingClientRect();
    handleMove(e.touches[0].clientX, rect);
  };

  return (
    <div className="max-w-4xl mx-auto bg-surface border border-border rounded-3xl p-4 sm:p-6 shadow-2xl space-y-4">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-2">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-rose-500" />
          <span className="w-3 h-3 rounded-full bg-amber-500" />
          <span className="w-3 h-3 rounded-full bg-emerald-500" />
          <span className="text-xs font-bold text-text-muted ml-2">Interactive AI Preview Demo</span>
        </div>

        <div className="flex items-center gap-3 text-xs font-semibold text-text-muted">
          <span className="px-2.5 py-1 rounded-md bg-surface-hover border border-border">Before: Low-Res 720p</span>
          <span className="text-indigo-500">→</span>
          <span className="px-2.5 py-1 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20 font-bold">After: AI Enhanced 4K</span>
        </div>
      </div>

      {/* Interactive Split Canvas Container */}
      <div
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchStart={() => setIsDragging(true)}
        onTouchEnd={() => setIsDragging(false)}
        onTouchMove={handleTouchMove}
        className="relative w-full h-[340px] sm:h-[450px] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-border bg-slate-950"
      >
        {/* Left Side: Original Image */}
        <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-slate-900">
          <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center space-y-3 opacity-75 blur-[1px]">
            <div className="w-32 h-32 rounded-full bg-indigo-500/20 flex items-center justify-center border border-indigo-500/30">
              <Sparkles className="w-12 h-12 text-indigo-400 opacity-60" />
            </div>
            <p className="text-sm font-semibold text-slate-400">Original Image (Blurry / Pixelated)</p>
            <span className="text-xs text-slate-500 px-3 py-1 bg-slate-800 rounded-full">1280 × 720 • Compressed JPG</span>
          </div>
        </div>

        {/* Right Side: Enhanced AI Output (Clipped by sliderPosition) */}
        <div
          className="absolute top-0 bottom-0 right-0 overflow-hidden bg-gradient-to-tr from-slate-950 via-indigo-950 to-slate-900 border-l border-indigo-500/30"
          style={{ width: `${100 - sliderPosition}%` }}
        >
          <div
            className="absolute top-0 bottom-0 right-0 h-full flex flex-col items-center justify-center p-6 text-center space-y-3"
            style={{ width: '100%', minWidth: '400px' }}
          >
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-indigo-500 via-blue-500 to-indigo-400 flex items-center justify-center shadow-2xl shadow-indigo-500/50 animate-pulse">
              <Sparkles className="w-12 h-12 text-white" />
            </div>
            <p className="text-sm font-extrabold text-white">AI Enhanced & Upscaled (Ultra Sharp)</p>
            <span className="text-xs text-indigo-300 font-bold px-3 py-1 bg-indigo-600/40 rounded-full border border-indigo-400/30">3840 × 2160 • 4K Super-Resolution</span>
          </div>
        </div>

        {/* Split Handle Divider Line */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-xl z-20 pointer-events-none"
          style={{ left: `${sliderPosition}%` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-white text-indigo-600 shadow-2xl flex items-center justify-center font-bold text-xs">
            <SlidersHorizontal className="w-4 h-4" />
          </div>
        </div>

        {/* Labels Overlay */}
        <div className="absolute bottom-4 left-4 bg-slate-900/80 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-slate-300 border border-slate-700/50 z-10 pointer-events-none">
          BEFORE
        </div>
        <div className="absolute bottom-4 right-4 bg-indigo-600/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-bold text-white border border-indigo-400/50 z-10 pointer-events-none">
          AFTER 4K
        </div>
      </div>

      <p className="text-center text-xs text-text-muted">
        Drag slider left or right to compare image quality enhancement.
      </p>
    </div>
  );
}
