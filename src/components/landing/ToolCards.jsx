import React from 'react';
import { Scissors, Sparkles, ArrowRight, ShieldCheck, Check } from 'lucide-react';

export function ToolCards({ onSelectTool }) {
  return (
    <section id="tools" className="py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-12">
          <h2 className="text-3xl font-extrabold text-text">What do you want to do?</h2>
          <p className="text-base text-text-muted">
            Choose from our two powerful AI engines to transform your images in seconds.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          
          {/* Tool Card 1: AI Background Remover */}
          <div className="group relative bg-surface border border-border rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all pointer-events-none" />
            
            <div className="space-y-6">
              {/* Tool Icon */}
              <div className="w-14 h-14 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 group-hover:rotate-3 transition-transform">
                <Scissors className="w-7 h-7" />
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-text group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                  AI Background Remover
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Remove backgrounds from your images with AI-powered precision and export professional-quality transparent images in up to 4K resolution.
                </p>
              </div>

              {/* Feature Bullets */}
              <ul className="space-y-2 text-xs font-medium text-text-muted">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Automatic hair & fine edge matting</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Edge smoothing & decontamination</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Custom background colors & gradients</span>
                </li>
              </ul>
            </div>

            {/* Action Button */}
            <div className="pt-8">
              <button
                onClick={() => onSelectTool('remover')}
                className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-500/20 flex items-center justify-center gap-2 group-hover:scale-[1.01] transition-all"
              >
                <span>Remove Background</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

          {/* Tool Card 2: AI Image Enhancer */}
          <div className="group relative bg-surface border border-border rounded-3xl p-8 shadow-xl hover:shadow-2xl hover:border-indigo-500/50 transition-all duration-300 flex flex-col justify-between overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/20 transition-all pointer-events-none" />

            <div className="space-y-6">
              {/* Tool Icon */}
              <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400 group-hover:scale-110 group-hover:-rotate-3 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>

              {/* Title & Description */}
              <div className="space-y-2">
                <h3 className="text-2xl font-bold text-text group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  AI Image Enhancer
                </h3>
                <p className="text-sm text-text-muted leading-relaxed">
                  Enhance blurry, low-resolution images and upscale them to 4K while preserving details.
                </p>
              </div>

              {/* Feature Bullets */}
              <ul className="space-y-2 text-xs font-medium text-text-muted">
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>2×, 4× & 4K Super-Resolution Upscaling</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Presets for Portrait, Product & Screenshots</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>De-blur, Sharpen & De-noise detail recovery</span>
                </li>
              </ul>
            </div>

            {/* Action Button */}
            <div className="pt-8">
              <button
                onClick={() => onSelectTool('enhancer')}
                className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-sm shadow-md shadow-blue-500/20 flex items-center justify-center gap-2 group-hover:scale-[1.01] transition-all"
              >
                <span>Enhance Image</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}
