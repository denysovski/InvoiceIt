// Accounts and data, kept in this browser's localStorage. Passwords are stored only as a salted
// PBKDF2 hash; the data itself is plain JSON per account so it can be exported and imported.
import { limitOf } from './plans.js?v=54';

const ROOT = 'invoiceit:v1';
const LIMIT_EVENT = 'store:full';
const DATA = (email) => `invoiceit:data:${email}`;

const read = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

// localStorage holds about 5 MB. Data that outgrows it moves to IndexedDB, which has room for gigabytes; localStorage then only
// says where it went. It is read once at the start and kept here, so the rest of the app can go on asking for it at any time.
const MOVED = 'idb';
const SMALL = 2e6; // characters; below this the data always lives in localStorage, where a save is finished at once
let big = { key: '', json: '' }, writing = Promise.resolve(), pending = 0, base = null;
// one connection stays open, so a save starts immediately and is not lost when the page is left right after it
const open = () => (base ||= new Promise((ok, no) => {
  const q = indexedDB.open(ROOT, 1);
  q.onupgradeneeded = () => q.result.createObjectStore('data');
  q.onerror = () => { base = null; no(q.error); };
  q.onsuccess = () => { q.result.onclose = q.result.onversionchange = () => { q.result.close(); base = null; }; ok(q.result); };
}));
const idb = (mode, fn) => open().then((db) => new Promise((ok, no) => { const tx = db.transaction('data', mode), rq = fn(tx.objectStore('data')); tx.oncomplete = () => ok(rq?.result); tx.onerror = tx.onabort = () => no(tx.error); }));
if (typeof addEventListener === 'function') addEventListener('beforeunload', (e) => { if (pending) e.preventDefault(); });
const readData = (key) => { const v = read(key, null); if (v !== MOVED && big.key !== key) return v; try { return big.key === key ? JSON.parse(big.json) : null; } catch { return null; } };
function writeData(key, json) {
  const moved = read(key, null) === MOVED;
  if (!moved || json.length < SMALL) {
    try {
      localStorage.setItem(key, json);
      if (moved) { big = { key: '', json: '' }; writing = writing.then(() => idb('readwrite', (s) => s.delete(key))).catch(() => {}); }
      return true;
    } catch { /* too large for localStorage */ }
  }
  if (typeof indexedDB === 'undefined') return false;
  big = { key, json };
  pending++;
  // the old copy in localStorage is replaced by the note only after the new one is safe
  writing = writing.then(() => idb('readwrite', (s) => s.put(json, key))).then(() => write(key, MOVED)).catch(() => dispatchEvent(new Event(LIMIT_EVENT))).then(() => { pending--; });
  return true;
}
const size = (json) => new TextEncoder().encode(json).length;

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join(''));
const hex = (buf) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');

async function hash(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 150000 }, key, 256);
  return hex(bits);
}

export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());

export function emptyData(name = '') {
  return {
    version: 1,
    profile: {
      supplier: { name, ico: '', dic: '', street: '', city: '', zip: '', region: '', country: '', email: '', phone: '', web: '', registry: '', vat: 'non' },
      payment: { account: '', iban: '', swift: '' },
      numbering: '{YYYY}NNN', dueDays: 14, lang: 'en', currency: 'CZK', logo: '', signature: '',
    },
    clients: [], invoices: [], presets: [],
    settings: { sidebar: 'open', backdrop: 'coal' },
  };
}

export const store = {
  root() { return read(ROOT, { users: {}, session: '' }); },
  session() {
    const r = this.root();
    return r.session && r.users[r.session] ? r.users[r.session] : null;
  },
  async signUp(name, email, password) {
    const r = this.root();
    const key = email.trim().toLowerCase();
    if (r.users[key]) throw new Error('exists');
    const salt = uid();
    r.users[key] = { name: name.trim(), email: key, salt, hash: await hash(password, salt), created: new Date().toISOString() };
    r.session = key;
    write(ROOT, r);
    if (!read(DATA(key), null)) writeData(DATA(key), JSON.stringify(emptyData(name.trim())));
    await this.ready();
    return r.users[key];
  },
  async signIn(email, password) {
    const r = this.root();
    const key = email.trim().toLowerCase();
    const u = r.users[key];
    if (!u || (await hash(password, u.salt)) !== u.hash) throw new Error('wrong');
    r.session = key;
    write(ROOT, r);
    await this.ready();
    return u;
  },
  // loads what lives in IndexedDB; must have finished before data() is asked for the first time
  async ready() {
    const u = this.session(), key = u && DATA(u.email);
    if (!key || read(key, null) !== MOVED || big.key === key) return;
    try { big = { key, json: (await idb('readonly', (s) => s.get(key))) || '' }; } catch { big = { key: '', json: '' }; }
  },
  // how many bytes the invoices, clients, logos and settings take
  used() {
    const u = this.session();
    if (!u) return 0;
    const key = DATA(u.email);
    if (big.key === key) return size(big.json);
    try { return size(localStorage.getItem(key) || ''); } catch { return 0; }
  },
  flushed() { return writing; },
  signOut() { const r = this.root(); r.session = ''; write(ROOT, r); },
  deleteAccount() {
    const r = this.root();
    const key = r.session;
    if (!key) return;
    delete r.users[key];
    r.session = '';
    write(ROOT, r);
    if (read(DATA(key), null) === MOVED) { big = { key: '', json: '' }; writing = writing.then(() => idb('readwrite', (s) => s.delete(DATA(key)))).catch(() => {}); }
    try { localStorage.removeItem(DATA(key)); } catch {}
  },
  data() {
    const u = this.session();
    if (!u) return null;
    const d = readData(DATA(u.email)) || emptyData(u.name);
    const base = emptyData(u.name);
    return { ...base, ...d, profile: { ...base.profile, ...d.profile, supplier: { ...base.profile.supplier, ...(d.profile?.supplier || {}) }, payment: { ...base.profile.payment, ...(d.profile?.payment || {}) } }, settings: { ...base.settings, ...(d.settings || {}) } };
  },
  save(d) {
    const u = this.session();
    if (!u) return false;
    const json = JSON.stringify(d), now = size(json);
    // over the limit of the plan nothing more is added; making it smaller always works
    if (now > limitOf(d.settings?.plan) && now > this.used()) { dispatchEvent(new Event(LIMIT_EVENT)); return false; }
    return writeData(DATA(u.email), json);
  },
  // read, change, save in one step
  update(fn) {
    const d = this.data();
    if (!d) return null;
    const out = fn(d);
    this.save(d);
    return out === undefined ? d : out;
  },
  importData(obj) {
    if (!obj || typeof obj !== 'object' || obj.app !== 'InvoiceIt' || !obj.data || !Array.isArray(obj.data.invoices)) throw new Error('bad');
    const d = { ...emptyData(), ...obj.data };
    this.save(d);
    return d;
  },
  exportData() {
    return { app: 'InvoiceIt', version: 1, exported: new Date().toISOString(), data: this.data() };
  },
};
