// Fills town, region and country from the postcode and the street.
// First from our own list of Czech postcodes (GeoNames, CC BY 4.0), at once and offline. When the person leaves the
// field, OpenStreetMap (Nominatim) is asked for the exact place, in any country: only street, postcode and country go out.
import { getLang } from './i18n.js?v=54';
import { suggest } from './fields.js?v=54';

let table = null;
const load = () => (table ||= fetch(new URL('../data/psc-cz.json?v=37', import.meta.url)).then((r) => r.json()).catch(() => { table = null; return { regions: [], codes: {} }; }));
const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^\p{L}\d]+/gu, ' ').trim();

// what the Czech list says: the main town, or the village when the street line names it ("Panenská Rozsíčka 33")
export function lookupPsc(data, digits, street = '') {
  const row = data.codes?.[digits];
  if (!row) return null;
  const at = row.indexOf(';'), head = row.slice(0, at), places = row.slice(at + 1).split('|');
  const s = plain(street).replace(/\bc p\b/g, '').replace(/\s*\d.*$/, '').trim();
  const named = s && places.find((p) => plain(p) === s);
  return { city: named || places[0], sure: !!named || !head.endsWith('?'), named: !!named, places, region: data.regions[parseInt(head, 10)] || '' };
}

// country names in both languages to a two-letter code
let codes = null;
export function countryCode(name) {
  if (!codes) {
    codes = { usa: 'us', us: 'us', uk: 'gb', 'great britain': 'gb', 'czech republic': 'cz', czechia: 'cz', cesko: 'cz', 'ceska republika': 'cz', cr: 'cz', 'slovenska republika': 'sk' };
    const names = ['en', 'cs'].map((l) => new Intl.DisplayNames(l, { type: 'region', fallback: 'none' }));
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    for (const a of A) for (const b of A) for (const n of names) { let v; try { v = n.of(a + b); } catch { /* not a region */ } if (v) codes[plain(v)] ||= (a + b).toLowerCase(); }
  }
  return codes[plain(name)] || '';
}

