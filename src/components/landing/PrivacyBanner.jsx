import React from 'react';
import { ShieldCheck, Lock, CheckCircle2 } from 'lucide-react';

export function PrivacyBanner() {
  return (
    <div className="max-w-5xl mx-auto px-4 my-8">
      <div className="bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-indigo-500/10 border border-emerald-500/20 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-base text-text">Your Images Stay Private</h4>
            <p className="text-xs text-text-muted mt-0.5">
              Images are processed securely in your browser and are not stored permanently.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold text-emerald-600 dark:text-emerald-400 px-3.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
          <Lock className="w-3.5 h-3.5" />
          <span>Local Engine Active</span>
        </div>
      </div>
    </div>
  );
}
