import React, { useState, useEffect } from 'react';
import { Cpu, Server, AlertTriangle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { checkBackendHealth } from '../../services/backendHealthService';

export function BackendStatusBadge({ onServerStatusChange }) {
  const [health, setHealth] = useState({ isAvailable: false, device: 'cpu', modelLoaded: false, superResolutionModel: 'RealESRGAN_x4plus', faceModel: 'GFPGAN' });
  const [isChecking, setIsChecking] = useState(true);

  const fetchHealth = async () => {
    setIsChecking(true);
    const res = await checkBackendHealth();
    setHealth(res);
    setIsChecking(false);
    if (onServerStatusChange) onServerStatusChange(res);
  };

  useEffect(() => {
    fetchHealth();
    const interval = setInterval(fetchHealth, 8000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className={`p-3.5 border rounded-xl text-xs shadow-sm transition-colors ${
      health.isAvailable && health.modelLoaded
        ? 'bg-surface border-border'
        : 'bg-rose-500/10 border-rose-500/30'
    }`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          {health.isAvailable && health.modelLoaded ? (
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 flex items-center justify-center text-emerald-500">
              <Server className="w-4.5 h-4.5" />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-lg bg-rose-500/15 flex items-center justify-center text-rose-500">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
          )}
          <div>
            <div className="font-bold text-text flex items-center gap-2">
              <span>
                {health.isAvailable && health.modelLoaded
                  ? 'PyTorch Real-ESRGAN Engine'
                  : 'AI Engine Unavailable'}
              </span>
              {health.isAvailable && health.modelLoaded ? (
                <span className="flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-3 h-3" /> Online
                </span>
              ) : (
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-rose-500/15 text-rose-600 dark:text-rose-400 font-semibold">
                  Offline
                </span>
              )}
            </div>

            <div className="text-[11px] text-text-muted mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5">
              {health.isAvailable && health.modelLoaded ? (
                <>
                  <span>Model: <strong>RealESRGAN_x4plus</strong></span>
                  <span>•</span>
                  <span>Face: <strong>GFPGANv1.4</strong></span>
                  <span>•</span>
                  <span className={`font-semibold ${health.device === 'cuda' ? 'text-indigo-500' : 'text-amber-500'}`}>
                    AI Device: {health.device.toUpperCase()}
                  </span>
                </>
              ) : (
                <span className="text-rose-500 font-medium">
                  PyTorch server offline or model not loaded. 4K enhancement disabled.
                </span>
              )}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchHealth}
          disabled={isChecking}
          className="px-2.5 py-1.5 rounded-lg bg-surface-hover hover:bg-border text-text-muted hover:text-text transition-colors flex items-center gap-1 text-[11px] font-semibold"
          title="Refresh AI Server Status"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
          <span>{isChecking ? 'Checking...' : 'Retry'}</span>
        </button>
      </div>

      {health.isAvailable && health.modelLoaded && health.device === 'cpu' && (
        <div className="mt-2.5 pt-2 border-t border-border/60 text-[10px] text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5 shrink-0" />
          <span>Running on CPU mode. FP32 processing enabled. 4K inference takes ~8-15 seconds per photo.</span>
        </div>
      )}
    </div>
  );
}
