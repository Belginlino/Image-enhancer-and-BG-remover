import React from 'react';
import { Sparkles, Scissors, ArrowRight, ShieldCheck, Zap, Layers } from 'lucide-react';
import { InteractiveDemo } from './InteractiveDemo';

export function Hero({ onStartEditing, onTryRemover, onTryEnhancer }) {
  return (
    <section className="relative pt-12 pb-16 overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gradient-to-tr from-indigo-500/15 via-blue-500/15 to-purple-500/10 rounded-full blur-3xl pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Announcement Tag */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-xs font-semibold text-indigo-600 dark:text-indigo-400 backdrop-blur-md shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
            <span>Next-Gen In-Browser AI Engine v2.0</span>
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-ping" />
          </div>
        </div>

        {/* Hero Title & Subtitle */}
        <div className="text-center max-w-4xl mx-auto space-y-6">
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-text leading-[1.1]">
            Transform Your Images With{' '}
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-400 bg-clip-text text-transparent">
              AI Precision
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-text-muted font-normal leading-relaxed max-w-2xl mx-auto">
            Remove backgrounds with precision. Restore image quality. Upscale to 4K. Export anywhere.
          </p>

          {/* Primary & Secondary CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onStartEditing}
              className="w-full sm:w-auto px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-blue-600 text-white font-extrabold text-base shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>Start Editing Free</span>
              <ArrowRight className="w-5 h-5" />
            </button>

            <button
              onClick={onTryRemover}
              className="w-full sm:w-auto px-7 py-4 rounded-2xl bg-surface border border-border text-text font-bold text-base hover:bg-surface-hover transition-all flex items-center justify-center gap-2"
            >
              <Scissors className="w-5 h-5 text-indigo-500" />
              <span>Try Background Remover</span>
            </button>
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs font-medium text-text-muted">
            <div className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Zero Server Upload Storage</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-500" />
              <span>4K Ultra HD Export</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-blue-500" />
              <span>PNG · WEBP · SVG · PDF</span>
            </div>
          </div>
        </div>

        {/* Hero Visual Showcase */}
        <div className="mt-12">
          <InteractiveDemo onSelectTool={onTryEnhancer} />
        </div>

      </div>
    </section>
  );
}
