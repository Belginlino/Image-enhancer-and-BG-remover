import React, { useState } from 'react';
import { Paintbrush, PlusCircle, MinusCircle, Sliders, RotateCcw, Check } from 'lucide-react';
import { createCanvas, canvasToBlob } from '../../utils/canvasUtils';

export function ManualRefineBrush({ activeResult, onUpdateResult }) {
  const [brushMode, setBrushMode] = useState('keep'); // 'keep' (+ foreground) | 'erase' (- background)
  const [brushSize, setBrushSize] = useState(25); // 5 - 100
  const [brushSoftness, setBrushSoftness] = useState(30); // 0 - 100
  const [brushOpacity, setBrushOpacity] = useState(100); // 10 - 100
  const [isBrushing, setIsBrushing] = useState(false);

  if (!activeResult || !activeResult.canvas) return null;

  const handleApplyBrushStroke = async (e) => {
    if (!isBrushing) return;
    const canvas = activeResult.canvas;
    const ctx = canvas.getContext('2d');
    const rect = canvas.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * canvas.width);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * canvas.height);

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const radius = Math.round(brushSize / 2);
    const targetAlpha = brushMode === 'keep' ? 255 : 0;
    const opacityFactor = brushOpacity / 100;

    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const px = x + dx;
        const py = y + dy;
        if (px >= 0 && px < canvas.width && py >= 0 && py < canvas.height) {
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist <= radius) {
            const idx = (py * canvas.width + px) * 4;
            const currentAlpha = data[idx + 3];

            // Soft edge brush falloff factor
            const falloff = 1 - (dist / radius) * (brushSoftness / 100);
            const appliedAlpha = currentAlpha * (1 - opacityFactor * falloff) + targetAlpha * (opacityFactor * falloff);

            data[idx + 3] = Math.round(Math.max(0, Math.min(255, appliedAlpha)));
          }
        }
      }
    }

    ctx.putImageData(imageData, 0, 0);

    const newBlob = await canvasToBlob(canvas, 'image/png');
    onUpdateResult({
      ...activeResult,
      blob: newBlob,
      url: URL.createObjectURL(newBlob),
      canvas
    });
  };

  return (
    <div className="space-y-4 bg-surface border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <Paintbrush className="w-4 h-4 text-indigo-500" />
          <span>Manual Refine Brush</span>
        </h4>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          Interactive
        </span>
      </div>

      {/* Mode Selector Buttons */}
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => setBrushMode('keep')}
          className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            brushMode === 'keep'
              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
              : 'bg-surface-hover text-text-muted hover:text-text border-border/60'
          }`}
        >
          <PlusCircle className="w-4 h-4" />
          <span>+ Keep (Restore)</span>
        </button>

        <button
          type="button"
          onClick={() => setBrushMode('erase')}
          className={`py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all ${
            brushMode === 'erase'
              ? 'bg-rose-600 text-white border-rose-600 shadow-md shadow-rose-500/20'
              : 'bg-surface-hover text-text-muted hover:text-text border-border/60'
          }`}
        >
          <MinusCircle className="w-4 h-4" />
          <span>- Remove (Erase)</span>
        </button>
      </div>

      {/* Brush Settings Sliders */}
      <div className="space-y-3 pt-2">
        
        {/* Size Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-text">
            <span>Brush Size</span>
            <span className="text-indigo-500 font-bold">{brushSize}px</span>
          </div>
          <input
            type="range"
            min="5"
            max="100"
            value={brushSize}
            onChange={(e) => setBrushSize(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Softness Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-text">
            <span>Brush Softness</span>
            <span className="text-indigo-500 font-bold">{brushSoftness}%</span>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={brushSoftness}
            onChange={(e) => setBrushSoftness(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

        {/* Opacity Slider */}
        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold text-text">
            <span>Brush Opacity</span>
            <span className="text-indigo-500 font-bold">{brushOpacity}%</span>
          </div>
          <input
            type="range"
            min="10"
            max="100"
            value={brushOpacity}
            onChange={(e) => setBrushOpacity(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
        </div>

      </div>

      <p className="text-[11px] text-text-muted italic">
        Click and drag directly over the image in the canvas to paint and manually refine missing ears, hair, or leftover background spots.
      </p>

    </div>
  );
}
