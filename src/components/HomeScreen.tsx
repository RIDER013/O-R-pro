import React from 'react';
import { Camera, QrCode, ScanLine, ArrowRight, Share2, Copy, ExternalLink, History, Zap, ShieldCheck } from 'lucide-react';
import { ScanItem } from '../types';

interface HomeScreenProps {
  history: ScanItem[];
  onNavigate: (tab: 'scanner' | 'create' | 'history' | 'settings') => void;
  onSelectItem: (item: ScanItem) => void;
  onOpenUrl: (url: string) => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  history,
  onNavigate,
  onSelectItem,
  onOpenUrl,
}) => {
  const recentItems = history.slice(0, 3);

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Hero Banner / Greeting */}
      <div className="relative overflow-hidden bg-gradient-to-br from-zinc-900 via-zinc-900/90 to-emerald-950/40 border border-zinc-800 rounded-2xl p-6 shadow-xl">
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
            <Zap className="w-3.5 h-3.5" />
            <span>RIDER Enterprise Utility</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Scan. Create. Share.
          </h2>
          <p className="text-sm text-zinc-400 max-w-sm">
            Lightning-fast QR code and barcode scanner with offline creation tools and local secure history.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 mt-6 pt-5 border-t border-zinc-800/80">
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3">
            <div className="text-xs text-zinc-400">Total Scans</div>
            <div className="text-xl font-bold text-white mt-0.5">{history.length}</div>
          </div>
          <div className="bg-zinc-950/60 border border-zinc-800/80 rounded-xl p-3">
            <div className="text-xs text-zinc-400">Offline Status</div>
            <div className="text-xl font-bold text-emerald-400 mt-0.5 flex items-center space-x-1">
              <ShieldCheck className="w-5 h-5" />
              <span className="text-sm">Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Scanner Card */}
      <div
        onClick={() => onNavigate('scanner')}
        className="group relative overflow-hidden bg-gradient-to-br from-emerald-950/60 via-zinc-900 to-zinc-900 border-2 border-emerald-500/40 hover:border-emerald-500 rounded-2xl p-6 transition-all shadow-[0_0_30px_rgba(16,185,129,0.15)] cursor-pointer"
      >
        <div className="absolute right-4 top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:scale-125 transition-transform" />
        <div className="relative z-10 flex items-center justify-between">
          <div className="space-y-2">
            <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center text-zinc-950 shadow-[0_0_20px_rgba(16,185,129,0.4)]">
              <Camera className="w-6 h-6 stroke-[2.5]" />
            </div>
            <h3 className="text-xl font-bold text-white tracking-tight">QR & Barcode Scanner</h3>
            <p className="text-xs text-zinc-300 max-w-[220px]">
              Use camera to instantly scan URLs, Wi-Fi, barcodes and contact cards.
            </p>
          </div>
          <div className="flex flex-col items-end justify-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500 group-hover:text-zinc-950 transition-all">
              <ArrowRight className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Dual Quick Cards: Create QR & Barcode */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Create QR Code Card */}
        <div
          onClick={() => onNavigate('create')}
          className="group bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition-all cursor-pointer shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
              <QrCode className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <div>
            <h4 className="font-bold text-white text-base">Generate QR Code</h4>
            <p className="text-xs text-zinc-400 mt-1">
              Create custom QR codes for Wi-Fi, URLs, contacts, email and text instantly.
            </p>
          </div>
        </div>

        {/* Barcode Scanner / History Card */}
        <div
          onClick={() => onNavigate('history')}
          className="group bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-5 transition-all cursor-pointer shadow-lg space-y-4"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 transition-colors">
              <History className="w-5 h-5" />
            </div>
            <ArrowRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
          </div>
          <div>
            <h4 className="font-bold text-white text-base">Scan History</h4>
            <p className="text-xs text-zinc-400 mt-1">
              Access your previous scans, copy details, or export backup data anytime.
            </p>
          </div>
        </div>
      </div>

      {/* Recent Scans Section */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center space-x-2">
            <ScanLine className="w-4 h-4 text-emerald-400" />
            <h3 className="font-bold text-white text-sm">Recent Scans</h3>
          </div>
          <button
            onClick={() => onNavigate('history')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
          >
            View All ({history.length})
          </button>
        </div>

        {recentItems.length === 0 ? (
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800 mx-auto flex items-center justify-center text-zinc-500">
              <Camera className="w-6 h-6" />
            </div>
            <p className="text-sm text-zinc-400">No scans recorded yet.</p>
            <button
              onClick={() => onNavigate('scanner')}
              className="px-4 py-2 bg-emerald-500 text-zinc-950 font-bold text-xs rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
              Start First Scan
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {recentItems.map((item) => (
              <div
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="group bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-xl p-3.5 transition-all cursor-pointer flex items-center justify-between"
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0 text-emerald-400 font-bold text-xs uppercase">
                    {item.type.slice(0, 3)}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{item.title || item.content}</div>
                    <div className="text-[11px] text-zinc-400 font-mono truncate mt-0.5">{item.content}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0 ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(item.content);
                    }}
                    className="p-2 rounded-lg bg-zinc-800/80 text-zinc-400 hover:text-white"
                    title="Copy"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  {item.type === 'url' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenUrl(item.content);
                      }}
                      className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-zinc-950"
                      title="Open URL"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