const cache = new Map();
let last = 0, chain = Promise.resolve();
function ask(params) {
  const q = new URLSearchParams({ format: 'jsonv2', addressdetails: '1', limit: '5', 'accept-language': getLang(), ...params }).toString();
  if (!cache.has(q)) {
    // at most one question a second, one after another, as the service asks
    const job = chain.then(async () => {
      const wait = last + 1100 - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      last = Date.now();
      const r = await fetch(`https://nominatim.openstreetmap.org/search?${q}`, { signal: AbortSignal.timeout?.(8000) });
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
    chain = job.catch(() => {});
    cache.set(q, job.catch(() => { cache.delete(q); return []; }));
  }
  return cache.get(q);
}
const squash = (s) => String(s || '').replace(/[^a-z0-9]/gi, '').toUpperCase();
export function readPlace(list, zip) {
  const hit = list.find((x) => squash(x.address?.postcode).startsWith(squash(zip)) || (squash(x.address?.postcode).length >= 3 && squash(zip).startsWith(squash(x.address.postcode))));
  if (!hit) return null;
  const a = hit.address, city = a.city || a.town || a.village || a.municipality || a.hamlet || a.suburb || '';
  return { city, region: a.state || a.region || a.province || a.city || a.county || '', country: a.country || '', code: a.country_code || '' };
}

const keyOf = (el) => el.name || el.dataset?.k || '';
const PART = /(^|\.)(street|zip|city|region|country)$/;
function group(el) {
  const attr = el.name ? 'name' : 'data-k', base = keyOf(el).replace(/[a-z]+$/, '');
  const root = el.closest('form, .ed-form, .view') || document;
  return Object.fromEntries(['street', 'zip', 'city', 'region', 'country'].map((k) => [k, root.querySelector(`[${attr}="${base}${k}"]`)]));
}
function put(el, v) {
  if (!el || !v || el.dataset.auto === '0') return;
  el.dataset.auto = '1';
  if (el.value === v) return;
  el.value = v;
  el.dispatchEvent(new Event('input', { bubbles: true }));
  el.dispatchEvent(new Event('change', { bubbles: true }));
}
const czech = (g) => { const c = countryCode(g.country?.value); return !g.country?.value.trim() || g.country.dataset.auto === '1' || c === 'cz'; };

async function fromList(g) {
  const digits = g.zip.value.replace(/\s/g, '');
  if (!/^\d{5}$/.test(digits) || !czech(g)) return null;
  const hit = lookupPsc(await load(), digits, g.street?.value);
  if (!hit || g.zip.value.replace(/\s/g, '') !== digits) return null;
  return { ...hit, digits };
}
function fillLocal(g, hit) {
  put(g.city, hit.city);
  put(g.region, hit.region);
  put(g.country, getLang() === 'cs' ? 'Česká republika' : 'Czech Republic');
  if (g.city) suggest(g.city, hit.places);
}
async function fromMap(g) {
  const zip = g.zip.value.trim(), street = g.street?.value.trim() || '';
  if (zip.length < 3) return;
  const stamp = `${street}|${zip}|${g.country?.dataset.auto === '0' ? g.country.value : ''}`;
  if (g.zip.dataset.asked === stamp) return;
  g.zip.dataset.asked = stamp;
  const local = await fromList(g);
  const typed = g.country?.value.trim() && g.country.dataset.auto !== '1' ? countryCode(g.country.value) : '';
  const words = /\p{L}{2}/u.test(street) ? street : '';
  const near = typed || (local ? 'cz' : '');
  const only = (c) => (c ? { countrycodes: c } : {});
  let p = null;
  if (words) p = readPlace(await ask({ street: words, postalcode: zip, ...only(typed) }), zip);
  if (!p && near) p = readPlace(await ask({ postalcode: zip, ...only(near) }), zip);
  if (!p && !words && !near) p = readPlace(await ask({ postalcode: zip }), zip);
  if (!p || g.zip.value.trim() !== zip) return;
  if (p.code === 'cz' && local) {
    // the list knows Prague districts and villages better; the map decides which of the places it is
    const same = local.places.find((x) => plain(x) === plain(p.city));
    p.city = local.named ? local.city : same || (local.sure ? local.city : p.city);
    p.region = local.region || p.region;
    p.country = getLang() === 'cs' ? 'Česká republika' : 'Czech Republic';
  }
  put(g.city, p.city); put(g.region, p.region); put(g.country, p.country);
}

if (typeof document !== 'undefined') {
  document.addEventListener('input', async (e) => {
    const el = e.target;
    if (!e.isTrusted || !el.matches?.('input') || !PART.test(keyOf(el))) return;
    const part = PART.exec(keyOf(el))[2];
    if (part === 'city' || part === 'region' || part === 'country') { el.dataset.auto = el.value.trim() ? '0' : ''; return; }
    const g = group(el);
    if (!g.zip) return;
    if (part === 'zip') {
      // a new postcode replaces what was there before, unless it was typed by hand in this visit
      for (const k of ['city', 'region', 'country']) if (g[k] && g[k].dataset.auto !== '0') g[k].dataset.auto = k === 'country' && g[k].value.trim() && g[k].dataset.auto !== '1' ? '0' : '1';
    } else if (!g.city || (g.city.value.trim() && g.city.dataset.auto !== '1')) return;
    const hit = await fromList(g);
    if (!hit) return;
    if (part === 'zip') { const v = `${hit.digits.slice(0, 3)} ${hit.digits.slice(3)}`; if (g.zip.value !== v) { g.zip.value = v; g.zip.dispatchEvent(new Event('input', { bubbles: true })); } g.zip.dataset.edited = '1'; }
    fillLocal(g, hit);
  });
  document.addEventListener('input', (e) => { if (e.isTrusted && PART.test(keyOf(e.target))) e.target.dataset.edited = '1'; });
  document.addEventListener('focusout', (e) => {
    const el = e.target;
    if (!el.matches?.('input') || !/(^|\.)(street|zip|country)$/.test(keyOf(el)) || el.dataset.edited !== '1') return;
    delete el.dataset.edited;
    const g = group(el);
    if (g.zip?.value.trim() && [g.city, g.region, g.country].some((x) => x && (!x.value.trim() || x.dataset.auto === '1'))) fromMap(g);
  });
}
