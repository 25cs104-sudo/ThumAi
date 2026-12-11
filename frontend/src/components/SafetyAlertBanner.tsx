import React, { useState } from 'react';
import { AlertTriangle, ShieldCheck, X, Activity } from 'lucide-react';

export const SafetyAlertBanner: React.FC = () => {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="bg-amber-950/90 text-amber-100 border-b border-amber-800 px-4 py-2.5 text-xs sm:text-sm">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 flex-1 min-w-0">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500/20 text-amber-400">
            <AlertTriangle className="h-3.5 w-3.5" />
          </span>
          <p className="truncate">
            <strong className="font-semibold text-amber-200">AI Hazard & Biomedical Protocol:</strong> Generic vision models cannot confirm safety. Hospital biomedical waste must be routed through authorized clinical disposal manifests.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-flex items-center gap-1 text-[11px] bg-amber-900/60 text-amber-300 px-2 py-0.5 rounded border border-amber-700/50">
            <Activity className="h-3 w-3" /> Zero-Compromise Safety
          </span>
          <button
            onClick={() => setDismissed(true)}
            className="text-amber-400 hover:text-white p-1 rounded hover:bg-amber-800/50 transition-colors"
            title="Dismiss notice"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
