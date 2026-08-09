import React from 'react';
import { Loader2, Sparkles } from 'lucide-react';

export function LoadingState({ stage = 'Processing AI model...', progress = 0 }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-2xl bg-surface border border-border shadow-xl space-y-5 animate-fade-in max-w-lg mx-auto">
      <div className="relative">
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 p-0.5 shadow-lg shadow-indigo-500/30 animate-pulse">
          <div className="w-full h-full bg-surface dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
            <Sparkles className="w-8 h-8 text-indigo-500 animate-spin" />
          </div>
        </div>
      </div>

      <div className="text-center space-y-2 w-full">
        <h4 className="font-bold text-lg text-text">AI Neural Processing</h4>
        <p className="text-sm font-medium text-text-muted">{stage}</p>

        {/* Progress Bar */}
        {progress > 0 && (
          <div className="space-y-1.5 pt-2">
            <div className="h-2.5 w-full bg-surface-hover rounded-full overflow-hidden p-0.5 border border-border">
              <div
                className="h-full bg-gradient-to-r from-indigo-600 via-blue-500 to-indigo-400 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, Math.max(5, progress))}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-semibold text-text-muted px-1">
              <span>Progress</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
