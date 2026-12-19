import { filePrefix } from '../config';
import React, { useState, useEffect } from 'react';
import { QrCode, Wifi, Globe, Type, Phone, Mail, Download, Share2, Copy, Check, Sparkles } from 'lucide-react';
import QRCode from 'qrcode';
import { Capacitor } from '@capacitor/core';
import { saveAndShareFile, saveImageToGallery } from '../utils/native';
import { buildEmailPayload, buildPhonePayload, buildWifiPayload } from '../utils/qrParser';

export const CreateScreen: React.FC = () => {
  const [qrType, setQrType] = useState<'url' | 'text' | 'wifi' | 'phone' | 'email'>('url');
  
  // Form states
  const [urlInput, setUrlInput] = useState('');
  const [textInput, setTextInput] = useState('');
  const [wifiSsid, setWifiSsid] = useState('');
  const [wifiPassword, setWifiPassword] = useState('');
  const [wifiEncryption, setWifiEncryption] = useState('WPA');
  const [phoneCountryCode, setPhoneCountryCode] = useState('+91');
  const [phoneInput, setPhoneInput] = useState('');
  const [emailInput, setEmailInput] = useState('');

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  const [qrSize, setQrSize] = useState<256 | 400 | 600>(400);
  const [errorCorrection, setErrorCorrection] = useState<'M' | 'Q' | 'H'>('M');
  const [qrStyle, setQrStyle] = useState<'black' | 'charcoal' | 'graphite'>('black');

  // Compute final content string based on type
  const getActiveContent = (): string => {
    switch (qrType) {
      case 'url':
        return urlInput.trim();
      case 'text':
        return textInput.trim();
      case 'wifi':
        return wifiSsid.trim() ? buildWifiPayload(wifiSsid, wifiEncryption, wifiPassword) : '';
      case 'phone':
        return phoneInput.trim() ? buildPhonePayload(phoneCountryCode.trim() + phoneInput.trim()) : '';
      case 'email':
        return emailInput.trim() ? buildEmailPayload(emailInput) : '';
      default:
        return '';
    }
  };

  // Generate QR code whenever inputs change
  useEffect(() => {
    const content = getActiveContent();
    if (!content) {
      setQrDataUrl('');
      return;
    }
    const darkColor = qrStyle === 'black' ? '#000000' : qrStyle === 'charcoal' ? '#18181b' : '#3f3f46';
    QRCode.toDataURL(content, {
      width: qrSize,
      margin: 2,
      errorCorrectionLevel: errorCorrection,
      color: { dark: darkColor, light: '#ffffff' },
    })
      .then((url) => {
        setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR generation error:', err);
      });
  }, [qrType, urlInput, textInput, wifiSsid, wifiPassword, wifiEncryption, phoneCountryCode, phoneInput, emailInput, qrSize, errorCorrection, qrStyle]);

  const handleCopyImage = async () => {
    try {
      const res = await fetch(qrDataUrl);
      const blob = await res.blob();
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // Fallback copy content text
      navigator.clipboard.writeText(getActiveContent());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = async () => {
    if (!qrDataUrl) return;
    try {
      const base64Data = qrDataUrl.split(',')[1];
      await saveImageToGallery(qrDataUrl, filePrefix + '-' + qrType + '-' + Date.now() + '.png');
      setActionMessage(Capacitor.isNativePlatform() ? 'Saved to Gallery' : 'Downloaded');
      window.setTimeout(() => setActionMessage(''), 2000);
    } catch (error) {
      console.error('QR save/share failed:', error);
      setActionMessage('Could not save or share QR. Please try again.');
    }
  };

  const handleShare = async () => {
    if (!qrDataUrl) return;
    try {
      const base64Data = qrDataUrl.split(',')[1];
      await saveAndShareFile({
        fileName: filePrefix + '-' + qrType + '-' + Date.now() + '.png',
        base64OrText: base64Data,
        mimeType: 'image/png',
        isBase64: true,
        dialogTitle: 'Share QR',
      });
      setActionMessage('Share ready');
      window.setTimeout(() => setActionMessage(''), 2000);
    } catch (error) {
      console.error('QR share failed:', error);
      setActionMessage('Could not share QR. Please try again.');
    }
  };

  const types = [
    { id: 'url', label: 'URL', icon: Globe },
    { id: 'wifi', label: 'Wi-Fi', icon: Wifi },
    { id: 'text', label: 'Text', icon: Type },
    { id: 'phone', label: 'Phone', icon: Phone },
    { id: 'email', label: 'Email', icon: Mail },
  ];

  return (
    <div className="space-y-6 pb-24 animate-fade-in">
      {/* Header Banner */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 shadow-lg flex items-center justify-between">
        <div className="space-y-1">
          <div className="flex items-center space-x-1.5 text-white text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Generator Studio</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Create QR Code</h2>
        </div>
        <div className="w-10 h-10 rounded-xl bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white">
          <QrCode className="w-5 h-5" />
        </div>
      </div>

      {/* Type Selector Tabs */}
      <div className="flex overflow-x-auto space-x-2 pb-1 no-scrollbar">
        {types.map((t) => {
          const Icon = t.icon;
          const isActive = qrType === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setQrType(t.id as typeof qrType)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all shrink-0 ${
                isActive
                  ? 'bg-white text-black '
                  : 'bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Input Form Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-4 shadow-xl">
        {qrType === 'url' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-300">Website URL</label>
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white font-mono"
            />
          </div>
        )}

        {qrType === 'text' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-300">Plain Text Content</label>
            <textarea
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              rows={3}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm text-white focus:outline-none focus:border-white font-mono resize-none"
            />
          </div>
        )}

        {qrType === 'wifi' && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">Network SSID (Name)</label>
              <input
                type="text"
                value={wifiSsid}
                onChange={(e) => setWifiSsid(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">Password</label>
              <input
                type="text"
                value={wifiPassword}
                onChange={(e) => setWifiPassword(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300">Encryption Type</label>
              <select
                value={wifiEncryption}
                onChange={(e) => setWifiEncryption(e.target.value)}
                className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-white"
              >
                <option value="WPA">WPA / WPA2</option>
                <option value="WEP">WEP</option>
                <option value="nopass">No Password (Open)</option>
              </select>
            </div>
          </div>
        )}

        {qrType === 'phone' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-300">Phone Number</label>
            <div className="flex items-center bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden focus-within:border-emerald-500">
              <input
                type="tel"
                aria-label="Country calling code"
                value={phoneCountryCode}
                onChange={(e) => setPhoneCountryCode(e.target.value)}
                className="w-[76px] bg-transparent px-3 py-3 text-sm text-white font-mono text-center focus:outline-none"
              />
              <div className="w-px h-7 bg-zinc-700" />
              <input
                type="tel"
                aria-label="Phone number"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white font-mono focus:outline-none"
              />
            </div>
          </div>
        )}

        {qrType === 'email' && (
          <div className="space-y-2">
            <label className="text-xs font-bold text-zinc-300">Email Address</label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              className="w-full bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-white font-mono"
            />
          </div>
        )}
      </div>

      {/* QR customization */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-white">QR Customization</h3>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1.5 text-xs text-zinc-400">Image size
            <select value={qrSize} onChange={(e) => setQrSize(Number(e.target.value) as 256 | 400 | 600)} className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white">
              <option value={256}>256 px</option><option value={400}>400 px</option><option value={600}>600 px</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs text-zinc-400">Error correction
            <select value={errorCorrection} onChange={(e) => setErrorCorrection(e.target.value as 'M' | 'Q' | 'H')} className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white">
              <option value="M">Standard</option><option value="Q">High</option><option value="H">Maximum</option>
            </select>
          </label>
        </div>
        <label className="block space-y-1.5 text-xs text-zinc-400">QR shade
          <select value={qrStyle} onChange={(e) => setQrStyle(e.target.value as 'black' | 'charcoal' | 'graphite')} className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2.5 text-sm text-white">
            <option value="black">Black</option><option value="charcoal">Charcoal</option><option value="graphite">Graphite</option>
          </select>
        </label>
        <p className="text-[11px] text-zinc-500">QR codes are generated on your device. Internet is not required.</p>
      </div>

      {/* Generated QR Preview Card */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-center space-y-5 shadow-2xl">
        <div className="inline-block p-4 bg-white rounded-2xl shadow-xl">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Generated QR Code" className="w-52 h-52 mx-auto object-contain" />
          ) : null}
        </div>

        {getActiveContent() && (
          <div className="text-xs text-zinc-400 font-mono truncate px-4">
            {getActiveContent()}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-2.5 pt-2">
          <button
            onClick={handleCopyImage}
            disabled={!qrDataUrl}
            className="flex-1 flex items-center justify-center space-x-2 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium py-3 px-4 rounded-xl transition-all text-xs border border-zinc-700"
          >
            {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-zinc-400" />}
            <span>{copied ? 'Copied!' : 'Copy QR'}</span>
          </button>

          <button
            onClick={handleShare}
            disabled={!qrDataUrl}
            className="flex-1 flex items-center justify-center space-x-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 px-4 rounded-xl transition-all text-xs border border-zinc-700"
          >
            <Share2 className="w-4 h-4 text-zinc-400" />
            <span>Share</span>
          </button>

          <button
            onClick={handleDownload}
            disabled={!qrDataUrl}
            className="w-full flex items-center justify-center space-x-2 bg-white hover:bg-zinc-200 text-black font-bold py-3.5 px-4 rounded-xl transition-all  text-sm"
          >
            <Download className="w-4 h-4" />
            <span>{actionMessage || 'Save to Device'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
