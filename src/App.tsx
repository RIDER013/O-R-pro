import React, { useState, useEffect } from 'react';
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
import {
  getSavedHistory,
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

  // Load history on mount
  useEffect(() => {
    setHistory(getSavedHistory());
  }, []);

  const handleScanSuccess = (itemData: Omit<ScanItem, 'id' | 'timestamp'>) => {
    const newItem = saveHistoryItem(itemData);
    setHistory(getSavedHistory());
    setSelectedScanItem(newItem);
    setActiveTab('home');
  };

  const handleDeleteItem = (id: string) => {
    const updated = deleteHistoryItem(id);
    setHistory(updated);
  };

  const handleClearAllHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleToggleFavorite = (id: string) => {
    const updated = toggleFavoriteItem(id);
    setHistory(updated);
    if (selectedScanItem && selectedScanItem.id === id) {
      const updatedItem = updated.find((i) => i.id === id);
      if (updatedItem) setSelectedScanItem(updatedItem);
    }
  };

  const handleOpenUrlRequest = (url: string) => {
    setExternalUrlModal(url);
  };

  const handleConfirmOpenUrl = () => {
    if (externalUrlModal) {
      window.open(externalUrlModal, '_blank', 'noopener,noreferrer');
      setExternalUrlModal(null);
    }
  };

  const handleUpdateSettings = (newSettings: AppSettings) => {
    setSettings(newSettings);
    saveSettings(newSettings);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans selection:bg-emerald-500 selection:text-zinc-950 antialiased flex flex-col items-center">
      {/* Outer Phone Wrapper Container for Professional Android Feel */}
      <div className="w-full max-w-md min-h-screen bg-zinc-950 flex flex-col relative shadow-[0_0_50px_rgba(0,0,0,0.8)] border-x border-zinc-900">
        
        {/* Header */}
        <Header onOpenSettings={() => setActiveTab('settings')} />

        {/* Main Content Area */}
        <main className="flex-1 px-4 pt-4 overflow-y-auto">
          {activeTab === 'home' && (
            <HomeScreen
              history={history}
              onNavigate={(tab) => setActiveTab(tab)}
              onSelectItem={(item) => setSelectedScanItem(item)}
              onOpenUrl={handleOpenUrlRequest}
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
            />
          )}

          {activeTab === 'settings' && (
            <SettingsScreen
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <BottomNav activeTab={activeTab} onChangeTab={(tab) => setActiveTab(tab)} />

        {/* Modals */}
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
