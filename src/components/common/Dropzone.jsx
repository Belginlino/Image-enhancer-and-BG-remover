import React, { useState, useRef, useEffect } from 'react';
import { Upload, FileImage, Clipboard, Sparkles, FolderPlus } from 'lucide-react';
import { SUPPORTED_FORMATS, MAX_FILE_SIZE_MB } from '../../utils/imageValidation';

export function Dropzone({ onFileSelected, onBatchFilesSelected, title = 'Drag & drop your image here', subtitle = 'or click to browse' }) {
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  // Clipboard Paste Support
  useEffect(() => {
    const handlePaste = (e) => {
      if (!e.clipboardData) return;
      const items = e.clipboardData.items;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          const file = items[i].getAsFile();
          if (file) {
            onFileSelected(file);
            break;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [onFileSelected]);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 1 && onBatchFilesSelected) {
      onBatchFilesSelected(files);
    } else if (files.length > 0) {
      onFileSelected(files[0]);
    }
  };

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    if (files.length > 1 && onBatchFilesSelected) {
      onBatchFilesSelected(files);
    } else if (files.length > 0) {
      onFileSelected(files[0]);
    }
  };

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
      className={`relative group cursor-pointer border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 ${
        isDragging
          ? 'border-indigo-500 bg-indigo-500/10 scale-[1.01]'
          : 'border-border hover:border-indigo-500/50 hover:bg-surface-hover/80 bg-surface/50'
      }`}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".png,.jpg,.jpeg,.webp,.svg,image/*"
        multiple
        className="hidden"
      />

      <div className="max-w-md mx-auto space-y-4 pointer-events-none">
        
        {/* Upload Animated Icon */}
        <div className="w-16 h-16 mx-auto rounded-2xl bg-gradient-to-tr from-indigo-600 to-blue-500 p-0.5 shadow-xl shadow-indigo-500/20 group-hover:scale-110 transition-transform">
          <div className="w-full h-full bg-surface dark:bg-slate-900 rounded-[14px] flex items-center justify-center">
            <Upload className="w-8 h-8 text-indigo-600 dark:text-indigo-400 group-hover:-translate-y-0.5 transition-transform" />
          </div>
        </div>

        {/* Labels */}
        <div>
          <h3 className="text-xl font-extrabold text-text group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-text-muted mt-1">
            {subtitle}
          </p>
        </div>

        {/* Formats Pills */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-2">
          {SUPPORTED_FORMATS.map((fmt) => (
            <span
              key={fmt}
              className="px-2.5 py-1 rounded-md text-[11px] font-semibold tracking-wider uppercase bg-surface-hover text-text-muted border border-border/60"
            >
              {fmt}
            </span>
          ))}
        </div>

        {/* Configurable Info & Clipboard Tip */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-3 text-xs text-text-muted">
          <div className="flex items-center gap-1.5">
            <FileImage className="w-3.5 h-3.5 text-indigo-500" />
            <span>Maximum file size: <strong>{MAX_FILE_SIZE_MB}MB</strong></span>
          </div>
          <span className="hidden sm:inline">•</span>
          <div className="flex items-center gap-1.5">
            <Clipboard className="w-3.5 h-3.5 text-blue-500" />
            <span>Paste directly (Ctrl+V)</span>
          </div>
        </div>

      </div>
    </div>
  );
}
