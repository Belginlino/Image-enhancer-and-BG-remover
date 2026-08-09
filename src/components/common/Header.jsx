import React from 'react';
import { Sparkles, Scissors, Moon, Sun, Monitor, History, ShieldCheck, Image as ImageIcon } from 'lucide-react';

export function Header({ activeTool, setActiveTool, onOpenHistory, theme, setTheme, onReset }) {
  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div 
          onClick={onReset}
          className="flex items-center gap-3 cursor-pointer group select-none"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-indigo-400 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-surface dark:bg-slate-900 rounded-[10px] flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className="font-extrabold text-xl tracking-tight bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-400 bg-clip-text text-transparent">
                PixelForge AI
              </h1>
              <span className="text-[10px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-500/20">
                PRO 4K
              </span>
            </div>
            <p className="text-[11px] text-text-muted hidden sm:block">
              Remove backgrounds. Enhance quality. Export in 4K.
            </p>
          </div>
        </div>

        {/* Navigation / Tool Switcher */}
        <nav className="hidden md:flex items-center gap-1.5 p-1 rounded-xl bg-surface-hover/60 border border-border/60">
          <button
            onClick={() => setActiveTool('remover')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTool === 'remover'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-text-muted hover:text-text hover:bg-surface'
            }`}
          >
            <Scissors className="w-4 h-4" />
            <span>Background Remover</span>
          </button>

          <button
            onClick={() => setActiveTool('enhancer')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all ${
              activeTool === 'enhancer'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/25'
                : 'text-text-muted hover:text-text hover:bg-surface'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>AI Image Enhancer</span>
          </button>
        </nav>

        {/* Right Header Actions */}
        <div className="flex items-center gap-2.5">
          {/* Privacy Badge */}
          <div className="hidden lg:flex items-center gap-1.5 text-xs text-text-muted px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
            <span>Privacy Guaranteed</span>
          </div>

          {/* Recent History Button */}
          <button
            onClick={onOpenHistory}
            className="p-2 rounded-xl text-text-muted hover:text-text hover:bg-surface-hover transition-colors relative"
            title="Recent Projects"
          >
            <History className="w-5 h-5" />
          </button>

          {/* Theme Selector */}
          <div className="flex items-center p-1 rounded-xl bg-surface-hover/60 border border-border/60">
            <button
              onClick={() => setTheme('light')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'light' ? 'bg-surface text-indigo-600 shadow-sm' : 'text-text-muted hover:text-text'
              }`}
              title="Light Mode"
            >
              <Sun className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTheme('dark')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'dark' ? 'bg-surface text-indigo-400 shadow-sm' : 'text-text-muted hover:text-text'
              }`}
              title="Dark Mode"
            >
              <Moon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setTheme('system')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                theme === 'system' ? 'bg-surface text-indigo-600 dark:text-indigo-400 shadow-sm' : 'text-text-muted hover:text-text'
              }`}
              title="System Theme"
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>

          {/* Mobile Tool Selector Button if inside tool */}
          {activeTool && (
            <button
              onClick={() => setActiveTool(activeTool === 'remover' ? 'enhancer' : 'remover')}
              className="md:hidden p-2 rounded-xl bg-indigo-600 text-white shadow-md"
              title="Switch Tool"
            >
              {activeTool === 'remover' ? <Sparkles className="w-5 h-5" /> : <Scissors className="w-5 h-5" />}
            </button>
          )}
        </div>

      </div>
    </header>
  );
}
