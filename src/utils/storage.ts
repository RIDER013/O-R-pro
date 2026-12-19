import { ScanItem, AppSettings } from '../types';

const HISTORY_KEY = 'rider_qr_history_v1';
const SETTINGS_KEY = 'rider_qr_settings_v1';
const FAVORITES_KEY = 'rider_qr_favorites_v1';

export const defaultSettings: AppSettings = {
  soundEnabled: true,
  vibrateEnabled: true,
  autoOpenUrls: false,
  saveHistory: true,
  neonAccentColor: 'monochrome',
};

export const getSavedHistory = (): ScanItem[] => {
  try {
    const data = localStorage.getItem(HISTORY_KEY);
    if (!data) {
      const emptyHistory: ScanItem[] = [];
      localStorage.setItem(HISTORY_KEY, JSON.stringify(emptyHistory));
      return emptyHistory;
    }
    const savedItems: ScanItem[] = JSON.parse(data);
    // Remove the three sample records created by the old demo seed.
    const cleanItems = savedItems.filter((item) => !['1', '2', '3'].includes(item.id));
    if (cleanItems.length !== savedItems.length) {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(cleanItems));
    }
    return cleanItems;
  } catch (e) {
    console.error('Error loading history', e);
    return [];
  }
};

export const saveHistoryItem = (item: Omit<ScanItem, 'id' | 'timestamp'>): ScanItem => {
  const history = getSavedHistory();
  const newItem: ScanItem = {
    ...item,
    id: Math.random().toString(36).substring(2, 9),
    timestamp: Date.now(),
  };
  const updated = [newItem, ...history];
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving history', e);
  }
  return newItem;
};

export const deleteHistoryItem = (id: string): ScanItem[] => {
  const history = getSavedHistory();
  const updated = history.filter((i) => i.id !== id);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error deleting history item', e);
  }
  return updated;
};

export const clearHistory = (): void => {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify([]));
  } catch (e) {
    console.error('Error clearing history', e);
  }
};

export const toggleFavoriteItem = (id: string): ScanItem[] => {
  const history = getSavedHistory();
  const updated = history.map((item) => (item.id === id ? { ...item, isFavorite: !item.isFavorite } : item));
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error toggling favorite', e);
  }
  return updated;
};

export const getSavedSettings = (): AppSettings => {
  try {
    const data = localStorage.getItem(SETTINGS_KEY);
    if (!data) return defaultSettings;
    return { ...defaultSettings, ...JSON.parse(data) };
  } catch (e) {
    return defaultSettings;
  }
};

export const saveSettings = (settings: AppSettings): void => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving settings', e);
  }
};

export const playBeepSound = (enabled: boolean) => {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.15);
  } catch (e) {}
};

export const triggerVibration = (enabled: boolean) => {
  if (!enabled) return;
  try {
    if (navigator && typeof navigator.vibrate === 'function') navigator.vibrate(100);
  } catch (e) {}
};
