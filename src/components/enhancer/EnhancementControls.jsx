import React from 'react';
import { Sparkles, Wand2 } from 'lucide-react';
import { ENHANCEMENT_PRESETS } from '../../services/imageEnhancementService';
import { AdvancedAISettings } from './AdvancedAISettings';
import { UpscaleControls } from './UpscaleControls';

export function EnhancementControls({ options, onChange, onApply }) {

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
    <div className="space-y-6">
      
      {/* 1. Presets Selector Card */}
      <div className="space-y-4 bg-surface border border-border rounded-2xl p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-border/60 pb-3">
          <h4 className="font-bold text-sm text-text flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-indigo-500" />
            <span>AI Enhancement Presets</span>
          </h4>
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
            Real-ESRGAN + GFPGAN
          </span>
        </div>

        {/* Preset Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {Object.entries(ENHANCEMENT_PRESETS).map(([key, config]) => {
            const isSelected = options.preset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handlePresetChange(key)}
                className={`p-3 rounded-xl border text-left transition-all ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-600 text-white shadow-md shadow-indigo-500/20 scale-[1.01]'
                    : 'border-border/60 bg-surface-hover/60 hover:bg-surface-hover text-text hover:border-text-muted'
                }`}
              >
                <div className="font-bold text-xs flex items-center justify-between">
                  <span>{config.label}</span>
                  {isSelected && <Sparkles className="w-3.5 h-3.5 text-white" />}
                </div>
                <p className={`text-[10px] mt-1 leading-snug line-clamp-2 ${isSelected ? 'text-indigo-100' : 'text-text-muted'}`}>
                  {config.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Upscale Target Controls (2x, 4x, 4K Auto) */}
      <UpscaleControls
        options={options}
        onChange={onChange}
      />

      {/* 3. Advanced AI Settings Accordion */}
      <AdvancedAISettings
        options={options}
        onChange={onChange}
      />

      {/* Process AI Button */}
      {onApply && (
        <button
          type="button"
          onClick={onApply}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-xs shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all transform active:scale-[0.99]"
        >
          <Wand2 className="w-4 h-4" />
          <span>Process True AI Photo Restoration & 4K</span>
        </button>
      )}

    </div>
  );
}
