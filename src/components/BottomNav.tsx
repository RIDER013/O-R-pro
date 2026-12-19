import React from 'react';
import { Home, History, Star, Info } from 'lucide-react';

export type TabType = 'home' | 'scanner' | 'create' | 'history' | 'settings' | 'favorites' | 'about';

interface BottomNavProps {
  activeTab: TabType;
  onChangeTab: (tab: TabType) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChangeTab }) => {
  const tabs = [
    { id: 'home' as TabType, label: 'Home', icon: Home },
    { id: 'history' as TabType, label: 'History', icon: History },
    { id: 'favorites' as TabType, label: 'Favorites', icon: Star },
    { id: 'about' as TabType, label: 'About', icon: Info },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 mx-auto w-full max-w-md border-t border-[#29292c] bg-[#09090a] px-3 pt-2 pb-3">
      <div className="flex items-center justify-around">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button key={id} onClick={() => onChangeTab(id)}
              className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 py-0.5 ${active ? 'text-white' : 'text-[#929197]'}`}>
              <Icon className={`h-6 w-6 ${active ? 'fill-white stroke-black' : 'stroke-[1.8]'}`} />
              <span className={`text-[11px] ${active ? 'font-semibold' : 'font-medium'}`}>{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
