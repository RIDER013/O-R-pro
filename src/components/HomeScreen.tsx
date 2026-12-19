import React from 'react';
import { Camera, QrCode, ScanLine, ArrowRight, Copy, ExternalLink, History, Barcode } from 'lucide-react';
import { ScanItem } from '../types';

interface HomeScreenProps {
  history: ScanItem[];
  onNavigate: (tab: 'scanner' | 'create' | 'history' | 'settings') => void;
  onSelectItem: (item: ScanItem) => void;
  onOpenUrl: (url: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({ history, onNavigate, onSelectItem, onOpenUrl }) => {
  const recentItems = history.slice(0, 2);

  return (
    <div className="space-y-5 pb-24 animate-fade-in">
      <button
        onClick={() => onNavigate('scanner')}
        className="w-full min-h-[250px] rounded-[28px] border border-zinc-800 bg-gradient-to-b from-zinc-900 to-zinc-950 px-6 py-8 flex flex-col items-center justify-center text-center transition-colors hover:border-zinc-700"
      >
        <div className="w-24 h-24 mb-5 rounded-3xl border border-zinc-700 bg-zinc-950 flex items-center justify-center text-white">
          <ScanLine className="w-14 h-14 stroke-[1.6]" />
        </div>
        <h2 className="text-2xl font-bold text-white">Scan QR Code</h2>
        <p className="text-sm text-zinc-400 mt-2">Point your camera at a QR code</p>
        <span className="mt-5 rounded-full bg-white text-zinc-950 px-8 py-3 font-semibold flex items-center gap-2">
          <Camera className="w-5 h-5" /> Open Camera
        </span>
      </button>

      <div className="grid grid-cols-2 gap-3">
        <button onClick={() => onNavigate('create')} className="min-h-[170px] rounded-[24px] border border-zinc-800 bg-zinc-900/80 p-5 text-left flex flex-col justify-between hover:bg-zinc-800/80 transition-colors">
          <QrCode className="w-12 h-12 text-white stroke-[1.7]" />
          <span>
            <span className="block text-lg font-bold text-white">Generate QR</span>
            <span className="block text-xs text-zinc-400 mt-1">Create your own QR code</span>
          </span>
        </button>
        <button onClick={() => onNavigate('scanner')} className="min-h-[170px] rounded-[24px] border border-zinc-800 bg-zinc-900/80 p-5 text-left flex flex-col justify-between hover:bg-zinc-800/80 transition-colors">
          <Barcode className="w-12 h-12 text-white stroke-[1.7]" />
          <span>
            <span className="block text-lg font-bold text-white">Scan Barcode</span>
            <span className="block text-xs text-zinc-400 mt-1">Open the scanner</span>
          </span>
        </button>
      </div>

      <section className="rounded-[24px] border border-zinc-800 bg-zinc-900/70 p-4">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-3">
            <History className="w-7 h-7 text-white" />
            <h3 className="text-lg font-bold text-white">Recent History</h3>
          </div>
          <button onClick={() => onNavigate('history')} className="text-sm font-semibold text-white flex items-center gap-1">
            View All <ArrowRight className="w-4 h-4" />
          </button>
        </div>
        {recentItems.length === 0 ? (
          <div className="py-8 text-center">
            <p className="text-sm text-zinc-400">No scans yet</p>
            <button onClick={() => onNavigate('scanner')} className="mt-3 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-zinc-950">Start Scanning</button>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800">
            {recentItems.map((item) => (
              <button key={item.id} onClick={() => onSelectItem(item)} className="w-full flex items-center gap-3 py-3 text-left">
                <span className="w-12 h-12 shrink-0 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center text-white">
                  {item.type === 'url' ? <QrCode className="w-7 h-7" /> : <ScanLine className="w-7 h-7" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold text-white">{item.title || item.type}</span>
                  <span className="block truncate text-xs text-zinc-400 mt-1">{item.content}</span>
                </span>
                <ArrowRight className="w-5 h-5 text-zinc-500" />
                <span className="sr-only">Open scan details</span>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
