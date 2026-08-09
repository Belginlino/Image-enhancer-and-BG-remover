import React, { useState, useEffect } from 'react';
import { Cpu, Server, AlertTriangle, RefreshCw } from 'lucide-react';
import { checkBackendHealth } from '../../services/backendHealthService';

export function BackendStatusBadge({ onServerStatusChange }) {
  const [health, setHealth] = useState({ isAvailable: false, device: 'checking', modelLoaded: false });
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
    const interval = setInterval(fetchHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center justify-between p-3 bg-surface border border-border rounded-xl text-xs shadow-sm">
      <div className="flex items-center gap-2">
        <Server className={`w-4 h-4 ${health.isAvailable ? 'text-emerald-500' : 'text-rose-500'}`} />
        <div>
          <div className="font-extrabold text-text flex items-center gap-1.5">
            <span>Python Real-ESRGAN AI Server</span>
            <span className={`w-2 h-2 rounded-full ${health.isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
          </div>
          <span className="text-[10px] text-text-muted">
            {health.isAvailable ? `Online • Device: ${health.device.toUpperCase()}` : 'Offline • Start Python Server'}
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={fetchHealth}
        disabled={isChecking}
        className="p-1.5 rounded-lg bg-surface-hover hover:bg-border text-text-muted hover:text-text transition-colors"
        title="Check Server Status"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${isChecking ? 'animate-spin' : ''}`} />
      </button>
    </div>
  );
}
