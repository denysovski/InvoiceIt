// The plans. Prices in CZK a month: paid by the month, and paid for a year at once. Free is the only one that can be used today.
export const SAVE = 20;
export const PLANS = [
  { id: 'free', gb: 10, price: [0, 0] },
  { id: 'solo', gb: 100, price: [149, 119] },
  { id: 'firm', gb: 1000, price: [390, 312], best: true, later: true },
  { id: 'enterprise', gb: null, price: null, later: true },
];
export const limitOf = (id) => (PLANS.find((p) => p.id === id)?.gb || PLANS[0].gb) * 1e9;
export const percent = (used, limit) => Math.min(100, (used / limit) * 100);
// 0.3 MB, 36.2 GB, 1 TB
export function bytes(n, lang = 'en') {
  const [d, u] = n >= 1e12 ? [1e12, 'TB'] : n >= 1e9 ? [1e9, 'GB'] : n >= 1e5 ? [1e6, 'MB'] : [1e3, 'kB'], v = n / d;
  return `${v.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: v < 100 ? 1 : 0 })} ${u}`;
}
