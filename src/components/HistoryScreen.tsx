import { filePrefix } from '../config';
import React, { useRef, useState } from 'react';
import { History, Search, Trash2, Copy, ExternalLink, Bookmark, Download, AlertTriangle } from 'lucide-react';
import { ScanItem } from '../types';
import { saveAndShareFile } from '../utils/native';

interface HistoryScreenProps {
  history: ScanItem[];
  onSelectItem: (item: ScanItem) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onToggleFavorite: (id: string) => void;
  onOpenUrl: (url: string) => void;
  onImportHistory: (backup: unknown) => { imported: number; skipped: number };
  view?: 'history' | 'favorites';
}

export const HistoryScreen: React.FC<HistoryScreenProps> = ({
  history, onSelectItem, onDelete, onClearAll, onToggleFavorite, onOpenUrl, onImportHistory, view = 'history',
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'favorites' | 'url' | 'wifi' | 'barcode' | 'upi'>('all');
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [importMessage, setImportMessage] = useState('');
  const [exportMessage, setExportMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.title && item.title.toLowerCase().includes(searchQuery.toLowerCase()));
    if (!matchesSearch) return false;
    if (filterType === 'favorites') return item.isFavorite;
    if (filterType === 'url') return item.type === 'url';
    if (filterType === 'wifi') return item.type === 'wifi';
    if (filterType === 'barcode') return item.type === 'barcode';
    if (filterType === 'upi') return item.type === 'upi';
    return true;
  });

  const handleExportJson = async () => {
    try {
      await saveAndShareFile({
        fileName: filePrefix + '-history-' + Date.now() + '.json',
        base64OrText: JSON.stringify(history, null, 2),
        mimeType: 'application/json',
        isBase64: false,
        dialogTitle: 'Export Q-R Pro history',
      });
      setExportMessage('Backup ready to share.');
    } catch (error) {
      console.error('History export failed:', error);
      setExportMessage('Could not export backup. Please try again.');
    }
  };

  const handleImportFile = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const backup: unknown = JSON.parse(await file.text());
      if (!Array.isArray(backup)) throw new Error('Invalid Q-R Pro backup file.');
      if (!window.confirm('Restore this backup? Your current history will be kept. Duplicate or invalid entries will be skipped.')) return;
      const result = onImportHistory(backup);
      setImportMessage(`Imported ${result.imported}; skipped ${result.skipped}.`);
    } catch (error) {
      setImportMessage(error instanceof Error ? error.message : 'Could not restore this backup.');
    }
  };

  return (
    <div className="space-y-3 pb-20 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">{view === 'favorites' ? `Saved (${history.length})` : `History (${history.length})`}</h2>
        <div className="flex gap-2">
          <input ref={fileInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />
          <button onClick={() => fileInputRef.current?.click()} aria-label="Restore backup" className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-zinc-300"><History className="h-4 w-4" /></button>
          {history.length > 0 && <><button onClick={handleExportJson} aria-label="Export backup" className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-zinc-300"><Download className="h-4 w-4" /></button>
          <button onClick={() => setShowClearConfirm(true)} aria-label="Clear all" className="rounded-lg border border-zinc-700 bg-zinc-900 p-2 text-zinc-300"><Trash2 className="h-4 w-4" /></button></>}
        </div>
      </div>

      {importMessage && <p role="status" className="text-xs text-zinc-400">{importMessage}</p>}
      {exportMessage && <p role="status" className="text-xs text-zinc-400">{exportMessage}</p>}

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
        <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..." className="w-full rounded-xl border border-zinc-800 bg-zinc-900 py-2.5 pl-9 pr-3 text-sm text-white focus:outline-none focus:border-zinc-500" />
      </div>

      {view === 'history' && <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'all', label: 'All' }, { id: 'favorites', label: 'Saved' },
          { id: 'url', label: 'URLs' }, { id: 'wifi', label: 'Wi-Fi' }, { id: 'barcode', label: 'Barcodes' }, { id: 'upi', label: 'UPI' },
        ].map((f) => <button key={f.id} onClick={() => setFilterType(f.id as typeof filterType)}
          className={`whitespace-nowrap rounded-lg border px-3 py-1.5 text-xs font-medium ${filterType === f.id ? 'border-white bg-white text-black' : 'border-zinc-800 bg-zinc-900 text-zinc-400'}`}>{f.label}</button>)}
      </div>}

      {filteredHistory.length === 0 ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-7 text-center">
          <History className="mx-auto mb-2 h-6 w-6 text-zinc-500" />
          <p className="text-xs text-zinc-400">{view === 'favorites' ? 'No saved items yet.' : 'No records found.'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filteredHistory.map((item) => (
            <div key={item.id} onClick={() => onSelectItem(item)}
              className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900 p-3 transition-colors hover:border-zinc-600">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-zinc-800 bg-black text-[10px] font-semibold uppercase text-zinc-300">{item.type.slice(0, 3)}</div>
                  <div className="min-w-0">
                    <h4 className="truncate text-sm font-medium text-white">{item.title || item.content}</h4>
                    <p className="truncate text-[11px] text-zinc-500">{item.content}</p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <button onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                    aria-label="Save item" className={`rounded-lg border p-1.5 ${item.isFavorite ? 'border-white text-white' : 'border-zinc-700 text-zinc-500'}`}>
                    <Bookmark className={`h-4 w-4 ${item.isFavorite ? 'fill-current' : ''}`} />
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); onDelete(item.id); }}
                    aria-label="Delete item" className="rounded-lg border border-zinc-700 p-1.5 text-zinc-500">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-zinc-800 pt-2 text-[10px] text-zinc-500">
                <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                <div className="flex gap-1.5">
                  <button onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(item.content); }}
                    className="flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[10px] text-zinc-300"><Copy className="h-3 w-3" />Copy</button>
                  {item.type === 'url' && <button onClick={(e) => { e.stopPropagation(); onOpenUrl(item.content.toLowerCase().startsWith('www.') ? 'https://' + item.content : item.content); }}
                    className="flex items-center gap-1 rounded-md bg-zinc-800 px-2 py-1 text-[10px] text-zinc-300"><ExternalLink className="h-3 w-3" />Open</button>}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showClearConfirm && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
        <div className="w-full max-w-sm space-y-4 rounded-2xl border border-zinc-700 bg-zinc-900 p-5">
          <div className="flex items-center gap-2 text-white"><AlertTriangle className="h-5 w-5" /><h3 className="font-semibold">Clear all history?</h3></div>
          <p className="text-xs text-zinc-400">This cannot be undone.</p>
          <div className="flex gap-2">
            <button onClick={() => setShowClearConfirm(false)} className="flex-1 rounded-lg border border-zinc-700 py-2 text-sm text-zinc-300">Cancel</button>
            <button onClick={() => { onClearAll(); setShowClearConfirm(false); }} className="flex-1 rounded-lg border border-white bg-white py-2 text-sm font-semibold text-black">Clear</button>
          </div>
        </div>
      </div>}
    </div>
  );
};
