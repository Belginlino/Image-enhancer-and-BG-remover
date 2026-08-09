import React, { useRef } from 'react';
import { Palette, Image as ImageIcon, Check } from 'lucide-react';

export function BackgroundPreview({ options, onChange }) {
  const bgFileInputRef = useRef(null);

  const gradientPresets = [
    'linear-gradient(135deg, #6366f1 0%, #a855f7 100%)',
    'linear-gradient(135deg, #3b82f6 0%, #2dd4bf 100%)',
    'linear-gradient(135deg, #f43f5e 0%, #fb923c 100%)',
    'linear-gradient(135deg, #0f172a 0%, #334155 100%)'
  ];

  const handleBgImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onChange({ backgroundMode: 'image', bgImageUrl: url });
    }
  };

  return (
    <div className="space-y-4 bg-surface border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <Palette className="w-4 h-4 text-indigo-500" />
          <span>Canvas Background Preview</span>
        </h4>
      </div>

      {/* Mode Selector */}
      <div className="grid grid-cols-3 gap-2">
        
        {/* Transparent Checkerboard */}
        <button
          type="button"
          onClick={() => onChange({ backgroundMode: 'transparent' })}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
            options.backgroundMode === 'transparent'
              ? 'border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
              : 'border-border/60 bg-surface-hover text-text-muted hover:text-text'
          }`}
        >
          <div className="w-6 h-6 rounded-md border border-slate-400/30 bg-[radial-gradient(#cbd5e1_1px,transparent_1px),radial-gradient(#cbd5e1_1px,#f8fafc_1px)] [background-size:8px_8px] [background-position:0_0,4px_4px]" />
          <span>Transparent</span>
        </button>

        {/* Solid White */}
        <button
          type="button"
          onClick={() => onChange({ backgroundMode: 'white' })}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
            options.backgroundMode === 'white'
              ? 'border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
              : 'border-border/60 bg-surface-hover text-text-muted hover:text-text'
          }`}
        >
          <div className="w-6 h-6 rounded-md bg-white border border-slate-300 shadow-sm" />
          <span>White</span>
        </button>

        {/* Solid Black */}
        <button
          type="button"
          onClick={() => onChange({ backgroundMode: 'black' })}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-semibold ${
            options.backgroundMode === 'black'
              ? 'border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
              : 'border-border/60 bg-surface-hover text-text-muted hover:text-text'
          }`}
        >
          <div className="w-6 h-6 rounded-md bg-slate-900 border border-slate-700 shadow-sm" />
          <span>Black</span>
        </button>

      </div>

      {/* Advanced Custom Color / Gradient / Image Mode */}
      <div className="space-y-3 pt-2">
        
        {/* Custom Color Picker */}
        <div className="flex items-center justify-between p-2.5 rounded-xl bg-surface-hover/60 border border-border/60">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={options.customColor || '#ffffff'}
              onChange={(e) => onChange({ backgroundMode: 'color', customColor: e.target.value })}
              className="w-7 h-7 rounded-lg cursor-pointer border-0 p-0"
            />
            <span className="text-xs font-semibold text-text">Custom Color</span>
          </div>
          <span className="text-xs font-mono text-text-muted">{options.customColor}</span>
        </div>

        {/* Gradient Presets */}
        <div className="space-y-1.5">
          <span className="text-xs font-semibold text-text block">Gradient Presets</span>
          <div className="flex items-center gap-2">
            {gradientPresets.map((grad, i) => (
              <button
                key={i}
                type="button"
                onClick={() => onChange({ backgroundMode: 'gradient', customGradient: grad })}
                className={`w-8 h-8 rounded-lg transition-transform ${
                  options.backgroundMode === 'gradient' && options.customGradient === grad
                    ? 'ring-2 ring-indigo-600 scale-110'
                    : 'hover:scale-105'
                }`}
                style={{ background: grad }}
              />
            ))}
          </div>
        </div>

        {/* Custom Background Image */}
        <div>
          <input
            type="file"
            ref={bgFileInputRef}
            onChange={handleBgImageUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={() => bgFileInputRef.current?.click()}
            className="w-full py-2 px-3 rounded-xl border border-dashed border-border hover:border-indigo-500/50 bg-surface-hover/40 text-xs font-medium text-text-muted hover:text-text flex items-center justify-center gap-2 transition-colors"
          >
            <ImageIcon className="w-4 h-4 text-indigo-500" />
            <span>Upload Custom Backdrop</span>
          </button>
        </div>

      </div>

      <p className="text-[11px] text-text-muted italic">
        Note: When exporting transparent PNG/SVG, preview backgrounds are excluded automatically.
      </p>

    </div>
  );
}
