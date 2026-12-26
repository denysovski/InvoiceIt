// Pure invoice logic: money, VAT, Czech identifiers, QR Platba and colour contrast.
// No DOM here, so the same functions run in the browser and in `node --test`.

export const VAT_RATES = [21, 12, 0];
// Czech crown first, then the most traded currencies in the world (BIS triennial survey)
export const CURRENCIES = ['CZK', 'EUR', 'USD', 'GBP', 'JPY', 'CNY', 'AUD', 'CAD', 'CHF', 'HKD', 'SGD', 'SEK', 'KRW', 'NOK', 'NZD', 'INR', 'PLN'];

const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const num = (v) => {
  if (typeof v === 'number') return Number.isFinite(v) ? v : 0;
  const n = parseFloat(String(v ?? '').replace(/\s/g, '').replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};
export { round2, num };

// An empty invoice: every field the editor offers, none of them filled.
export function blankInvoice(over = {}) {
  return {
    id: '', number: '', type: 'invoice', lang: 'en', currency: 'CZK', template: 'studio', accent: '#ff7a45',
    status: 'draft', clientId: '', backdrop: 'coal',
    supplier: { name: '', ico: '', dic: '', street: '', city: '', zip: '', region: '', country: '', email: '', phone: '', web: '', registry: '', vat: 'non' },
    client: { name: '', ico: '', dic: '', street: '', city: '', zip: '', region: '', country: '', email: '' },
    dates: { issued: '', taxable: '', due: '' },
    payment: { method: 'transfer', account: '', bank: '', iban: '', swift: '', vs: '', ks: '', qr: true },
    items: [{ desc: '', qty: '', unit: '', price: '', vat: 21 }],
    reverse: false, note: '', logo: '', signature: '',
    ...over,
  };
}

// Totals. Prices are entered without VAT; VAT is worked out once per rate from the summed base,
// which is how Czech tax documents present it (base, rate, tax per rate).
export function totals(inv) {
  const payer = inv.supplier?.vat === 'payer' && !inv.reverse;
  const rows = (inv.items || []).map((it) => {
    const base = round2(num(it.qty) * num(it.price));
    return { ...it, base, rate: payer ? num(it.vat) : 0 };
  });
  const byRate = new Map();
  for (const r of rows) byRate.set(r.rate, round2((byRate.get(r.rate) || 0) + r.base));
  const summary = [...byRate.entries()].sort((a, b) => b[0] - a[0]).map(([rate, base]) => ({ rate, base, tax: round2(base * rate / 100) }));
  const base = round2(rows.reduce((s, r) => s + r.base, 0));
  const tax = payer ? round2(summary.reduce((s, r) => s + r.tax, 0)) : 0;
  return { rows, summary: payer ? summary : [], base, tax, total: round2(base + tax), payer };
}

export function money(n, currency = 'CZK', lang = 'en') {
  const loc = lang === 'cs' ? 'cs-CZ' : 'en-GB';
  try { return new Intl.NumberFormat(loc, { style: 'currency', currency }).format(n || 0); } // yen and won have no decimals
  catch { return `${(n || 0).toFixed(2)} ${currency}`; }
}

export function plainNumber(n, lang = 'en') {
  return new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: 2 }).format(n || 0);
}

