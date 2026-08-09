import React from 'react';
import { Upload, Cpu, Eye, Download } from 'lucide-react';

export function HowItWorks() {
  const steps = [
    {
      num: '01',
      icon: Upload,
      title: 'Upload Image',
      desc: 'Drag & drop or paste your PNG, JPG, WEBP, or SVG image file.'
    },
    {
      num: '02',
      icon: Cpu,
      title: 'AI Neural Processing',
      desc: 'Select background removal or AI 4K super-resolution enhancement.'
    },
    {
      num: '03',
      icon: Eye,
      title: 'Interactive Preview',
      desc: 'Inspect before/after comparison with zoom, pan, and fine-tune sliders.'
    },
    {
      num: '04',
      icon: Download,
      title: 'Export 4K Image',
      desc: 'Download transparent PNG, high-res JPG, vector SVG, or PDF document.'
    }
  ];

  return (
    <section className="py-16 border-t border-border/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <h2 className="text-3xl font-extrabold text-text">How It Works</h2>
          <p className="text-base text-text-muted">
            Transform any photo in four simple, automated steps.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="relative bg-surface border border-border rounded-2xl p-6 shadow-md hover:shadow-xl hover:border-indigo-500/30 transition-all space-y-4 group"
              >
                <div className="flex items-center justify-between">
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-2xl font-black text-text-muted opacity-30 group-hover:opacity-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-all">
                    {step.num}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-bold text-lg text-text">{step.title}</h3>
                  <p className="text-xs text-text-muted leading-relaxed">{step.desc}</p>
                </div>
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
