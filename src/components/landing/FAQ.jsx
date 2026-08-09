import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

export function FAQ() {
  const [openIdx, setOpenIdx] = useState(0);

  const faqs = [
    {
      q: 'Can I remove a background from a portrait?',
      a: 'Yes! PixelForge AI specializes in human portraits, e-commerce product shots, animals, and complex backgrounds. Our edge matting engine automatically preserves fine hair details and removes background color spill.'
    },
    {
      q: 'Can I export in 4K?',
      a: 'Absolutely. PixelForge AI supports exporting in Original, 2K (~2560px), and 4K (~3840px) resolution presets while strictly locking original aspect ratios so your images never distort.'
    },
    {
      q: 'Which image formats are supported?',
      a: 'PixelForge AI accepts PNG, JPG, JPEG, WEBP, and SVG inputs. You can export processed images into PNG (with transparency), JPG (with quality slider), WEBP, SVG vector paths, or PDF documents.'
    },
    {
      q: 'Can I download transparent PNGs?',
      a: 'Yes. Background removal exports default to high-resolution transparent PNGs with alpha channels preserved so you can overlay them over any design background or canvas.'
    },
    {
      q: 'Does the app store my images?',
      a: 'No. PixelForge AI operates under a strict privacy-first model. Image segmentation and upscaling take place locally in your web browser. Your images are never stored permanently on external servers.'
    }
  ];

  return (
    <section className="py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center space-y-3 mb-12">
          <div className="w-10 h-10 mx-auto rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <h2 className="text-3xl font-extrabold text-text">Frequently Asked Questions</h2>
          <p className="text-sm text-text-muted">Got questions? We have answers.</p>
        </div>

        <div className="space-y-4">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={idx}
                className="bg-surface border border-border rounded-2xl overflow-hidden transition-all shadow-sm"
              >
                <button
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between font-bold text-sm text-text hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-text-muted transition-transform duration-200 ${isOpen ? 'rotate-180 text-indigo-500' : ''}`} />
                </button>

                {isOpen && (
                  <div className="px-6 pb-4 text-xs text-text-muted leading-relaxed border-t border-border/40 pt-3 animate-fade-in">
                    {faq.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}