export function fmtDate(iso, lang = 'en') {
  if (!iso) return '';
  const d = new Date(iso + 'T12:00:00');
  if (Number.isNaN(+d)) return '';
  return lang === 'cs' ? `${d.getDate()}. ${d.getMonth() + 1}. ${d.getFullYear()}`
    : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function addDays(iso, days) {
  const d = iso ? new Date(iso + 'T12:00:00') : new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

// ---- Czech identifiers ----

// IČO: eight digits, the last is a check digit (weights 8..2, mod 11).
export function validIco(v) {
  const s = String(v || '').replace(/\s/g, '');
  if (!/^\d{8}$/.test(s)) return false;
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += +s[i] * (8 - i);
  const r = sum % 11;
  const check = r === 0 ? 1 : r === 1 ? 0 : 11 - r;
  return check === +s[7];
}

// DIČ: a country prefix and the national number; Czech ones are CZ plus 8 to 10 digits.
export function validDic(v) {
  const s = String(v || '').replace(/\s/g, '').toUpperCase();
  if (!s) return false;
  if (s.startsWith('CZ')) return /^CZ\d{8,10}$/.test(s);
  return /^[A-Z]{2}[0-9A-Z]{2,13}$/.test(s);
}

// Czech account numbers: optional prefix (up to 6 digits), number (2 to 10 digits), bank code (4 digits).
// Both parts carry a weighted mod-11 check.
const W = [6, 3, 7, 9, 10, 5, 8, 4, 2, 1];
function mod11(part) {
  const p = part.padStart(10, '0');
  let s = 0;
  for (let i = 0; i < 10; i++) s += +p[i] * W[i];
  return s % 11 === 0;
}
export function parseCzAccount(v) {
  const m = String(v || '').replace(/\s/g, '').match(/^(?:(\d{1,6})-)?(\d{2,10})\/(\d{4})$/);
  if (!m) return null;
  const [, prefix = '', number, bank] = m;
  if ((prefix && !mod11(prefix)) || !mod11(number)) return null;
  return { prefix, number, bank };
}

export function czIban(account) {
  const a = parseCzAccount(account);
  if (!a) return '';
  const bban = a.bank + a.prefix.padStart(6, '0') + a.number.padStart(10, '0');
  const check = 98 - mod97(bban + '123500'); // C=12, Z=35, then 00
  return 'CZ' + String(check).padStart(2, '0') + bban;
}

function mod97(digits) {
  let r = 0;
  for (const ch of digits) r = (r * 10 + +ch) % 97;
  return r;
}

export function validIban(v) {
  const s = String(v || '').replace(/\s/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s)) return false;
  const moved = s.slice(4) + s.slice(0, 4);
  const digits = moved.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  return mod97(digits) === 1;
}

export const groupIban = (v) => String(v || '').replace(/\s/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim();

// ---- QR Platba (Short Payment Descriptor, the Czech banking standard) ----
export function spayd(inv) {
  const iban = String(inv.payment?.iban || '').replace(/\s/g, '').toUpperCase() || czIban(inv.payment?.account);
  if (!validIban(iban)) return '';
  const t = totals(inv);
  if (!(t.total > 0)) return '';
  const clean = (s, n) => String(s || '').replace(/[*]/g, ' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').slice(0, n);
  const parts = ['SPD*1.0', `ACC:${iban}${inv.payment?.swift ? '+' + inv.payment.swift.replace(/\s/g, '').toUpperCase() : ''}`, `AM:${t.total.toFixed(2)}`, `CC:${inv.currency || 'CZK'}`];
  if (inv.dates?.due) parts.push(`DT:${inv.dates.due.replace(/-/g, '')}`);
  const vs = String(inv.payment?.vs || '').replace(/\D/g, '').slice(0, 10);
  if (vs) parts.push(`X-VS:${vs}`);
  const ks = String(inv.payment?.ks || '').replace(/\D/g, '').slice(0, 10);
  if (ks) parts.push(`X-KS:${ks}`);
  if (inv.number) parts.push(`MSG:${clean((inv.lang === 'cs' ? 'Faktura ' : 'Invoice ') + inv.number, 60)}`);
  return parts.join('*');
}

// ---- Numbering ----
// The pattern uses {YYYY}, {YY}, {MM} and a run of N for the sequence: "{YYYY}-NNN" gives 2026-001.
export function nextNumber(pattern = '{YYYY}NNN', existing = [], date = new Date()) {
  const y = String(date.getFullYear()), mm = String(date.getMonth() + 1).padStart(2, '0');
  const filled = pattern.replace('{YYYY}', y).replace('{YY}', y.slice(2)).replace('{MM}', mm);
  // the sequence is the last run of N, so a prefix such as "INV" keeps its letter
  const runs = [...filled.matchAll(/N+/g)];
  const run = runs[runs.length - 1];
  if (!run) return filled;
  const [pre, post] = [filled.slice(0, run.index), filled.slice(run.index + run[0].length)];
  let max = 0;
  for (const n of existing) {
    if (typeof n !== 'string' || !n.startsWith(pre) || !n.endsWith(post)) continue;
    const mid = n.slice(pre.length, n.length - post.length);
    if (/^\d+$/.test(mid)) max = Math.max(max, +mid);
  }
  return pre + String(max + 1).padStart(run[0].length, '0') + post;
}

// ---- Legal check ----
// What the law asks for, by the supplier's VAT status. Each entry: key, ok, level ('required' | 'recommended').
export function legalCheck(inv) {
  const s = inv.supplier || {}, c = inv.client || {}, p = inv.payment || {};
  const t = totals(inv);
  const has = (v) => String(v ?? '').trim() !== '';
  const items = (inv.items || []).filter((i) => has(i.desc) && num(i.qty) * num(i.price) !== 0);
  const out = [];
  const add = (key, ok, level = 'required') => out.push({ key, ok: !!ok, level });
  add('number', has(inv.number));
  add('issued', has(inv.dates?.issued));
  add('supplierName', has(s.name));
  add('supplierAddress', has(s.street) && has(s.city));
  add('supplierIco', has(s.ico) ? validIco(s.ico) : false, has(s.ico) ? 'required' : 'recommended');
  add('registry', has(s.registry));
  add('clientName', has(c.name));
  add('clientAddress', has(c.street) && has(c.city), 'recommended');
  if (has(c.ico)) add('clientIco', validIco(c.ico) || !/^\d+$/.test(c.ico.replace(/\s/g, '')), 'recommended');
  add('items', items.length > 0);
  add('due', has(inv.dates?.due), 'recommended');
  if (p.method === 'transfer') add('account', has(p.account) || has(p.iban));
  if (has(p.iban)) add('iban', validIban(p.iban));
  if (has(p.account)) add('accountValid', !!parseCzAccount(p.account), 'recommended');
  if (s.vat === 'payer' || s.vat === 'identified') {
    add('supplierDic', validDic(s.dic));
    add('taxable', has(inv.dates?.taxable) || has(inv.dates?.issued));
    if (has(c.dic)) add('clientDic', validDic(c.dic));
  }
  if (inv.reverse) add('clientDicReverse', validDic(c.dic));
  return { list: out, missing: out.filter((x) => !x.ok && x.level === 'required').length, total: t.total };
}

// ---- Colour contrast (WCAG 2.2) ----
export function hexToRgb(hex) {
  let h = String(hex || '').replace('#', '').trim();
  if (h.length === 3) h = [...h].map((c) => c + c).join('');
  if (!/^[0-9a-f]{6}$/i.test(h)) return [0, 0, 0];
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}
export function luminance(hex) {
  const [r, g, b] = hexToRgb(hex).map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const [l1, l2] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return Math.round(((l1 + 0.05) / (l2 + 0.05)) * 100) / 100;
}
// The readable ink for a backdrop: of the candidates, the one with the highest ratio against every stop.
export function bestInk(stops, candidates = ['#f4f3f1', '#141415']) {
  const list = Array.isArray(stops) ? stops : [stops];
  let best = candidates[0], bestMin = -1;
  for (const c of candidates) {
    const m = Math.min(...list.map((s) => contrast(c, s)));
    if (m > bestMin) { bestMin = m; best = c; }
  }
  return { ink: best, ratio: bestMin, level: bestMin >= 7 ? 'AAA' : bestMin >= 4.5 ? 'AA' : bestMin >= 3 ? 'AA large' : 'fail' };
}

export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
