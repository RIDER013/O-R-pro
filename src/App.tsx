import { appName, developerName } from './config';
import React, { useState, useEffect } from 'react';
import { Info } from 'lucide-react';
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
    <div className="min-h-screen bg-black text-zinc-100 font-sans antialiased flex flex-col items-center">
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
              <div className="mt-3 space-y-2 text-left text-xs leading-relaxed text-zinc-400">
                <p>Q-R Pro is designed to keep your scans private. QR codes are processed on your device, and no account or login is required.</p>
                <p>Your scan history and app settings are stored locally on this device. Q-R Pro does not send your scan contents to RIDER servers.</p>
                <p>Camera access is used only while you are scanning. Core scanning and QR generation features are designed to work offline.</p>
                <p>If you choose to share or export a QR code, you control where that file is sent or saved.</p>
              </div>
              <p className="mt-5 text-sm font-semibold text-white">You Happy, RIDER Happy!</p>
              <p className="mt-2 text-xs text-zinc-400">Thank you for choosing Q-R Pro and being part of the RIDER community.</p>
              <p className="mt-3 text-[11px] text-zinc-500">Scan Smart. Stay Safe. Stay Private.</p>
              <p className="mt-5 text-xs text-zinc-500">{developerName}</p>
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
