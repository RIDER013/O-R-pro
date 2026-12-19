import React from 'react';
import { Home, Camera, QrCode, History, Settings } from 'lucide-react';

export type TabType = 'home' | 'scanner' | 'create' | 'history' | 'settings';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab }) => {
  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'scanner' as TabType, label: 'Scan', icon: Camera },
    { id: 'create' as TabType, label: 'Create', icon: QrCode },
    { id: 'history' as TabType, label: 'History', icon: History },
    { id: 'settings' as TabType, label: 'Settings', icon: Settings },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 mx-auto max-w-md border-t border-zinc-800 bg-zinc-950/95 px-2 py-3 backdrop-blur-lg">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button key={id} onClick={() => onChangeTab(id)} className={`flex min-w-0 flex-col items-center gap-1 rounded-xl px-2 py-1 transition-colors ${active ? 'text-white' : 'text-zinc-500 hover:text-zinc-300'}`}>
              <Icon className={`h-6 w-6 ${active ? 'stroke-[2.4]' : 'stroke-[1.7]'}`} />
              <span className={`text-[11px] ${active ? 'font-bold' : 'font-medium'}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
