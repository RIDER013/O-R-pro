export type ParsedScanType = 'url' | 'wifi' | 'text' | 'phone' | 'email' | 'contact' | 'barcode' | 'sms' | 'upi';

export interface ParsedScanMetadata {
  ssid?: string; password?: string; encryption?: string; phone?: string; email?: string;
  subject?: string; body?: string; name?: string; org?: string;
  upiId?: string; payee?: string; amount?: string; hidden?: boolean;
}
export interface ParsedScanContent { type: ParsedScanType; title: string; metadata?: ParsedScanMetadata; }

const EMAIL_RE = /^[^\s@:\/?&#]+@[^\s@:\/?&#]+\.[^\s@:\/?&#]+$/;
const SHORTENERS = new Set(['bit.ly', 'tinyurl.com', 't.co', 'is.gd', 'cutt.ly', 'goo.gl', 'ow.ly', 'rb.gy']);

const unescapeWifi = (value: string): string => value.replace(/\\([\\;,:"])/g, '$1');
const splitWifiFields = (payload: string): string[] => {
  const fields: string[] = []; let current = ''; let escaped = false;
  for (const char of payload) {
    if (escaped) { current += char; escaped = false; }
    else if (char === '\\') { current += char; escaped = true; }
    else if (char === ';') { fields.push(current); current = ''; }
    else current += char;
  }
  fields.push(current); return fields;
};

export const escapeWifi = (value: string): string =>
  value.replace(/\\/g, '\\\\').replace(/([;,:"])/g, '\\$1');

export const buildWifiPayload = (ssid: string, encryption: string, password: string): string => {
  const safeSsid = escapeWifi(ssid);
  if (encryption.toLowerCase() === 'nopass') return 'WIFI:S:' + safeSsid + ';T:nopass;;';
  return 'WIFI:S:' + safeSsid + ';T:' + encryption + ';P:' + escapeWifi(password) + ';;';
};
export const buildPhonePayload = (number: string): string => 'tel:' + number.trim();
export const buildEmailPayload = (address: string, subject?: string, body?: string): string => {
  const query = new URLSearchParams();
  if (subject) query.set('subject', subject);
  if (body) query.set('body', body);
  const suffix = query.toString();
  return 'mailto:' + address.trim() + (suffix ? '?' + suffix : '');
};

export const isRiskyUrl = (url: string): boolean => {
  try {
    const parsed = new URL(url.trim());
    const host = parsed.hostname.toLowerCase().replace(/\.$/, '');
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return true;
    if (host.startsWith('[')) return true;
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(host)) return true;
    if (host.split('.').some((label) => label.startsWith('xn--'))) return true;
    return SHORTENERS.has(host.startsWith('www.') ? host.slice(4) : host);
  } catch { return true; }
};

export const parseScanContent = (text: string, format = 'QR_CODE'): ParsedScanContent => {
  const value = text.trim(); const lower = value.toLowerCase();

  // Recognize structured schemes before checking for plain email addresses.
  if (/^upi:\/\/pay(?:\?|$)/i.test(value)) {
    const queryIndex = value.indexOf('?');
    const params = new URLSearchParams(queryIndex >= 0 ? value.slice(queryIndex + 1) : '');
    return { type: 'upi', title: 'UPI Payment', metadata: { upiId: params.get('pa') || undefined, payee: params.get('pn') || undefined, amount: params.get('am') || undefined } };
  }
  if (lower.startsWith('mailto:')) {
    const payload = value.slice(value.indexOf(':') + 1); const q = payload.indexOf('?');
    let address = q >= 0 ? payload.slice(0, q) : payload;
    try { address = decodeURIComponent(address); } catch { /* preserve malformed input as scanned */ }
    const params = new URLSearchParams(q >= 0 ? payload.slice(q + 1) : '');
    return { type: 'email', title: 'Email Address', metadata: { email: address, subject: params.get('subject') || undefined, body: params.get('body') || undefined } };
  }
  if (lower.startsWith('tel:')) return { type: 'phone', title: 'Phone Number', metadata: { phone: value.slice(value.indexOf(':') + 1).trim() } };
  if (lower.startsWith('smsto:')) {
    const payload = value.slice(value.indexOf(':') + 1); const i = payload.indexOf(':');
    return { type: 'sms', title: 'SMS Message', metadata: { phone: (i >= 0 ? payload.slice(0, i) : payload).trim(), body: i >= 0 ? payload.slice(i + 1) : '' } };
  }
  if (lower.startsWith('sms:')) {
    const payload = value.slice(value.indexOf(':') + 1); const q = payload.indexOf('?');
    const params = new URLSearchParams(q >= 0 ? payload.slice(q + 1) : '');
    return { type: 'sms', title: 'SMS Message', metadata: { phone: (q >= 0 ? payload.slice(0, q) : payload).trim(), body: params.get('body') || '' } };
  }
  if (/^wifi:/i.test(value)) {
    const values: Record<string, string> = {};
    for (const field of splitWifiFields(value.slice(value.indexOf(':') + 1))) {
      const i = field.indexOf(':'); if (i < 0) continue;
      const key = field.slice(0, i).toUpperCase();
      if (['S', 'T', 'P', 'H'].includes(key)) values[key] = unescapeWifi(field.slice(i + 1));
    }
    const encryption = values.T || 'WPA';
    const displayEncryption = encryption.toLowerCase() === 'nopass' ? 'None' : encryption;
    return { type: 'wifi', title: 'Wi-Fi: ' + (values.S || 'Unknown Network'), metadata: { ssid: values.S || '', encryption: displayEncryption, password: encryption.toLowerCase() === 'nopass' ? '' : (values.P || ''), hidden: values.H?.toLowerCase() === 'true' } };
  }
  if (/^BEGIN:VCARD(?:\r?\n|$)/i.test(value)) {
    const lines = value.replace(/\r\n/g, '\n').split('\n');
    const read = (key: string) => {
      const line = lines.find(item => item.toUpperCase().startsWith(key + ':') || item.toUpperCase().startsWith(key + ';'));
      if (!line) return undefined;
      return line.slice(line.indexOf(':') + 1).trim();
    };
    const rawName = read('FN') || read('N');
    const name = read('FN') || (rawName ? rawName.split(';').filter(Boolean).reverse().join(' ') : undefined);
    return { type: 'contact', title: name || 'Contact', metadata: { name, phone: read('TEL'), email: read('EMAIL'), org: read('ORG') } };
  }
  if (/^https?:\/\//i.test(value)) {
    let title = 'Website'; try { title = new URL(value).hostname || title; } catch { /* keep URL classification */ }
    return { type: 'url', title };
  }
  if (/^www\.[^\s]*\.[^\s]+$/i.test(value) && !/\s/.test(value)) return { type: 'url', title: value.split('/')[0] };
  if (EMAIL_RE.test(value)) return { type: 'email', title: 'Email Address', metadata: { email: value } };
  if (format.toUpperCase() !== 'QR_CODE') return { type: 'barcode', title: 'Barcode (' + format + ')' };
  return { type: 'text', title: 'Scanned Text' };
};
