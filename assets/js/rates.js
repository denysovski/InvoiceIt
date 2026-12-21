// Exchange rates for showing totals in one currency. Rates come from the European Central Bank
// (through frankfurter.dev, with open.er-api.com as a fallback), are kept in localStorage and refreshed
// every ten minutes while the app is open. The ECB publishes once each working day around 16:00 CET.
const KEY = 'invoiceit:rates';
const SOURCES = [
  ['https://api.frankfurter.dev/v1/latest?base=EUR', (j) => ({ rates: { EUR: 1, ...j.rates }, date: j.date, source: 'ECB (frankfurter.dev)' })],
  ['https://open.er-api.com/v6/latest/EUR', (j) => ({ rates: j.rates, date: (j.time_last_update_utc || '').slice(5, 16), source: 'open.er-api.com' })],
];
export const DISPLAY_CURRENCIES = ['CZK', 'EUR', 'USD', 'GBP', 'PLN', 'CHF'];

let state = null;
try { state = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch { state = null; }
const subs = new Set();
export const onRates = (fn) => { subs.add(fn); return () => subs.delete(fn); };
export const ratesInfo = () => state;

// amount in `from` expressed in `to`; null when a rate is missing
export function convert(amount, from = 'CZK', to = 'CZK') {
  if (from === to) return amount;
  const r = state?.rates;
  if (!r || !r[from] || !r[to]) return null;
  return (amount / r[from]) * r[to];
}

let busy = null;
export function refreshRates(force = false) {
  if (busy) return busy;
  if (!force && state && Date.now() - state.at < 10 * 60e3) return Promise.resolve(state);
  busy = (async () => {
    for (const [url, read] of SOURCES) {
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) continue;
        const next = { ...read(await res.json()), at: Date.now() };
        if (!next.rates?.CZK) continue;
        state = next;
        try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full: keep in memory */ }
        subs.forEach((fn) => fn(state));
        return state;
      } catch { /* offline or blocked: try the next source */ }
    }
    return state;
  })().finally(() => { busy = null; });
  return busy;
}

if (typeof window !== 'undefined') {
  refreshRates();
  setInterval(() => { if (!document.hidden) refreshRates(); }, 10 * 60e3);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshRates(); });
}
