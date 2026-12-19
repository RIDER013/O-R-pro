import React from 'react';
import { ExternalLink, ShieldAlert, X } from 'lucide-react';

interface ExternalLinkModalProps {
  url: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ExternalLinkModal: React.FC<ExternalLinkModalProps> = ({
  url,
  onConfirm,
  onCancel,
}) => {
  if (!url) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center space-x-2.5 text-amber-400">
            <ShieldAlert className="w-5 h-5" />
            <h3 className="text-base font-bold text-white">Open External Link</h3>
          </div>
          <button onClick={onCancel} className="text-zinc-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <p className="text-sm text-zinc-300">
            You are about to leave <strong className="text-white">Q-R Scanner Pro</strong> and open the following external URL:
          </p>
          <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800/80 font-mono text-xs text-emerald-400 break-all">
            {url}
          </div>
          <p className="text-xs text-zinc-500">
            Make sure you trust this website before proceeding.
          </p>
        </div>

        <div className="px-5 py-3.5 bg-zinc-950/80 border-t border-zinc-800 flex space-x-3">
          <button
            onClick={onCancel}
            className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-2.5 rounded-xl transition-colors text-sm border border-zinc-700"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 flex items-center justify-center space-x-1.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold py-2.5 rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.2)] text-sm"
          >
            <ExternalLink className="w-4 h-4" />
            <span>Proceed</span>
          </button>
        </div>
      </div>
    </div>
  );
};
