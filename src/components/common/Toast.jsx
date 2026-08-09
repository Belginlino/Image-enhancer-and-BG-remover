import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle, Info, X } from 'lucide-react';

export function Toast({ message, type = 'error', onClose, autoCloseMs = 6000 }) {
  useEffect(() => {
    if (!message || !autoCloseMs) return;
    const timer = setTimeout(() => {
      onClose();
    }, autoCloseMs);
    return () => clearTimeout(timer);
  }, [message, autoCloseMs, onClose]);

  if (!message) return null;

  const icons = {
    error: <AlertCircle className="w-5 h-5 text-rose-500 shrink-0" />,
    success: <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />,
    info: <Info className="w-5 h-5 text-indigo-500 shrink-0" />
  };

  const borders = {
    error: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
    success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
    info: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 max-w-md w-full animate-slide-up">
      <div className={`p-4 rounded-xl border shadow-xl flex items-start gap-3 backdrop-blur-md ${borders[type]}`}>
        {icons[type]}
        <div className="flex-1 text-sm font-medium leading-snug">
          {message}
        </div>
        <button
          onClick={onClose}
          className="p-1 rounded-md opacity-70 hover:opacity-100 transition-opacity"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
