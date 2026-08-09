import React, { useState } from 'react';
import { ChevronDown, Sliders, Sparkles, UserCheck, ShieldCheck, Sun } from 'lucide-react';

export function AdvancedAISettings({ options, onChange }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-surface border border-border rounded-2xl overflow-hidden shadow-sm transition-all">
      
      {/* Accordion Toggle Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between hover:bg-surface-hover/60 transition-colors text-left"
      >
        <div className="flex items-center gap-2 font-bold text-sm text-text">
          <Sliders className="w-4 h-4 text-indigo-500" />
          <span>Advanced AI Settings</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            {isOpen ? 'Expanded' : 'Customize'}
          </span>
          <ChevronDown className={`w-4 h-4 text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>

      {/* Accordion Content */}
      {isOpen && (
        <div className="p-5 border-t border-border/60 space-y-5 bg-surface-hover/20">
          
          {/* 1. Denoise Mode */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text flex justify-between">
              <span>AI Denoising</span>
              <span className="text-indigo-500 font-bold">{options.denoiseMode || 'AUTO'}</span>
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {['OFF', 'LOW', 'MEDIUM', 'HIGH', 'AUTO'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChange({ denoiseMode: m })}
                  className={`py-1.5 text-[11px] font-bold rounded-lg border transition-all ${
                    (options.denoiseMode === m || (!options.denoiseMode && m === 'AUTO'))
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-surface text-text-muted hover:text-text border-border/60'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* 2. Deblur Mode */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-text flex justify-between">
              <span>AI Deblurring</span>
              <span className="text-indigo-500 font-bold">{options.deblurMode || 'AUTO'}</span>
            </label>
            <div className="grid grid-cols-5 gap-1.5">
              {['OFF', 'LOW', 'MEDIUM', 'HIGH', 'AUTO'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => onChange({ deblurMode: m })}
                  className={`py-1.5 text-[11px] font-bold rounded-lg border transition-all ${
                    (options.deblurMode === m || (!options.deblurMode && m === 'AUTO'))
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-surface text-text-muted hover:text-text border-border/60'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* 3. Face Restoration Strength */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold text-text">
              <span className="flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-indigo-500" />
                <span>Face Restoration Strength</span>
              </span>
              <span className="text-indigo-500 font-bold">{options.faceRestorationStrength || 80}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={options.faceRestorationStrength || 80}
              onChange={(e) => onChange({ faceRestorationStrength: parseInt(e.target.value, 10) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* 4. Color Restoration Strength */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold text-text">
              <span className="flex items-center gap-1.5">
                <Sun className="w-3.5 h-3.5 text-amber-500" />
                <span>Color Restoration</span>
              </span>
              <span className="text-indigo-500 font-bold">{options.colorRestorationStrength || 50}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={options.colorRestorationStrength || 50}
              onChange={(e) => onChange({ colorRestorationStrength: parseInt(e.target.value, 10) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

          {/* 5. Final Subtle Sharpening */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center text-xs font-semibold text-text">
              <span>Final Edge Sharpening</span>
              <span className="text-indigo-500 font-bold">{options.sharpness || 35}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={options.sharpness || 35}
              onChange={(e) => onChange({ sharpness: parseInt(e.target.value, 10) })}
              className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
            />
          </div>

        </div>
      )}

    </div>
  );
}
