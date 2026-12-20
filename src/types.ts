export type ScanType = 'url' | 'wifi' | 'text' | 'phone' | 'email' | 'contact' | 'barcode' | 'sms' | 'upi';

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
    upiId?: string;
    payee?: string;
    amount?: string;
    hidden?: boolean;
  };
}

export type CreateQRType = 'url' | 'text' | 'wifi' | 'phone' | 'email' | 'contact' | 'barcode';

export interface AppSettings {
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  saveHistory: boolean;
  neonAccentColor: string; // monochrome palette
  darkMode: boolean;
}
