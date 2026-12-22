// Accounts and data, kept in this browser's localStorage. Passwords are stored only as a salted
// PBKDF2 hash; the data itself is plain JSON per account so it can be exported and imported.
const ROOT = 'invoiceit:v1';
const DATA = (email) => `invoiceit:data:${email}`;

const read = (k, fallback) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? fallback; } catch { return fallback; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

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
    if (!read(DATA(key), null)) write(DATA(key), emptyData(name.trim()));
    return r.users[key];
  },
  async signIn(email, password) {
    const r = this.root();
    const key = email.trim().toLowerCase();
    const u = r.users[key];
    if (!u || (await hash(password, u.salt)) !== u.hash) throw new Error('wrong');
    r.session = key;
    write(ROOT, r);
    return u;
  },
  signOut() { const r = this.root(); r.session = ''; write(ROOT, r); },
  deleteAccount() {
    const r = this.root();
    const key = r.session;
    if (!key) return;
    delete r.users[key];
    r.session = '';
    write(ROOT, r);
    try { localStorage.removeItem(DATA(key)); } catch {}
  },
  data() {
    const u = this.session();
    if (!u) return null;
    const d = read(DATA(u.email), null) || emptyData(u.name);
    const base = emptyData(u.name);
    return { ...base, ...d, profile: { ...base.profile, ...d.profile, supplier: { ...base.profile.supplier, ...(d.profile?.supplier || {}) }, payment: { ...base.profile.payment, ...(d.profile?.payment || {}) } }, settings: { ...base.settings, ...(d.settings || {}) } };
  },
  save(d) {
    const u = this.session();
    if (!u) return false;
    return write(DATA(u.email), d);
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
