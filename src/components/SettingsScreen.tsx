import { appName, developerName } from '../config';
import React from 'react';
import { Volume2, Vibrate, Camera, History, Sun } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({ settings, onUpdateSettings }) => {
  const toggleSound = () => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  const toggleVibrate = () => onUpdateSettings({ ...settings, vibrateEnabled: !settings.vibrateEnabled });
  const toggleSaveHistory = () => onUpdateSettings({ ...settings, saveHistory: !settings.saveHistory });
  const toggleDarkMode = () => onUpdateSettings({ ...settings, darkMode: !settings.darkMode });

  const Switch = ({ checked, label, onClick }: { checked: boolean; label: string; onClick: () => void }) => (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={onClick}
      className={`relative h-7 w-12 rounded-full border-2 border-white p-0.5 transition-colors ${checked ? 'bg-white' : 'bg-zinc-900'}`}>
      <span className={`block h-4 w-4 rounded-full transition-transform ${checked ? 'translate-x-5 bg-black' : 'translate-x-0 bg-white'}`} />
    </button>
  );

  return (
    <div className="space-y-3 pb-20 animate-fade-in">
      <h2 className="text-lg font-semibold text-white">Settings</h2>
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Appearance</h3>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3">
            <Sun className="h-5 w-5 text-white" />
            <div><span className="block text-sm text-white">Day Mode</span><span className="block text-xs text-zinc-400">Use a light appearance</span></div>
          </div>
          <Switch checked={!settings.darkMode} label="Day Mode" onClick={toggleDarkMode} />
        </div>
      </section>
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-zinc-400">Scan feedback</h3>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3"><Volume2 className="h-5 w-5 text-white" /><span className="text-sm text-white">Sound</span></div>
          <Switch checked={settings.soundEnabled} label="Sound" onClick={toggleSound} />
        </div>
        <div className="flex items-center justify-between py-1">
          <div className="flex items-center gap-3"><Vibrate className="h-5 w-5 text-white" /><span className="text-sm text-white">Vibration</span></div>
          <Switch checked={settings.vibrateEnabled} label="Vibration" onClick={toggleVibrate} />
        </div>
      </section>
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <div className="flex items-center gap-3"><History className="h-5 w-5 text-white" /><span className="text-sm text-white">Save scan history</span><div className="ml-auto"><Switch checked={settings.saveHistory} label="Save scan history" onClick={toggleSaveHistory} /></div></div>
      </section>
      <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-2">
        <div className="flex items-center gap-2 text-white"><Camera className="h-4 w-4" /><h3 className="text-sm font-medium">Camera</h3></div>
        <p className="text-xs text-zinc-400">Camera access is used only while scanning.</p>
      </section>
      <p className="px-1 text-xs text-zinc-500">{appName} · {developerName}</p>
    </div>
  );
};