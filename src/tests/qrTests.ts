import { buildEmailPayload, buildPhonePayload, buildWifiPayload, isRiskyUrl, parseScanContent } from '../utils/qrParser';

export interface QrTestResult { name: string; passed: boolean; expected: unknown; actual: unknown }
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

export const runQrTests = (): { allPassed: boolean; results: QrTestResult[] } => {
  const results: QrTestResult[] = [];
  const check = (name: string, actual: unknown, expected: unknown) => results.push({ name, passed: same(actual, expected), expected, actual });
  const type = (value: string, format?: string) => parseScanContent(value, format).type;
  check('https URL', type('https://example.com'), 'url');
  check('uppercase HTTPS URL', type('HTTPS://EXAMPLE.COM'), 'url');
  check('www URL without scheme', type('www.example.com'), 'url');
  check('mailto email', type('mailto:test@example.com'), 'email');
  check('tel phone', type('tel:+911234567890'), 'phone');
  check('uppercase TEL phone', type('TEL:+911234567890'), 'phone');
  const upi = parseScanContent('upi://pay?pa=test@upi&pn=Ravi&am=10');
  check('UPI type', upi.type, 'upi');
  check('UPI fields', [upi.metadata?.upiId, upi.metadata?.payee, upi.metadata?.amount], ['test@upi', 'Ravi', '10']);
  check('text containing at sign', type('meet me @ 5pm'), 'text');
  const vcard = parseScanContent('BEGIN:VCARD\nVERSION:3.0\nFN:Ravi\nTEL:+911234567890\nEND:VCARD');
  check('vCard type', vcard.type, 'contact');
  check('vCard name and phone', [vcard.metadata?.name, vcard.metadata?.phone], ['Ravi', '+911234567890']);
  const smsto = parseScanContent('smsto:+911234567890:hi');
  check('smsto data', [smsto.type, smsto.metadata?.phone, smsto.metadata?.body], ['sms', '+911234567890', 'hi']);
  const sms = parseScanContent('sms:+911234567890?body=hi');
  check('sms data', [sms.type, sms.metadata?.phone, sms.metadata?.body], ['sms', '+911234567890', 'hi']);
  const wifi1 = parseScanContent('WIFI:S:SHOP:abc;T:WPA;P:realpass;;');
  check('Wi-Fi colon in SSID', [wifi1.metadata?.ssid, wifi1.metadata?.password], ['SHOP:abc', 'realpass']);
  const wifi2 = parseScanContent('WIFI:S:Home;T:WPA;P:pa\\;ss;;');
  check('Wi-Fi escaped semicolon', wifi2.metadata?.password, 'pa;ss');
  const wifi3 = parseScanContent('WIFI:T:WPA;S:Cafe;P:pw;;');
  check('Wi-Fi field order', wifi3.metadata?.ssid, 'Cafe');
  const wifi4 = parseScanContent('WIFI:S:NetP:inside;T:WPA;P:realpass;;');
  check('Wi-Fi does not find P inside SSID', wifi4.metadata?.password, 'realpass');
  check('EAN-13 barcode', type('8901234567890', 'EAN_13'), 'barcode');
  check('safe HTTPS', isRiskyUrl('https://example.com'), false);
  check('HTTP risky', isRiskyUrl('http://example.com'), true);
  check('IPv4 risky', isRiskyUrl('https://192.168.1.1/login'), true);
  check('bit.ly risky', isRiskyUrl('https://bit.ly/abc'), true);
  check('tinyurl risky', isRiskyUrl('https://tinyurl.com/x'), true);
  check('punycode subdomain risky', isRiskyUrl('https://login.xn--pple-43d.com'), true);
  check('credentials risky', isRiskyUrl('https://user:pw@example.com'), true);
  check('Wi-Fi payload escapes SSID and password', buildWifiPayload('My;Net', 'WPA', 'a:b;c'), 'WIFI:S:My\\;Net;T:WPA;P:a\\:b\\;c;;');
  check('Wi-Fi no password', buildWifiPayload('Guest', 'nopass', ''), 'WIFI:S:Guest;T:nopass;;');
  check('lowercase tel payload', buildPhonePayload('+911234567890'), 'tel:+911234567890');
  check('lowercase mailto payload', buildEmailPayload('test@example.com'), 'mailto:test@example.com');
  return { allPassed: results.every(result => result.passed), results };
};
