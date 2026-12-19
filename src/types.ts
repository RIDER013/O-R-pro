export type ScanType = 'url' | 'wifi' | 'text' | 'phone' | 'email' | 'contact' | 'barcode' | 'sms';

export interface ScanItem {
  id: string;
  type: ScanType;
  content: string;
  title?: string;
  rawFormat?: string;
  timestamp: number;
  isFavorite?: boolean;
  metadata?: {
    ssid?: string;
    password?: string;
    encryption?: string;
    phone?: string;
    email?: string;
    subject?: string;
    body?: string;
    name?: string;
    org?: string;
  };
}

export type CreateQRType = 'url' | 'text' | 'wifi' | 'phone' | 'email' | 'contact' | 'barcode';

export interface AppSettings {
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  autoOpenUrls: boolean;
  saveHistory: boolean;
  neonAccentColor: string; // 'emerald' | 'lime' | 'cyan'
}
