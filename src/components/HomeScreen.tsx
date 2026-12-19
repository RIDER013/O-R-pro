import React from 'react';
import { QrCode, ScanLine, Barcode, History, ChevronRight } from 'lucide-react';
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
    <div className="space-y-4 pb-24 animate-fade-in">
      <button
        onClick={() => onNavigate('scanner')}
        className="w-full h-[180px] rounded-[25px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#101012)] px-5 flex flex-col items-center justify-center text-center"
      >
        <div className="relative w-[82px] h-[82px] mb-3 flex items-center justify-center text-white">
          <ScanLine className="w-[82px] h-[82px] stroke-[1.5]" />
          <span className="absolute left-[-20px] right-[-20px] top-1/2 h-px bg-gradient-to-r from-transparent via-white to-transparent shadow-[0_0_10px_2px_rgba(255,255,255,0.55)]" />
        </div>
        <h2 className="text-[21px] leading-tight font-bold text-white">Scan QR Code</h2>
        <p className="text-[14px] text-[#aaa9ae] mt-1.5">Point your camera at a QR code</p>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => onNavigate('create')} className="h-[122px] rounded-[23px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-2 flex flex-col items-center justify-center text-center">
          <QrCode className="w-[46px] h-[46px] text-white stroke-[1.8] mb-2" />
          <span className="text-[16px] font-bold text-white">Generate QR</span>
          <span className="text-[12px] text-[#aaa9ae] mt-1">Create your own QR code</span>
        </button>
        <button onClick={() => onNavigate('scanner')} className="h-[122px] rounded-[23px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-2 flex flex-col items-center justify-center text-center">
          <Barcode className="w-[46px] h-[46px] text-white stroke-[1.8] mb-2" />
          <span className="text-[16px] font-bold text-white">Scan Barcode</span>
          <span className="text-[12px] text-[#aaa9ae] mt-1">Scan any barcode</span>
        </button>
      </div>

      <section className="rounded-[23px] border border-[#29292c] bg-[linear-gradient(145deg,#19191c,#111113)] px-3 py-3">
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2.5">
            <History className="w-6 h-6 text-white" />
            <h3 className="text-[17px] font-bold text-white">Recent History</h3>
          </div>
          <button onClick={() => onNavigate('history')} className="text-[14px] font-semibold text-white flex items-center gap-1">
            View All <ChevronRight className="w-5 h-5" />
          </button>
        </div>
        {recentItems.length === 0 ? (
          <div className="py-3 text-center">
            <p className="text-[12px] text-zinc-500">No recent scans yet.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#29292c]">
            {recentItems.map((item) => (
              <button key={item.id} onClick={() => onSelectItem(item)} className="w-full flex items-center gap-3 py-2 text-left">
                <span className="w-[48px] h-[48px] shrink-0 rounded-[14px] bg-[#101012] border border-[#29292c] flex items-center justify-center text-white">
                  {item.type === 'barcode' ? <Barcode className="w-7 h-7" /> : <QrCode className="w-7 h-7" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[15px] font-semibold text-white">{item.type === 'barcode' ? 'Barcode' : 'QR Code'}</span>
                  <span className="block text-[12px] text-[#aaa9ae] mt-0.5">{timeAgo(item.timestamp)}</span>
                </span>
                <ChevronRight className="w-5 h-5 text-[#aaa9ae]" />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
