import React from 'react';
import { Settings, Shield, Volume2, Vibrate, Camera, Info, Check, Smartphone, Lock } from 'lucide-react';
import { AppSettings } from '../types';

interface SettingsScreenProps {
  settings: AppSettings;
  onUpdateSettings: (newSettings: AppSettings) => void;
}

export const SettingsScreen: React.FC<SettingsScreenProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const toggleSound = () => {
    onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  };

  const toggleVibrate = () => {
    onUpdateSettings({ ...settings, vibrateEnabled: !settings.vibrateEnabled });
  };

  const toggleAutoOpen = () => {
    onUpdateSettings({ ...settings, autoOpenUrls: !settings.autoOpenUrls });
  };

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-1.5 text-emerald-400 text-xs font-bold uppercase tracking-wider">
            <Settings className="w-3.5 h-3.5" />
            <span>App Preferences</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Settings</h2>
        </div>
        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
          <Settings className="w-5 h-5" />
        </div>
      </div>

      {/* Preferences Section */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Feedback & Sound</h3>

        <div className="flex items-center justify-between py-2 border-b border-zinc-800/80">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-zinc-800 text-zinc-300">
              <Volume2 className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Scan Sound Beep</h4>
              <p className="text-xs text-zinc-400">Play audio cue on successful scan</p>
            </div>
          </div>
          <button
            onClick={toggleSound}
            className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
              settings.soundEnabled ? 'bg-emerald-500' : 'bg-zinc-800 border border-zinc-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-zinc-950 transition-transform ${
                settings.soundEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center space-x-3">
            <div className="p-2 rounded-xl bg-zinc-800 text-zinc-300">
              <Vibrate className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="font-bold text-white text-sm">Vibration Haptics</h4>
              <p className="text-xs text-zinc-400">Vibrate device on successful scan</p>
            </div>
          </div>
          <button
            onClick={toggleVibrate}
            className={`w-12 h-6 rounded-full transition-colors relative p-0.5 ${
              settings.vibrateEnabled ? 'bg-emerald-500' : 'bg-zinc-800 border border-zinc-700'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-zinc-950 transition-transform ${
                settings.vibrateEnabled ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Camera Permission Info */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center space-x-2 text-emerald-400">
          <Camera className="w-5 h-5" />
          <h3 className="font-bold text-white text-sm">Camera Permission</h3>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Q-R Scanner Pro requires camera access to scan QR codes and barcodes in real time. Camera frames are processed strictly locally in your browser memory and are never stored or transmitted.
        </p>
        <div className="text-[11px] text-zinc-500 font-mono bg-zinc-950 p-2.5 rounded-xl border border-zinc-800">
          Status: Active & Granted via Browser MediaDevices API
        </div>
      </div>

      {/* Privacy Information */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center space-x-2 text-emerald-400">
          <Lock className="w-5 h-5" />
          <h3 className="font-bold text-white text-sm">Privacy & Security</h3>
        </div>
        <p className="text-xs text-zinc-300 leading-relaxed">
          Your scan history and generated QR codes are stored securely in your device's local storage. This application operates entirely offline with zero telemetry, tracking pixels, or third-party cloud database sync.
        </p>
      </div>

      {/* About Section */}
      <div className="bg-gradient-to-br from-zinc-900 via-zinc-900 to-emerald-950/30 border border-zinc-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-zinc-950 font-black text-xl shadow-[0_0_20px_rgba(16,185,129,0.3)]">
            R
          </div>
          <div>
            <h3 className="font-bold text-white text-base">Q-R Scanner Pro</h3>
            <p className="text-xs text-emerald-400">RIDER Enterprise Suite • v2.4.0</p>
          </div>
        </div>
        <p className="text-xs text-zinc-400 pt-1">
          Scan. Create. Share. The professional offline-ready utility for modern Android and desktop platforms.
        </p>
      </div>
    </div>
  );
};
