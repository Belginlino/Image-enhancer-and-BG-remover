import React from 'react';
import { Sliders, Sparkles, AlertCircle, ShieldCheck, Cpu } from 'lucide-react';

export function EdgeControls({ options, onChange, onApply }) {
  return (
    <div className="space-y-5 bg-surface border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <Sliders className="w-4 h-4 text-indigo-500" />
          <span>Edge Refinement & Matting</span>
        </h4>
        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          AI Ultra Precision
        </span>
      </div>

      {/* 1. Processing Mode Selector */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-text flex items-center justify-between">
          <span>AI Processing Mode</span>
          <span className="text-[10px] text-text-muted">Recommended: BALANCED / ULTRA</span>
        </label>
        <div className="grid grid-cols-3 gap-2">
          {[
            { id: 'FAST', label: 'FAST', desc: 'Quick preview' },
            { id: 'BALANCED', label: 'BALANCED', desc: 'Default quality' },
            { id: 'ULTRA QUALITY', label: 'ULTRA 4K', desc: 'Highest precision' }
          ].map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => onChange({ processingMode: mode.id })}
              className={`py-2 px-2 rounded-xl text-xs font-extrabold transition-all text-center ${
                options.processingMode === mode.id || (!options.processingMode && mode.id === 'BALANCED')
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 scale-[1.01]'
                  : 'bg-surface-hover/80 text-text-muted hover:text-text border border-border/60'
              }`}
            >
              <div>{mode.label}</div>
              <div className="text-[9px] font-normal opacity-80 mt-0.5">{mode.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Edge Refinement Precision */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-text block">Edge Refinement Level</label>
        <div className="grid grid-cols-3 gap-2">
          {['Standard', 'High Precision', 'Ultra Precision'].map((level) => (
            <button
              key={level}
              type="button"
              onClick={() => onChange({ edgeRefinement: level })}
              className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                options.edgeRefinement === level
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-surface-hover text-text-muted hover:text-text border border-border/60'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Hair & Fine Detail Matting */}
      <div className="space-y-2">
        <label className="text-xs font-semibold text-text block">Hair & Fine Detail Matting</label>
        <div className="grid grid-cols-3 gap-2">
          {['Standard', 'High', 'Maximum'].map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => onChange({ hairDetail: mode })}
              className={`py-2 px-2 rounded-xl text-xs font-semibold transition-all ${
                options.hairDetail === mode
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-surface-hover text-text-muted hover:text-text border border-border/60'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* 4. Edge Smoothing Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-semibold text-text">
          <span>Edge Smoothness</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">{options.edgeSmoothing}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={options.edgeSmoothing}
          onChange={(e) => onChange({ edgeSmoothing: parseInt(e.target.value, 10) })}
          className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
        <div className="flex justify-between text-[10px] text-text-muted">
          <span>Sharp 0</span>
          <span>Ultra Smooth 100</span>
        </div>
      </div>

      {/* 5. Feather Slider */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-semibold text-text">
          <span>Edge Feathering</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-bold">{options.feather}%</span>
        </div>
        <input
          type="range"
          min="0"
          max="100"
          value={options.feather}
          onChange={(e) => onChange({ feather: parseInt(e.target.value, 10) })}
          className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
        />
        <div className="flex justify-between text-[10px] text-text-muted">
          <span>Crisp 0</span>
          <span>Soft Blend 100</span>
        </div>
      </div>

      {/* 6. Toggles: Decontamination & Foreground Protection */}
      <div className="space-y-3 pt-2 border-t border-border/60 text-xs font-semibold">
        
        {/* Decontamination */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-text">Color Decontamination</span>
            <span className="text-[10px] text-text-muted block">Purge background color halos</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={options.decontaminate}
              onChange={(e) => onChange({ decontaminate: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-surface-hover peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
          </label>
        </div>

        {/* Foreground Protection */}
        <div className="flex items-center justify-between">
          <div>
            <span className="block text-text">Foreground Protection</span>
            <span className="text-[10px] text-text-muted block">Lock skin, face & clothes</span>
          </div>
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={options.foregroundProtection !== false}
              onChange={(e) => onChange({ foregroundProtection: e.target.checked })}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-surface-hover peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600" />
          </label>
        </div>

      </div>

      {/* Processing Quality Notice */}
      <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-[11px] text-indigo-700 dark:text-indigo-300">
        <Cpu className="w-4 h-4 shrink-0 mt-0.5 text-indigo-500" />
        <span>Two-stage AI alpha matting preserves thin hair strands and natural contours.</span>
      </div>

      {/* Apply Button */}
      {onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
        >
          <Sparkles className="w-4 h-4" />
          <span>Process High-Precision AI Cutout</span>
        </button>
      )}

    </div>
  );
}
