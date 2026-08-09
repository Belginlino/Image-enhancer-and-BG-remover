import React from 'react';
import { Sparkles, ShieldCheck, Heart, Globe } from 'lucide-react';

export function Footer({ onOpenPrivacy, onOpenTerms }) {
  return (
    <footer className="bg-surface/50 border-t border-border mt-20 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-indigo-600 to-blue-500 bg-clip-text text-transparent">
                PixelForge AI
              </span>
            </div>
            <p className="text-xs text-text-muted leading-relaxed">
              State-of-the-art AI image background removal and 4K super-resolution upscaling platform built for creative professionals.
            </p>
            <div className="flex items-center gap-2 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
              <ShieldCheck className="w-4 h-4" />
              <span>100% Client Privacy Guaranteed</span>
            </div>
          </div>

          {/* Quick Tools */}
          <div>
            <h4 className="font-semibold text-sm text-text mb-3">AI Tools</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><a href="#remover" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">AI Background Remover</a></li>
              <li><a href="#enhancer" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">4K AI Image Enhancer</a></li>
              <li><a href="#batch" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Batch Image Processing</a></li>
              <li><a href="#vector" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">SVG Vectorization</a></li>
            </ul>
          </div>

          {/* Supported Formats & Export */}
          <div>
            <h4 className="font-semibold text-sm text-text mb-3">Supported Formats</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li>Transparent PNG & JPG</li>
              <li>WEBP & SVG Vectors</li>
              <li>PDF Custom Documents</li>
              <li>2K & 4K Resolution Exports</li>
            </ul>
          </div>

          {/* Legal & Information */}
          <div>
            <h4 className="font-semibold text-sm text-text mb-3">Privacy & Trust</h4>
            <ul className="space-y-2 text-xs text-text-muted">
              <li><button onClick={onOpenPrivacy} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Privacy Policy</button></li>
              <li><button onClick={onOpenTerms} className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">Terms of Service</button></li>
              <li><span className="text-text-muted">Local Browser Processing</span></li>
            </ul>
          </div>

        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-text-muted">
          <p>© {new Date().getFullYear()} PixelForge AI. All rights reserved.</p>
          <div className="flex items-center gap-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for high performance image editing.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
