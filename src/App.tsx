import { appName, developerName } from './config';
import React, { useState, useEffect } from 'react';
import { Info } from 'lucide-react';
import { App as CapacitorApp } from '@capacitor/app';
import { Header } from './components/Header';
import { BottomNav, TabType } from './components/BottomNav';
import { HomeScreen } from './components/HomeScreen';
import { ScannerScreen } from './components/ScannerScreen';
import { CreateScreen } from './components/CreateScreen';
import { HistoryScreen } from './components/HistoryScreen';
import { SettingsScreen } from './components/SettingsScreen';
import { ScanResultModal } from './components/ScanResultModal';
import { ExternalLinkModal } from './components/ExternalLinkModal';
import { ScanItem, AppSettings } from './types';
import { openExternalUrl } from './utils/native';
import {
  getSavedHistory,
  importHistoryBackup,
  saveHistoryItem,
  deleteHistoryItem,
  clearHistory,
  toggleFavoriteItem,
  getSavedSettings,
  saveSettings,
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabType>('home');
  const [history, setHistory] = useState<ScanItem[]>([]);
  const [settings, setSettings] = useState<AppSettings>(getSavedSettings());
  const [selectedScanItem, setSelectedScanItem] = useState<ScanItem | null>(null);
  const [externalUrlModal, setExternalUrlModal] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let appUrlListener: { remove: () => Promise<void> } | undefined;
    const openScannerFromTile = (url?: string | null) => {
      if (url?.startsWith('qrpro://scan')) setActiveTab('scanner');
    };

    CapacitorApp.getLaunchUrl()
      .then((launch) => {
        if (active) openScannerFromTile(launch?.url);
      })
      .catch((error) => console.warn('Could not read launch URL:', error));

    CapacitorApp.addListener('appUrlOpen', ({ url }) => {
      openScannerFromTile(url);
    }).then((listener) => {
      if (active) appUrlListener = listener;
      else void listener.remove();
    }).catch((error) => console.warn('Could not register app URL listener:', error));

    return () => {
      active = false;
      if (appUrlListener) void appUrlListener.remove();
    };
  }, []);

  useEffect(() => {
    setHistory(getSavedHistory());
  }, []);

  const handleScanSuccess = (itemData: Omit<ScanItem, 'id' | 'timestamp'>) => {
    if (settings.saveHistory) {
      const newItem = saveHistoryItem(itemData);
      setHistory(getSavedHistory());
      setSelectedScanItem(newItem);
    } else {
      setSelectedScanItem({ ...itemData, id: 'current-scan', timestamp: Date.now() });
    }
    setActiveTab('home');
  };

  const handleDeleteItem = (id: string) => setHistory(deleteHistoryItem(id));

  const handleImportHistory = (backup: unknown) => {
    const result = importHistoryBackup(backup);
    setHistory(result.history);
    return { imported: result.imported, skipped: result.skipped };
  };

  const handleClearAllHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleToggleFavorite = (id: string) => {
    const updated = toggleFavoriteItem(id);
    setHistory(updated);
    if (selectedScanItem?.id === id) {
      const updatedItem = updated.find((i) => i.id === id);
      if (updatedItem) setSelectedScanItem(updatedItem);
    }
  };

  const handleOpenUrlRequest = (url: string) => setExternalUrlModal(url);

  const handleConfirmOpenUrl = async () => {
    if (!externalUrlModal) return;
    try {
      await openExternalUrl(externalUrlModal);
      setExternalUrlModal(null);
    } catch (error) {
      console.error('Could not open external URL:', error);
    }
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  const favoriteItems = history.filter((item) => item.isFavorite);

  return (
    <div data-theme={settings.darkMode ? "dark" : "light"} className="app-theme min-h-screen bg-black text-zinc-100 font-sans antialiased flex flex-col items-center">
      <div className="w-full max-w-md min-h-screen bg-black flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.8)]">
        <Header onOpenSettings={() => setActiveTab('settings')} />
        <main className="flex-1 px-4 pt-3 overflow-y-auto">
          {activeTab === 'home' && (
            <HomeScreen
              history={history}
              onNavigate={(tab) => setActiveTab(tab)}
              onSelectItem={(item) => setSelectedScanItem(item)}
            />
          )}
          {activeTab === 'scanner' && (
            <ScannerScreen
              onScanSuccess={handleScanSuccess}
              soundEnabled={settings.soundEnabled}
              vibrateEnabled={settings.vibrateEnabled}
            />
          )}
          {activeTab === 'create' && <CreateScreen />}
          {activeTab === 'history' && (
            <HistoryScreen
              history={history}
              onSelectItem={(item) => setSelectedScanItem(item)}
              onDelete={handleDeleteItem}
              onClearAll={handleClearAllHistory}
              onToggleFavorite={handleToggleFavorite}
              onOpenUrl={handleOpenUrlRequest}
              onImportHistory={handleImportHistory}
            />
          )}
          {activeTab === 'favorites' && (
            <HistoryScreen
              history={favoriteItems}
              view="favorites"
              onSelectItem={(item) => setSelectedScanItem(item)}
              onDelete={handleDeleteItem}
              onClearAll={handleClearAllHistory}
              onToggleFavorite={handleToggleFavorite}
              onOpenUrl={handleOpenUrlRequest}
              onImportHistory={handleImportHistory}
            />
          )}
          {activeTab === 'settings' && (
            <SettingsScreen settings={settings} onUpdateSettings={handleUpdateSettings} />
          )}
          {activeTab === 'about' && (
            <section className="mt-6 rounded-[27px] border border-[#29292c] bg-[#151517] p-6 text-center">
              <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-[#303034] bg-black text-white">
                <Info className="h-12 w-12" />
              </div>
              <h2 className="text-2xl font-bold text-white">{appName}</h2>
              <p className="mt-2 text-sm text-zinc-400">Scan · Generate · Share</p>
              <p className="mt-5 text-sm font-semibold text-white">Privacy &amp; Your Trust</p>
              <div className="mt-3 space-y-3 text-left text-xs leading-relaxed text-zinc-400">
                <p>At Q-R Pro, your privacy matters to us. We believe that scanning a QR code or barcode should be simple, safe and private.</p>
                <p>Q-R Pro is designed to work directly on your device. Your scanned information, generated QR codes and saved history remain in your device's local storage. We do not require you to create an account or share personal information with us to use the app.</p>
                <ul className="list-disc space-y-2 pl-5">
                  <li><span className="font-semibold text-zinc-300">No Login Required:</span> Use Q-R Pro without creating an account.</li>
                  <li><span className="font-semibold text-zinc-300">Camera Privacy:</span> Camera access is used for scanning QR codes and barcodes.</li>
                  <li><span className="font-semibold text-zinc-300">Local Storage:</span> Your scan history and saved items stay on your device.</li>
                  <li><span className="font-semibold text-zinc-300">Offline Experience:</span> Core scanning and QR generation features work without an internet connection.</li>
                  <li><span className="font-semibold text-zinc-300">Your Control:</span> You can manage or delete your saved scan history whenever you want.</li>
                </ul>
                <p>We want you to feel confident every time you use Q-R Pro.</p>
              </div>
              <p className="mt-5 text-sm font-semibold text-white">You Happy, RIDER Happy! ❤️</p>
              <p className="mt-2 text-xs text-zinc-400">Thank you for choosing Q-R Pro and being part of the RIDER family.</p>
              <p className="mt-3 text-[11px] text-zinc-500">Scan Smart. Stay Safe. Stay Private.</p>
              <p className="mt-5 text-xs text-zinc-500">— Team RIDER</p>
            </section>
          )}
        </main>
        <BottomNav activeTab={activeTab} onChangeTab={(tab) => setActiveTab(tab)} />
        <ScanResultModal
          item={selectedScanItem}
          onClose={() => setSelectedScanItem(null)}
          onOpenUrl={handleOpenUrlRequest}
          onToggleFavorite={handleToggleFavorite}
        />
        <ExternalLinkModal
          url={externalUrlModal}
          onConfirm={handleConfirmOpenUrl}
          onCancel={() => setExternalUrlModal(null)}
        />
      </div>
    </div>
  );
}
