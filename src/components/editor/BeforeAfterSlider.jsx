import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, Image as ImageIcon } from 'lucide-react';

export function BeforeAfterSlider({
  originalUrl,
  processedUrl,
  backgroundMode = 'transparent',
  customColor = '#ffffff',
  customGradient = 'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
  bgImageUrl = null,
  isEdgeInspectionActive = false,
  zoom = 1,
  panX = 0,
  panY = 0,
  is4K = false
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef(null);

  const handleMove = (clientX) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPos(percentage);
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  const handleTouchMove = (e) => {
    if (!isDragging || !e.touches[0]) return;
    handleMove(e.touches[0].clientX);
  };

  // Generate CSS style for processed canvas background overlay
  const getBgStyle = () => {
    if (backgroundMode === 'transparent') {
      return {
        backgroundImage: 'linear-gradient(45deg, #1e293b 25%, transparent 25%), linear-gradient(-45deg, #1e293b 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1e293b 75%), linear-gradient(-45deg, transparent 75%, #1e293b 75%)',
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        backgroundColor: '#0f172a'
      };
    }
    if (backgroundMode === 'white') return { backgroundColor: '#ffffff' };
    if (backgroundMode === 'black') return { backgroundColor: '#0f172a' };
    if (backgroundMode === 'color') return { backgroundColor: customColor };
    if (backgroundMode === 'gradient') return { background: customGradient };
    if (backgroundMode === 'image' && bgImageUrl) {
      return {
        backgroundImage: `url(${bgImageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center'
      };
    }
    return {};
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={() => setIsDragging(true)}
      onMouseUp={() => setIsDragging(false)}
      onMouseLeave={() => setIsDragging(false)}
      onMouseMove={handleMouseMove}
      onTouchStart={() => setIsDragging(true)}
      onTouchEnd={() => setIsDragging(false)}
      onTouchMove={handleTouchMove}
      className="relative w-full h-full flex items-center justify-center overflow-hidden cursor-ew-resize select-none bg-slate-950 rounded-2xl border border-border"
    >
      <div
        className="relative transition-transform duration-100 ease-out max-w-full max-h-full flex items-center justify-center"
        style={{
          transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`
        }}
      >
        {/* Left Layer: Original Image */}
        <div className="relative overflow-hidden flex items-center justify-center">
          <img
            src={originalUrl}
            alt="Original"
            className="max-h-[65vh] max-w-full object-contain pointer-events-none"
          />
        </div>

        {/* Right Layer: Processed Image (Clipped by sliderPos) */}
        {processedUrl && (
          <div
            className={`absolute top-0 bottom-0 right-0 overflow-hidden flex items-center justify-center ${
              isEdgeInspectionActive ? 'ring-4 ring-amber-400/80 shadow-[0_0_20px_rgba(245,158,11,0.5)]' : ''
            }`}
            style={{
              width: `${100 - sliderPos}%`,
              ...getBgStyle()
            }}
          >
            <div className="relative w-full h-full flex items-center justify-center">
              <img
                src={processedUrl}
                alt="AI Enhanced Output"
                className="max-h-[65vh] max-w-none object-contain pointer-events-none"
                style={{
                  width: containerRef.current ? `${containerRef.current.clientWidth}px` : 'auto'
                }}
              />
            </div>
          </div>
        )}

        {/* Split Handle Vertical Divider */}
        {processedUrl && (
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(0,0,0,0.5)] z-20 pointer-events-none"
            style={{ left: `${sliderPos}%` }}
          >
            <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-indigo-600 shadow-2xl flex items-center justify-center">
              <SlidersHorizontal className="w-4 h-4" />
            </div>
          </div>
        )}
      </div>

      {/* Badges Overlay */}
      <div className="absolute top-4 left-4 bg-slate-900/90 backdrop-blur-md px-3 py-1.5 rounded-lg text-xs font-extrabold text-slate-200 border border-slate-700/50 z-10 pointer-events-none shadow-lg">
        ORIGINAL
      </div>

      {processedUrl && (
        <div className="absolute top-4 right-4 bg-gradient-to-r from-blue-600 to-indigo-600 backdrop-blur-md px-3.5 py-1.5 rounded-lg text-xs font-black text-white border border-indigo-400/50 z-10 pointer-events-none shadow-xl flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{is4K ? 'AI ENHANCED • 4K' : 'AI ENHANCED'}</span>
        </div>
      )}
    </div>
  );
}
