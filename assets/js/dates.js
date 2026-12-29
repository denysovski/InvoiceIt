// How dates and times look in the app, and which day it is: set in Settings, used everywhere outside the invoice itself
// (an invoice keeps the date form of its own language).
export const DATE_FORMATS = ['DD.MM.YYYY', 'DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD', 'YYYY/MM/DD', 'D MMM YYYY'];
const prefs = { df: 'DD.MM.YYYY', tf: '24', tz: '', lang: 'en' };
export const setDatePrefs = (p) => { for (const k in p) if (p[k] !== undefined) prefs[k] = p[k]; };
export const deviceZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
export const zone = () => prefs.tz || deviceZone();
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const CS_SHORT = ['Led', 'Úno', 'Bře', 'Dub', 'Kvě', 'Čvn', 'Čvc', 'Srp', 'Zář', 'Říj', 'Lis', 'Pro'];
const loc = () => (prefs.lang === 'cs' ? 'cs-CZ' : 'en-GB');
export const monthName = (m, short = false) => (short && prefs.lang === 'cs' ? CS_SHORT[m] : cap(new Intl.DateTimeFormat(loc(), { month: short ? 'short' : 'long' }).format(new Date(2026, m, 15))));

// today's date in the chosen time zone, as YYYY-MM-DD
export function todayIn(tz = zone(), at = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(at).map((x) => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}`;
}
export function showDate(iso, df = prefs.df) {
  const m = /^(\d{4})-(\d\d)-(\d\d)/.exec(iso || '');
  if (!m) return '';
  return df.replace(/YYYY|MMM|MM|DD|D/g, (k) => ({ YYYY: m[1], MM: m[2], DD: m[3], D: String(+m[3]), MMM: monthName(+m[2] - 1, true) })[k]);
}
export const showTime = (at = new Date(), tf = prefs.tf) => new Intl.DateTimeFormat(tf === '12' ? 'en-US' : 'en-GB', { timeZone: zone(), hour: tf === '12' ? 'numeric' : '2-digit', minute: '2-digit', hour12: tf === '12' }).format(at);
export const datePattern = () => prefs.df;

const pad = (n) => String(n).padStart(2, '0');
// reads what people type: 5.1.2027, 5/1/27, 5.1. (this year), 2027-01-05. The month comes first only in MM/DD/YYYY.
export function parseDate(text, df = prefs.df) {
  const s = text.trim();
  let y, mo, d, m;
  if ((m = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/.exec(s))) [, y, mo, d] = m.map(Number);
  else if ((m = /^(\d{1,2})\s+(\p{L}{3,})\.?\s+(\d{4})$/u.exec(s))) {
    d = +m[1]; y = +m[3];
    mo = 1 + Array.from({ length: 12 }, (_, i) => i).findIndex((i) => [monthName(i, true), monthName(i)].some((n) => n.toLowerCase() === m[2].toLowerCase()));
  } else if ((m = /^(\d{1,2})[./\s-]+(\d{1,2})[./\s-]*(\d{2}|\d{4})?$/.exec(s))) {
    [d, mo] = df.startsWith('MM') ? [+m[2], +m[1]] : [+m[1], +m[2]];
    y = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : +todayIn().slice(0, 4);
  } else return '';
  const x = new Date(y, mo - 1, d, 12);
  return x.getFullYear() === y && x.getMonth() === mo - 1 && x.getDate() === d ? `${y}-${pad(mo)}-${pad(d)}` : '';
}

// every time zone the browser knows, from west to east, with its offset today
let zones = null;
export function timeZones() {
  if (zones) return zones;
  const now = new Date();
  const ids = new Set([...(Intl.supportedValuesOf?.('timeZone') || ['Europe/Prague', 'Europe/London', 'America/New_York', 'America/Los_Angeles', 'Asia/Tokyo']), deviceZone(), 'UTC']);
  zones = [...ids].map((id) => {
    const s = new Intl.DateTimeFormat('en-US', { timeZone: id, timeZoneName: 'longOffset' }).formatToParts(now).find((p) => p.type === 'timeZoneName').value.replace('GMT', '') || '+00:00';
    const [h, mi] = s.slice(1).split(':').map(Number);
    return { id, off: (s[0] === '-' ? -1 : 1) * (h * 60 + (mi || 0)), label: `UTC${s.slice(0, 6).replace('-', '−')} · ${id.replace(/_/g, ' ').split('/').reverse().join(', ')}` };
  }).sort((a, b) => a.off - b.off || a.label.localeCompare(b.label));
  return zones;
}
