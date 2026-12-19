import React from 'react';
import { Settings, QrCode } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => (
  <header className="bg-black px-5 pt-5 pb-3 flex items-center justify-between">
    <div className="flex items-center gap-3">
      <div className="w-[60px] h-[60px] rounded-[18px] border border-[#303034] bg-[linear-gradient(145deg,#1b1b1e,#0e0e10)] flex items-center justify-center text-white">
        <QrCode className="w-[40px] h-[40px] stroke-[1.8]" />
      </div>
      <div>
        <h1 className="text-[28px] leading-tight font-bold tracking-tight text-white">Q-R Pro</h1>
      </div>
    </div>
    <button onClick={onOpenSettings} className="p-2 text-white" title="Settings" aria-label="Settings">
      <Settings className="w-8 h-8 fill-white stroke-black" />
    </button>
  </header>
);
