import React from 'react';
import { Settings, QrCode } from 'lucide-react';

interface HeaderProps {
  onOpenSettings: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenSettings }) => (
  <header className="bg-black px-5 pt-7 pb-4 flex items-center justify-between">
    <div className="flex items-center gap-4">
      <div className="w-[76px] h-[76px] rounded-[22px] border border-[#303034] bg-[linear-gradient(145deg,#1b1b1e,#0e0e10)] flex items-center justify-center text-white">
        <QrCode className="w-[52px] h-[52px] stroke-[1.8]" />
      </div>
      <div>
        <h1 className="text-[34px] leading-tight font-bold tracking-tight text-white">Q-R Pro</h1>
        <p className="text-[17px] text-[#aaa9ae] mt-1">Scan · Generate · Share</p>
      </div>
    </div>
    <button onClick={onOpenSettings} className="p-2 text-white" title="Settings" aria-label="Settings">
      <Settings className="w-9 h-9 fill-white stroke-black" />
    </button>
  </header>
);
