import React, { useState } from 'react';
import JSZip from 'jszip';
import { Layers, Download, CheckCircle2, Loader2, FileImage, Trash2 } from 'lucide-react';
import { processInputFile } from '../../services/fileService';
import { removeBackground } from '../../services/backgroundRemovalService';
import { enhanceImage } from '../../services/imageEnhancementService';
import { downloadFile } from '../../utils/downloadUtils';

export function BatchProcessor({ files, activeTool, onClose }) {
  const [queue, setQueue] = useState(() =>
    files.map((f, idx) => ({
      id: idx,
      file: f,
      name: f.name,
      status: 'waiting', // 'waiting' | 'processing' | 'completed' | 'error'
      progress: 0,
      processedBlob: null
    }))
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [allDone, setAllDone] = useState(false);

  const startBatchProcess = async () => {
    setIsProcessing(true);

    for (let i = 0; i < queue.length; i++) {
      setQueue((prev) =>
        prev.map((item, idx) => (idx === i ? { ...item, status: 'processing', progress: 20 } : item))
      );

      try {
        const parsed = await processInputFile(queue[i].file);

        let resultBlob;
        if (activeTool === 'remover') {
          const res = await removeBackground(parsed.imageElement || parsed.previewUrl, {}, (p) => {
            setQueue((prev) =>
              prev.map((item, idx) => (idx === i ? { ...item, progress: p.progress } : item))
            );
          });
          resultBlob = res.blob;
        } else {
          const res = await enhanceImage(parsed.imageElement, {}, (p) => {
            setQueue((prev) =>
              prev.map((item, idx) => (idx === i ? { ...item, progress: p.progress } : item))
            );
          });
          resultBlob = res.blob;
        }

        setQueue((prev) =>
          prev.map((item, idx) =>
            idx === i ? { ...item, status: 'completed', progress: 100, processedBlob: resultBlob } : item
          )
        );
      } catch (err) {
        setQueue((prev) =>
          prev.map((item, idx) => (idx === i ? { ...item, status: 'error', progress: 0 } : item))
        );
      }
    }

    setIsProcessing(false);
    setAllDone(true);
  };

  const downloadZipArchive = async () => {
    const zip = new JSZip();
    const folder = zip.folder('pixelforge_batch_export');

    queue.forEach((item) => {
      if (item.processedBlob) {
        const ext = activeTool === 'remover' ? 'png' : 'png';
        const cleanName = item.name.replace(/\.[^/.]+$/, '');
        folder.file(`${cleanName}_pixelforge.${ext}`, item.processedBlob);
      }
    });

    const content = await zip.generateAsync({ type: 'blob' });
    downloadFile(content, `pixelforge_batch_${Date.now()}.zip`);
  };

  return (
    <div className="space-y-5 bg-surface border border-border rounded-3xl p-6 shadow-2xl max-w-xl mx-auto">
      <div className="flex items-center justify-between border-b border-border/60 pb-4">
        <div className="flex items-center gap-2">
          <Layers className="w-5 h-5 text-indigo-500" />
          <h3 className="font-extrabold text-base text-text">Batch Processing Queue</h3>
        </div>
        <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 bg-indigo-500/10 px-2.5 py-1 rounded-full border border-indigo-500/20">
          {queue.length} Images Selected
        </span>
      </div>

      {/* Queue Item Cards List */}
      <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
        {queue.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between p-3 rounded-xl bg-surface-hover/60 border border-border/60 text-xs"
          >
            <div className="flex items-center gap-3 truncate">
              <FileImage className="w-4 h-4 text-indigo-500 shrink-0" />
              <span className="font-semibold text-text truncate">{item.name}</span>
            </div>

            <div className="flex items-center gap-2 shrink-0 font-bold">
              {item.status === 'waiting' && <span className="text-text-muted">Waiting...</span>}
              {item.status === 'processing' && (
                <span className="text-indigo-500 flex items-center gap-1">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Processing... {Math.round(item.progress)}%</span>
                </span>
              )}
              {item.status === 'completed' && (
                <span className="text-emerald-500 flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Done</span>
                </span>
              )}
              {item.status === 'error' && <span className="text-rose-500">Failed</span>}
            </div>
          </div>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 pt-2">
        {!isProcessing && !allDone && (
          <button
            onClick={startBatchProcess}
            className="w-full py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-500/20"
          >
            Start Batch AI Processing
          </button>
        )}

        {allDone && (
          <button
            onClick={downloadZipArchive}
            className="w-full py-3 px-6 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-extrabold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Download All (ZIP)</span>
          </button>
        )}
      </div>
    </div>
  );
}
