import React from 'react';
import { ScanItem } from '../types';
import { Copy, Share2, ExternalLink, Wifi, Mail, Phone, FileText, Check, QrCode, ShieldAlert, Bookmark } from 'lucide-react';

interface ScanResultModalProps {
  item: ScanItem | null;
  onClose: () => void;
  onOpenUrl: (url: string) => void;
  onToggleFavorite: (id: string) => void;
}

export const ScanResultModal: React.FC<ScanResultModalProps> = ({
  item,
  onClose,
  onOpenUrl,
  onToggleFavorite,
}) => {
  const [copied, setCopied] = React.useState(false);
  const [shared, setShared] = React.useState(false);

  if (!item) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(item.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Copy scan result:', item.content);
    }
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: item.title || 'Scanned QR Code',
          text: item.content,
        });
        setShared(true);
        setTimeout(() => setShared(false), 2000);
      } catch (e) {
        // user cancelled share
      }
    } else {
      handleCopy();
    }
  };

  const isPotentiallyRiskyUrl = item.type === 'url' && (() => {
    try {
      const parsed = new URL(item.content);
      const host = parsed.hostname.toLowerCase();
      return parsed.protocol !== 'https:' || parsed.username.length > 0 || parsed.password.length > 0 ||
        host.startsWith('xn--') || /(^|\\.)xn--/.test(host) ||
        /^(\\d{1,3}\\.){3}\\d{1,3}$/.test(host) ||
        /^(bit\\.ly|tinyurl\\.com|t\\.co|is\\.gd|cutt\\.ly)$/i.test(host);
    } catch { return true; }
  })();

  const getTypeIcon = () => {
    switch (item.type) {
      case 'url':
        return <ExternalLink className="w-6 h-6 text-white" />;
      case 'wifi':
        return <Wifi className="w-6 h-6 text-white" />;
      case 'email':
        return <Mail className="w-6 h-6 text-white" />;
      case 'phone':
      case 'sms':
        return <Phone className="w-6 h-6 text-white" />;
      case 'barcode':
        return <QrCode className="w-6 h-6 text-white" />;
      default:
        return <FileText className="w-6 h-6 text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/60">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-zinc-800 border border-zinc-700">
              {getTypeIcon()}
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-white font-bold">
                {item.type.toUpperCase()} DETECTED
              </div>
              <h3 className="text-lg font-bold text-white">{item.title || 'Scan Result'}</h3>
            </div>
          </div>
          <button
            onClick={() => onToggleFavorite(item.id)}
            className={`p-2 rounded-xl border transition-colors ${
              item.isFavorite
                ? 'bg-zinc-800 border-white text-white'
                : 'bg-zinc-800 border-zinc-700 text-zinc-400 hover:text-white'
            }`}
            title="Bookmark"
          >
            <Bookmark className={`w-5 h-5 ${item.isFavorite ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Body content */}
        <div className="p-6 space-y-4">
          <div className="bg-zinc-950/80 border border-zinc-800/80 rounded-xl p-4 max-h-48 overflow-y-auto">
            <p className="text-sm font-mono text-zinc-200 break-words whitespace-pre-wrap">{item.content}</p>
          </div>

          {item.type === 'wifi' && item.metadata && (
            <div className="bg-zinc-950 border border-zinc-800 rounded-xl p-3 space-y-1 text-xs text-zinc-300">
              <div><strong className="text-white">Network SSID:</strong> {item.metadata.ssid}</div>
              <div><strong className="text-white">Encryption:</strong> {item.metadata.encryption || 'WPA'}</div>
              <div><strong className="text-white">Password:</strong> {item.metadata.password}</div>
            </div>
          )}

          {item.type === 'url' && (
            <div className="flex items-center space-x-2 text-xs text-amber-400 bg-amber-950/20 border border-amber-900/30 p-3 rounded-xl">
              <ShieldAlert className="w-5 h-5 shrink-0" />
              <span>{isPotentiallyRiskyUrl ? 'This link has risk indicators. Only open it if you trust the destination.' : 'External link detected. Verify the destination before opening.'}</span>
            </div>
          )}

          <div className="text-xs text-zinc-500">
            Scanned on {new Date(item.timestamp).toLocaleString()}
          </div>
        </div>

        {/* Actions footer */}
        <div className="px-6 py-4 bg-zinc-950/80 border-t border-zinc-800 flex flex-wrap gap-2.5">
          <button
            onClick={handleCopy}
            className="flex-1 flex items-center justify-center space-x-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-4 rounded-xl transition-all text-sm border border-zinc-700"
          >
            {copied ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-zinc-400" />}
            <span>{copied ? 'Copied!' : 'Copy'}</span>
          </button>

          <button
            onClick={handleShare}
            className="flex-1 flex items-center justify-center space-x-2 bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-2.5 px-4 rounded-xl transition-all text-sm border border-zinc-700"
          >
            <Share2 className="w-4 h-4 text-zinc-400" />
            <span>{shared ? 'Shared!' : 'Share'}</span>
          </button>

          {item.type === 'url' && (
            <button
              onClick={() => onOpenUrl(item.content)}
              className="w-full flex items-center justify-center space-x-2 bg-white hover:bg-zinc-200 text-black font-bold py-3 px-4 rounded-xl transition-all shadow-[0_0_20px_rgba(16,185,129,0.2)] text-sm"
            >
              <ExternalLink className="w-4 h-4" />
              <span>Open Link in Browser</span>
            </button>
          )}

          <button
            onClick={onClose}
            className="w-full mt-1 bg-transparent hover:bg-zinc-800 text-zinc-400 hover:text-white font-medium py-2 rounded-xl transition-all text-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
