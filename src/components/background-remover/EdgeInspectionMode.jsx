import React from 'react';
import { Eye, Layers, Sparkles } from 'lucide-react';

export function EdgeInspectionMode({ isEdgeInspectionActive, onToggleInspection, qualityMetrics }) {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-surface border border-border rounded-xl shadow-sm text-xs">
      
      {/* Edge Quality Metric Score Badge */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 font-bold">
          <Sparkles className="w-4 h-4" />
        </div>
        <div>
          <span className="font-extrabold text-text block">
            {qualityMetrics?.badge || '96% Edge Quality'}
          </span>
          <span className="text-[10px] text-text-muted font-medium block">
            {qualityMetrics?.label || '★★★★★ Ultra Quality'}
          </span>
        </div>
      </div>

      {/* Edge Inspection Toggle Button */}
      <button
        type="button"
        onClick={onToggleInspection}
        className={`py-1.5 px-3 rounded-lg border font-bold flex items-center gap-1.5 transition-all ${
          isEdgeInspectionActive
            ? 'bg-amber-500 text-slate-950 border-amber-500 shadow-sm'
            : 'bg-surface-hover text-text-muted hover:text-text border-border/60'
        }`}
      >
        <Eye className="w-3.5 h-3.5" />
        <span>{isEdgeInspectionActive ? 'Hide Edge Inspection' : 'Edge Inspection Overlay'}</span>
      </button>

    </div>
  );
}
