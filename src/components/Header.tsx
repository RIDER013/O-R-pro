import React from 'react';
import { ShieldCheck, Zap } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => {
  return (
    <header className="sticky top-0 z-40 bg-zinc-950/90 backdrop-blur-md border-b border-zinc-800/80 px-4 py-3 flex items-center justify-between">
      <div className="flex items-center space-x-3">
        {/* RIDER Logo Badge */}
        <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-zinc-950 font-black shadow-[0_0_20px_rgba(16,185,129,0.3)]">
          <span className="text-lg tracking-tighter">R</span>
          <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-zinc-950 rounded-full flex items-center justify-center">
            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
          </div>
        </div>

        <div>
          <div className="flex items-center space-x-1.5">
            <h1 className="text-base font-bold text-white tracking-tight">Q-R Scanner Pro</h1>
            <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              RIDER
            </span>
          </div>
          <p className="text-xs text-zinc-400 tracking-wide">Scan. Create. Share.</p>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <div className="hidden sm:flex items-center space-x-1 text-xs text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Offline Ready</span>
        </div>

        <button
          onClick={onOpenSettings}
          className="p-2 rounded-xl bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700 transition-colors"
          title="Settings"
        >
          <Zap className="w-5 h-5 text-emerald-400" />
        </button>
      </div>
    </header>
  );
};
