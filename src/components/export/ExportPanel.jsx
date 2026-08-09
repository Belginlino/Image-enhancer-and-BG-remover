import React, { useState } from 'react';
import { Download, FileImage, Sparkles, Settings, FileText, CheckCircle2, Lock, Unlock } from 'lucide-react';
import { calculateOutputDimensions } from '../../utils/imageDimensions';

export function ExportPanel({ currentImage, processedResult, onExport }) {
  const [format, setFormat] = useState('png');
  const [resolution, setResolution] = useState('4k');
  const [quality, setQuality] = useState(100);
  const [customWidth, setCustomWidth] = useState('');
  const [customHeight, setCustomHeight] = useState('');
  const [lockAspect, setLockAspect] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  // PDF options state
  const [pdfPageSize, setPdfPageSize] = useState('a4');
  const [pdfOrientation, setPdfOrientation] = useState('portrait');

  const origW = processedResult?.width || currentImage?.width || 1920;
  const origH = processedResult?.height || currentImage?.height || 1080;

  const targetDims = calculateOutputDimensions(origW, origH, resolution, customWidth, customHeight, lockAspect);

  const handleTriggerDownload = async () => {
    try {
      setIsExporting(true);
      setExportSuccess(false);

      await onExport({
        format,
        resolution,
        quality,
        customWidth,
        customHeight,
        lockAspect,
        pdfPageSize,
        pdfOrientation
      });

      setIsExporting(false);
      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 5000);
    } catch (e) {
      setIsExporting(false);
    }
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-5 shadow-xl space-y-5">
      <div className="flex items-center justify-between border-b border-border/60 pb-3">
        <h4 className="font-bold text-base text-text flex items-center gap-2">
          <Download className="w-5 h-5 text-indigo-500" />
          <span>Download Center</span>
        </h4>
        <span className="text-xs font-mono font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
          Ready
        </span>
      </div>

      {/* Format Selector */}
      <div className="space-y-1.5">
        <label className="text-xs font-bold text-text block">Export Format</label>
        <div className="grid grid-cols-5 gap-1.5">
          {['png', 'jpg', 'webp', 'svg', 'pdf'].map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormat(fmt)}
              className={`py-2 rounded-xl text-xs font-extrabold uppercase transition-all ${
                format === fmt
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20 scale-[1.02]'
                  : 'bg-surface-hover/80 text-text-muted hover:text-text border border-border/60'
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
        {format === 'svg' && (
          <p className="text-[11px] text-indigo-600 dark:text-indigo-400 font-semibold pt-1">
            ✨ Vectorize Image: Raster colors will be converted to true SVG vector path outlines.
          </p>
        )}
      </div>

      {/* Resolution Selector */}
      <div className="space-y-1.5">
        <div className="flex justify-between items-center text-xs font-bold text-text">
          <span>Output Resolution</span>
          <span className="text-indigo-600 dark:text-indigo-400 font-mono">
            {targetDims.width} × {targetDims.height} ({targetDims.label})
          </span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            { id: 'original', label: 'Original' },
            { id: '2k', label: '2K (2560p)' },
            { id: '4k', label: '4K (3840p)' },
            { id: 'custom', label: 'Custom' }
          ].map((res) => (
            <button
              key={res.id}
              type="button"
              onClick={() => setResolution(res.id)}
              className={`py-2 rounded-xl text-xs font-bold transition-all ${
                resolution === res.id
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-500/20'
                  : 'bg-surface-hover/80 text-text-muted hover:text-text border border-border/60'
              }`}
            >
              {res.label}
            </button>
          ))}
        </div>
      </div>

      {/* Custom Width / Height Inputs if Custom */}
      {resolution === 'custom' && (
        <div className="grid grid-cols-2 gap-2 p-3 bg-surface-hover/50 rounded-xl border border-border/60">
          <div>
            <label className="text-[11px] text-text-muted block mb-1">Width (px)</label>
            <input
              type="number"
              placeholder={origW.toString()}
              value={customWidth}
              onChange={(e) => setCustomWidth(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs"
            />
          </div>
          <div>
            <label className="text-[11px] text-text-muted block mb-1">Height (px)</label>
            <input
              type="number"
              placeholder={origH.toString()}
              value={customHeight}
              onChange={(e) => setCustomHeight(e.target.value)}
              className="w-full px-3 py-1.5 rounded-lg border border-border bg-surface text-text text-xs"
            />
          </div>
        </div>
      )}

      {/* Quality Selector Slider (For JPG & WEBP) */}
      {(format === 'jpg' || format === 'webp') && (
        <div className="space-y-1.5">
          <div className="flex justify-between items-center text-xs font-bold text-text">
            <span>Image Compression Quality</span>
            <span className="text-indigo-600 dark:text-indigo-400 font-mono font-bold">{quality}%</span>
          </div>
          <input
            type="range"
            min="60"
            max="100"
            step="5"
            value={quality}
            onChange={(e) => setQuality(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-surface-hover rounded-lg appearance-none cursor-pointer accent-indigo-600"
          />
          <div className="flex justify-between text-[10px] font-semibold text-text-muted">
            <span>60% (Compact)</span>
            <span>80% (Balanced)</span>
            <span>100% (Maximum)</span>
          </div>
        </div>
      )}

      {/* PDF Specific Page Settings */}
      {format === 'pdf' && (
        <div className="space-y-3 p-3 bg-surface-hover/50 rounded-xl border border-border/60 text-xs">
          <div className="font-bold text-text">PDF Document Settings</div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="text-[11px] text-text-muted block mb-1">Page Size</label>
              <select
                value={pdfPageSize}
                onChange={(e) => setPdfPageSize(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-text text-xs"
              >
                <option value="a4">A4 Standard</option>
                <option value="a3">A3 Large</option>
                <option value="letter">US Letter</option>
                <option value="original">Original Ratio</option>
              </select>
            </div>

            <div>
              <label className="text-[11px] text-text-muted block mb-1">Orientation</label>
              <select
                value={pdfOrientation}
                onChange={(e) => setPdfOrientation(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded-lg border border-border bg-surface text-text text-xs"
              >
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>
          </div>
        </div>
      )}

      {/* Download Action Button */}
      <button
        type="button"
        onClick={handleTriggerDownload}
        disabled={isExporting}
        className="w-full py-4 px-6 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white font-extrabold text-base shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5"
      >
        <Download className="w-5 h-5" />
        <span>{isExporting ? 'Preparing 4K Export...' : 'Download Image'}</span>
      </button>

      {/* Success Notification */}
      {exportSuccess && (
        <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-bold text-emerald-600 dark:text-emerald-400 text-center animate-fade-in flex items-center justify-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-500" />
          <span>Your {targetDims.label} image is ready and downloaded!</span>
        </div>
      )}

    </div>
  );
}
