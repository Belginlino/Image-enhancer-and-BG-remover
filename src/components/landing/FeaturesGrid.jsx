import React from 'react';
import { Scissors, Sparkles, ShieldCheck, Layers, FileCode, Zap, Layers3, CheckCircle2 } from 'lucide-react';

export function FeaturesGrid() {
  const features = [
    {
      icon: Scissors,
      title: 'AI Background Removal',
      desc: 'Automatic cutout segmentation with hair detail matting, edge feathering, and color decontamination.'
    },
    {
      icon: Sparkles,
      title: '4K Super-Resolution',
      desc: 'AI spatial feature expansion that upscales photos up to 3840px while maintaining original aspect ratios.'
    },
    {
      icon: Layers,
      title: 'Multiple Export Formats',
      desc: 'Export high-quality transparent PNG, compressed JPG, WebP, vector SVG, or PDF document layouts.'
    },
    {
      icon: FileCode,
      title: 'Real Vector SVG Converter',
      desc: 'Converts raster image pixels into true vector SVG paths without embedding raw PNG wrappers.'
    },
    {
      icon: ShieldCheck,
      title: '100% Privacy Focused',
      desc: 'Images are processed locally in your browser. Zero permanent cloud image storage or privacy leaks.'
    },
    {
      icon: Layers3,
      title: 'Batch Processing & ZIP Archive',
      desc: 'Upload multiple files simultaneously and export all processed assets into a single ZIP archive.'
    }
  ];

  return (
    <section className="py-16 bg-surface-hover/30 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="text-3xl font-extrabold text-text">Engineered for Creative Professionals</h2>
          <p className="text-base text-text-muted">
            Everything you need for production-quality background removal and image super-resolution upscaling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="bg-surface border border-border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-indigo-500/40 transition-all space-y-3"
              >
                <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-lg text-text">{feat.title}</h3>
                <p className="text-xs text-text-muted leading-relaxed">{feat.desc}</p>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
