import React, { useState } from 'react';
import { Sparkles, ChevronDown, ChevronUp, Sliders, Wand2, UserCheck, Palette, ShieldAlert } from 'lucide-react';
import { ENHANCEMENT_PRESETS } from '../../services/imageEnhancementService';

export function EnhancementControls({ options, onChange, onApply }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handlePresetChange = (presetKey) => {
    const presetObj = ENHANCEMENT_PRESETS[presetKey];
    if (presetObj) {
      onChange({
        preset: presetKey,
        sharpness: presetObj.sharpness,
        noiseReduction: presetObj.noiseReduction,
        detailRecovery: presetObj.detailRecovery,
        texture: presetObj.texture,
        faceEnhancement: presetObj.faceEnhancement,
        colorEnhancement: presetObj.colorEnhancement,
        deblur: presetObj.deblur,
        compressionArtifactRemoval: presetObj.compressionArtifactRemoval
      });
    }
  };

  return (
    <div className="space-y-5 bg-surface border border-border rounded-2xl p-5 shadow-sm">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-sm text-text flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-indigo-500" />
          <span>AI Enhancement Preset</span>
        </h4>
        <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
          Super-Res
        </span>
      </div>

      {/* Preset Cards Grid */}
      <div className="grid grid-cols-2 gap-2.5">
        {Object.entries(ENHANCEMENT_PRESETS).map(([key, config]) => {
          const isSelected = options.preset === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => handlePresetChange(key)}
              className={`p-3 rounded-xl border text-left transition-all ${
                isSelected
                  ? 'border-indigo-600 bg-indigo-500/10 shadow-sm'
                  : 'border-border/60 bg-surface-hover/60 hover:bg-surface-hover hover:border-text-muted'
              }`}
            >
              <div className="font-bold text-xs text-text flex items-center justify-between">
                <span>{config.label}</span>
                {isSelected && <Sparkles className="w-3.5 h-3.5 text-indigo-500" />}
              </div>
              <p className="text-[10px] text-text-muted mt-1 leading-snug line-clamp-2">
                {config.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Expandable Advanced Settings */}
      <div className="border-t border-border/60 pt-3">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between py-1 text-xs font-bold text-text hover:text-indigo-600 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-indigo-500" />
            <span>Advanced Controls</span>
          </div>
          {showAdvanced ? <ChevronUp className="w-4 h-4 text-text-muted" /> : <ChevronDown className="w-4 h-4 text-text-muted" />}
        </button>

        {showAdvanced && (
          <div className="space-y-4 pt-4 animate-fade-in">
            
            {/* Sharpness Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-text">
                <span>Sharpness</span>
                <span className="text-indigo-500 font-bold">{options.sharpness}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={options.sharpness}
                onChange={(e) => onChange({ sharpness: parseInt(e.target.value, 10) })}
                className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Noise Reduction Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-text">
                <span>Noise Reduction</span>
                <span className="text-indigo-500 font-bold">{options.noiseReduction}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={options.noiseReduction}
                onChange={(e) => onChange({ noiseReduction: parseInt(e.target.value, 10) })}
                className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Detail Recovery Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-text">
                <span>Detail Recovery</span>
                <span className="text-indigo-500 font-bold">{options.detailRecovery}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={options.detailRecovery}
                onChange={(e) => onChange({ detailRecovery: parseInt(e.target.value, 10) })}
                className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Texture Slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-text">
                <span>Texture Boost</span>
                <span className="text-indigo-500 font-bold">{options.texture}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={options.texture}
                onChange={(e) => onChange({ texture: parseInt(e.target.value, 10) })}
                className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Toggles */}
            <div className="space-y-2 pt-2 border-t border-border/60 text-xs font-semibold">
              
              <div className="flex items-center justify-between">
                <span>Face Enhancement</span>
                <input
                  type="checkbox"
                  checked={options.faceEnhancement}
                  onChange={(e) => onChange({ faceEnhancement: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Color Enhancement</span>
                <input
                  type="checkbox"
                  checked={options.colorEnhancement}
                  onChange={(e) => onChange({ colorEnhancement: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Deblur Filter</span>
                <input
                  type="checkbox"
                  checked={options.deblur}
                  onChange={(e) => onChange({ deblur: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between">
                <span>Artifact Removal</span>
                <input
                  type="checkbox"
                  checked={options.compressionArtifactRemoval}
                  onChange={(e) => onChange({ compressionArtifactRemoval: e.target.checked })}
                  className="w-4 h-4 accent-indigo-600 rounded cursor-pointer"
                />
              </div>

            </div>

          </div>
        )}
      </div>

      {/* Apply / Enhance Button */}
      {onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all"
        >
          <Wand2 className="w-4 h-4" />
          <span>Process AI Enhancement</span>
        </button>
      )}

    </div>
  );
}
