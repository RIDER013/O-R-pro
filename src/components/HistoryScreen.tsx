import React, { useState } from 'react';
import { History, Search, Trash2, Copy, ExternalLink, Bookmark, ShieldCheck, Download, AlertTriangle } from 'lucide-react';
import { ScanItem } from '../types';

interface HistoryScreenProps {
  history: ScanItem[];
  onSelectItem: (item: ScanItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenUrl: (url: string) => void;
  view?: 'history' | 'favorites';
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history,
  onSelectItem,
  onDelete,
  onClearAll,
  onToggleFavorite,
  onOpenUrl,
  view = 'history',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'favorites' | 'url' | 'wifi' | 'barcode'>('all');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const filteredHistory = history.filter((item) => {
    const matchesSearch =
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (filterType === 'favorites') return item.isFavorite;
    if (filterType === 'url') return item.type === 'url';
    if (filterType === 'wifi') return item.type === 'wifi';
    if (filterType === 'barcode') return item.type === 'barcode';

    return true;
  });

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(history, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `rider_scanner_history_${Date.now()}.json`);
    dlAnchorElem.click();
  };

  return (
    <div className="space-y-5 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Local Secure Storage</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">{view === 'favorites' ? `Saved Items (${history.length})` : `Scan History (${history.length})`}</h2>
        </div>

        {history.length > 0 && (
          <div className="flex items-center space-x-2">
            <button
              onClick={handleExportJson}
              className="p-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors border border-zinc-700"
              title="Export History JSON"
            >
              <Download className="w-4 h-4 text-emerald-400" />
            </button>
            <button
              onClick={() => setShowClearConfirm(true)}
              className="p-2.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 transition-colors border border-rose-500/20"
              title="Clear All History"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search history by content or title..."
          className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-11 pr-4 py-3 text-sm text-white focus:outline-none focus:border-emerald-500 shadow-lg"
        />
      </div>

      {/* History filters are hidden on the dedicated Saved Items screen. */}
      {view === 'history' && <div className="flex overflow-x-auto space-x-2 pb-1 no-scrollbar">
        {[
          { id: 'all', label: 'All' },
          { id: 'favorites', label: 'Favorites' },
          { id: 'url', label: 'URLs' },
          { id: 'wifi', label: 'Wi-Fi' },
          { id: 'barcode', label: 'Barcodes' },
        ].map((f) => (
          <button
            key={f.id}
            onClick={() => setFilterType(f.id as typeof filterType)}
            className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
              filterType === f.id
                ? 'bg-emerald-500 text-zinc-950 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>}

      {/* History List */}
      {filteredHistory.length === 0 ? (
        <div className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-800 mx-auto flex items-center justify-center text-zinc-500">
            <History className="w-6 h-6" />
          </div>
          <p className="text-sm text-zinc-400">{view === 'favorites' ? 'No saved items yet. Bookmark a scan to save it here.' : 'No matching scan records found.'}</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 hover:border-zinc-700 rounded-2xl p-4 transition-all cursor-pointer space-y-2.5 shadow-md"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-zinc-950 border border-zinc-800 flex items-center justify-center shrink-0 text-emerald-400 font-bold text-xs uppercase shadow-inner">
                    {item.type.slice(0, 3)}
                  </div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-white text-sm truncate">{item.title || item.content}</h4>
                    <div className="text-[11px] text-zinc-400 font-mono truncate mt-0.5">{item.content}</div>
                  </div>
                </div>

                <div className="flex items-center space-x-1 shrink-0 ml-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleFavorite(item.id);
                    }}
                    className={`p-2 rounded-xl transition-colors ${
                      item.isFavorite
                        ? 'text-emerald-400 bg-emerald-500/10 border border-emerald-500/20'
                        : 'text-zinc-500 hover:text-white bg-zinc-800/60'
                    }`}
                    title="Bookmark"
                  >
                    <Bookmark className={`w-4 h-4 ${item.isFavorite ? 'fill-emerald-400' : ''}`} />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(item.id);
                    }}
                    className="p-2 rounded-xl text-zinc-500 hover:text-rose-400 bg-zinc-800/60 hover:bg-rose-500/10 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-zinc-800/60 text-[11px] text-zinc-500">
                <span>{new Date(item.timestamp).toLocaleString()}</span>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      navigator.clipboard.writeText(item.content);
                    }}
                    className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 hover:text-white"
                  >
                    <Copy className="w-3 h-3" />
                    <span>Copy</span>
                  </button>
                  {item.type === 'url' && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenUrl(item.content);
                      }}
                      className="flex items-center space-x-1 px-2.5 py-1 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500 hover:text-zinc-950 font-bold"
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>Open</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4">
            <div className="flex items-center space-x-3 text-rose-400">
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Clear All History</h3>
                <p className="text-xs text-zinc-400">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-xs text-zinc-300">
              Are you sure you want to delete all saved scan records from your device?
            </p>
            <div className="flex space-x-3 pt-2">
              <button
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-medium py-2.5 rounded-xl transition-colors text-sm border border-zinc-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onClearAll();
                  setShowClearConfirm(false);
                }}
                className="flex-1 bg-rose-500 hover:bg-rose-600 text-white font-bold py-2.5 rounded-xl transition-all shadow-[0_0_15px_rgba(244,63,94,0.3)] text-sm"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
