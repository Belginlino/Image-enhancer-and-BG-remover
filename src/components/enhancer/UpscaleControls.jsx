import React from 'react';
import { Maximize2, Lock, Unlock } from 'lucide-react';
import { calculateOutputDimensions } from '../../utils/imageDimensions';

export function UpscaleControls({ currentImage, options, onChange }) {
  const origW = currentImage?.width || 1920;
  const origH = currentImage?.height || 1080;

  const presets = [
    { id: '2x', label: '2× Upscale', desc: 'Double resolution' },
    { id: '4x', label: '4× Upscale', desc: 'Quadruple resolution' },
    { id: '4k', label: '4K Ultra HD', desc: 'Target 3840px boundary' },
    { id: 'custom', label: 'Custom Size', desc: 'Manual width & height' }
  ];

  const currentCalculated = calculateOutputDimensions(
    origW,
    origH,
    options.scalePreset,
    options.customWidth,
    options.customHeight,
    options.lockAspect
  );

  return (
    <div className="space-y-4 bg-surface border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <Maximize2 className="w-4 h-4 text-indigo-500" />
          <span>Upscale Scale Ratio</span>
        </h4>
        <span className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">
          {currentCalculated.width} × {currentCalculated.height}
        </span>
      </div>

      {/* Preset Buttons */}
      <div className="grid grid-cols-2 gap-2">
        {presets.map((p) => {
          const isSelected = options.scalePreset === p.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => onChange({ scalePreset: p.id })}
              className={`p-3 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 font-bold shadow-sm'
                  : 'border-border/60 bg-surface-hover/60 hover:bg-surface-hover text-text-muted hover:text-text'
              }`}
            >
              <div className="font-bold text-xs">{p.label}</div>
              <p className="text-[10px] text-text-muted mt-0.5">{p.desc}</p>
            </button>
          );
        })}
      </div>

      {/* Custom Dimension Inputs if Custom mode */}
      {options.scalePreset === 'custom' && (
        <div className="space-y-3 pt-2 border-t border-border/60 animate-fade-in">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-text">Custom Output Dimensions</span>
            <button
              type="button"
              onClick={() => onChange({ lockAspect: !options.lockAspect })}
              className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                options.lockAspect
                  ? 'bg-indigo-500/10 border-indigo-500/30 text-indigo-600'
                  : 'bg-surface-hover border-border text-text-muted'
              }`}
              title={options.lockAspect ? 'Aspect Ratio Locked' : 'Aspect Ratio Unlocked'}
            >
              {options.lockAspect ? <Lock className="w-3.5 h-3.5" /> : <Unlock className="w-3.5 h-3.5" />}
              <span className="text-[10px] font-bold">{options.lockAspect ? 'Locked' : 'Free'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-text-muted block mb-1">Width (px)</label>
              <input
                type="number"
                placeholder={origW.toString()}
                value={options.customWidth || ''}
                onChange={(e) => onChange({ customWidth: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-text text-xs focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
            <div>
              <label className="text-[11px] text-text-muted block mb-1">Height (px)</label>
              <input
                type="number"
                placeholder={origH.toString()}
                value={options.customHeight || ''}
                onChange={(e) => onChange({ customHeight: e.target.value })}
                className="w-full px-3 py-1.5 rounded-xl border border-border bg-surface text-text text-xs focus:ring-2 focus:ring-indigo-500/40"
              />
            </div>
          </div>
        </div>
      )}

      <p className="text-[11px] text-text-muted leading-tight italic">
        Original aspect ratio ({currentImage?.aspectRatio || '16:9'}) is preserved automatically to prevent image distortion.
      </p>

    </div>
  );
}
