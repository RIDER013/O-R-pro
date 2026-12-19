import React from 'react';
import { Settings, QrCode } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => (
  <header className="sticky top-0 z-40 bg-zinc-950/95 backdrop-blur-md px-5 py-5 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-14 h-14 rounded-2xl border border-zinc-800 bg-zinc-900 flex items-center justify-center text-white">
        <QrCode className="w-9 h-9 stroke-[1.8]" />
      </div>
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-white">Q-R Pro</h1>
        <p className="text-sm text-zinc-400">Scan · Generate · Share</p>
      </div>
    </div>
    <button onClick={onOpenSettings} className="p-2 text-white hover:text-zinc-300" title="Settings" aria-label="Settings">
      <Settings className="w-8 h-8" />
    </button>
  </header>
);
