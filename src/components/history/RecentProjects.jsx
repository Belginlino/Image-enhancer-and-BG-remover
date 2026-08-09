import React from 'react';
import { History, Trash2, Clock, Image as ImageIcon, Sparkles, Scissors } from 'lucide-react';
import { Modal } from '../common/Modal';
import { formatTimeAgo } from '../../utils/formatUtils';

export function RecentProjects({ isOpen, onClose, projects = [], onClearHistory }) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Recent Projects History">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs text-text-muted">
            Stored locally in your browser session for quick reference.
          </p>
          {projects.length > 0 && (
            <button
              onClick={onClearHistory}
              className="text-xs font-semibold text-rose-500 hover:text-rose-600 flex items-center gap-1 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-10 space-y-2 text-text-muted">
            <History className="w-10 h-10 mx-auto opacity-40" />
            <p className="text-sm font-medium">No recent projects yet.</p>
            <p className="text-xs">Your processed images metadata will appear here.</p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
            {projects.map((proj) => (
              <div
                key={proj.id}
                className="p-3.5 rounded-xl bg-surface-hover/60 border border-border/60 flex items-center justify-between text-xs hover:border-indigo-500/30 transition-all"
              >
                <div className="flex items-center gap-3 truncate">
                  <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-500 shrink-0">
                    {proj.tool === 'Background Remover' ? <Scissors className="w-4 h-4" /> : <Sparkles className="w-4 h-4" />}
                  </div>

                  <div className="truncate space-y-0.5">
                    <span className="font-bold text-text truncate block">{proj.name}</span>
                    <span className="text-[10px] text-text-muted block">
                      {proj.tool} • {formatTimeAgo(proj.date)}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="font-mono font-bold text-indigo-600 dark:text-indigo-400 block text-xs">
                    {proj.outWidth} × {proj.outHeight}
                  </span>
                  <span className="text-[10px] text-text-muted block">
                    Orig: {proj.origWidth}×{proj.origHeight}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
