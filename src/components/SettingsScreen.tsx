import { appName, developerName } from '../config';
import React from 'react';
import { Volume2, Vibrate, Camera, Lock, History } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ settings, onUpdateSettings }) => {
  const toggleSound = () => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  const toggleVibrate = () => onUpdateSettings({ ...settings, vibrateEnabled: !settings.vibrateEnabled });
  const toggleSaveHistory = () => onUpdateSettings({ ...settings, saveHistory: !settings.saveHistory });

  return (
    <div className="space-y-3 pb-20 animate-fade-in">
      <h2 className="text-lg font-semibold text-white">Settings</h2>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Scan feedback</h3>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <Volume2 className="h-5 w-5 text-white" />
            <span className="text-sm text-white">Sound</span>
          </div>
          <button type="button" role="switch" aria-checked={settings.soundEnabled} aria-label="Sound"
            onClick={toggleSound}
            className={`relative h-7 w-12 rounded-full border-2 border-white p-0.5 transition-colors ${settings.soundEnabled ? 'bg-white' : 'bg-zinc-900'}`}>
            <span className={`block h-4 w-4 rounded-full transition-transform ${settings.soundEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'}`} />
          </button>
        </div>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <Vibrate className="h-5 w-5 text-white" />
            <span className="text-sm text-white">Vibration</span>
          </div>
          <button type="button" role="switch" aria-checked={settings.vibrateEnabled} aria-label="Vibration"
            onClick={toggleVibrate}
            className={`relative h-7 w-12 rounded-full border-2 border-white p-0.5 transition-colors ${settings.vibrateEnabled ? 'bg-white' : 'bg-zinc-900'}`}>
            <span className={`block h-4 w-4 rounded-full transition-transform ${settings.vibrateEnabled ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'}`} />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <div className="flex items-center gap-3">
          <History className="h-5 w-5 text-white" />
          <span className="text-sm text-white">Save scan history</span>
          <button type="button" role="switch" aria-checked={settings.saveHistory} aria-label="Save scan history"
            onClick={toggleSaveHistory}
            className={`ml-auto relative h-7 w-12 rounded-full border-2 border-white p-0.5 transition-colors ${settings.saveHistory ? 'bg-white' : 'bg-zinc-900'}`}>
            <span className={`block h-4 w-4 rounded-full transition-transform ${settings.saveHistory ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'}`} />
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-2">
        <div className="flex items-center gap-2 text-white">
          <Camera className="h-4 w-4" />
          <h3 className="text-sm font-medium">Camera</h3>
        </div>
        <p className="text-xs text-zinc-400">Camera access is used only while scanning.</p>
      </section>

      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-2">
        <div className="flex items-center gap-2 text-white">
          <Lock className="h-4 w-4" />
          <h3 className="text-sm font-medium">Privacy</h3>
        </div>
        <p className="text-xs text-zinc-400">Your scan history stays on this device.</p>
      </section>

      <p className="px-1 text-xs text-zinc-500">{appName} · {developerName}</p>
    </div>
  );
};
