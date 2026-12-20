import { appName } from '../config';
import React from 'react';
import { Settings, QrCode } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => (
  <header className="bg-black px-4 pt-3 pb-2 flex items-center justify-between">
    <div className="flex items-center gap-2.5">
      <div className="w-[52px] h-[52px] rounded-[16px] border border-[#303034] bg-[linear-gradient(145deg,#1b1b1e,#0e0e10)] flex items-center justify-center text-white">
        <QrCode className="w-[34px] h-[34px] stroke-[1.8]" />
      </div>
      <div>
        <h1 className="text-[25px] leading-tight font-bold tracking-tight text-white"><span>Q-</span><span className="relative inline-block"><span aria-hidden="true" className="absolute left-1/2 -top-[17px] -translate-x-1/2 text-[17px] leading-none">🎀</span>R</span><span> Pro</span></h1>
      </div>
    </div>
    <button onClick={onOpenSettings} className="p-1.5 text-white" title="Settings" aria-label="Settings">
      <Settings className="w-7 h-7 fill-white stroke-black" />
    </button>
  </header>
);
