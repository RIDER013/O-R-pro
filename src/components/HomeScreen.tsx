import React from 'react';
import { QrCode, ScanLine, Barcode, History, ArrowRight } from 'lucide-react';
import { ScanItem } from '../types';

interface HomeScreenProps {
  history: ScanItem[];
  onNavigate: (tab: 'scanner' | 'create' | 'history' | 'settings') => void;
  onSelectItem: (item: ScanItem) => void;
}

const timeAgo = (timestamp: number) => {
  const minutes = Math.max(0, Math.floor((Date.now() - timestamp) / 60000));
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? '' : 's'} ago`;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ history, onNavigate, onSelectItem }) => {
  const recentItems = history.slice(0, 2);

  return (
    <div className="space-y-5 pb-28 animate-fade-in">
      <button
        onClick={() => onNavigate('scanner')}
        className="w-full min-h-[395px] rounded-[30px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#101012)] px-6 py-8 flex flex-col items-center justify-center text-center"
      >
        <div className="relative w-32 h-32 mb-7 flex items-center justify-center text-white">
          <ScanLine className="w-32 h-32 stroke-[1.5]" />
          <span className="absolute left-[-30px] right-[-30px] top-1/2 h-px bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_12px_2px_rgba(255,255,255,0.55)]" />
        </div>
        <h2 className="text-[27px] leading-tight font-bold text-white">Scan QR Code</h2>
        <p className="text-[17px] text-[#aaa9ae] mt-3">Point your camera at a QR code</p>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => onNavigate('create')} className="min-h-[225px] rounded-[27px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-4 py-6 flex flex-col items-center justify-center text-center">
          <QrCode className="w-[76px] h-[76px] text-white stroke-[1.8] mb-5" />
          <span className="text-[21px] font-bold text-white">Generate QR</span>
          <span className="text-[14px] text-[#aaa9ae] mt-2">Create your own QR code</span>
        </button>
        <button onClick={() => onNavigate('scanner')} className="min-h-[225px] rounded-[27px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-4 py-6 flex flex-col items-center justify-center text-center">
          <Barcode className="w-[76px] h-[76px] text-white stroke-[1.8] mb-5" />
          <span className="text-[21px] font-bold text-white">Scan Barcode</span>
          <span className="text-[14px] text-[#aaa9ae] mt-2">Scan any barcode</span>
        </button>
      </div>

      <section className="rounded-[27px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-4 py-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <History className="w-8 h-8 text-white" />
            <h3 className="text-[21px] font-bold text-white">Recent History</h3>
          </div>
          <button onClick={() => onNavigate('history')} className="text-[16px] font-semibold text-white flex items-center gap-2">
            View All <ArrowRight className="w-5 h-5" />
          </button>
        </div>
        {recentItems.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-zinc-500">Your recent scans will appear here.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#29292c]">
            {recentItems.map((item) => (
              <button key={item.id} onClick={() => onSelectItem(item)} className="w-full flex items-center gap-4 py-3 text-left">
                <span className="w-[70px] h-[70px] shrink-0 rounded-[18px] bg-[#101012] border border-[#29292c] flex items-center justify-center text-white">
                  {item.type === 'barcode' ? <Barcode className="w-10 h-10" /> : <QrCode className="w-10 h-10" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[18px] font-semibold text-white">{item.type === 'barcode' ? 'Barcode' : 'QR Code'}</span>
                  <span className="block text-[14px] text-[#aaa9ae] mt-1">{timeAgo(item.timestamp)}</span>
                </span>
                <ArrowRight className="w-6 h-6 text-[#aaa9ae]" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
