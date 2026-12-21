// Field checks shown while people type: email, full name, phone with its country code, Czech account
// number, IBAN, IČO and DIČ. A field is checked by its name (or data-k), so templates need no extra markup.
import { t, getLang } from './i18n.js';
import { parseCzAccount, validIban, validIco, validDic } from './invoice.js';
import { DIAL } from './dialcodes.js';

export const validEmail = (v) => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)*\.[a-z]{2,}$/i.test(String(v).trim());
// a person's name: at least a first name and a surname, letters only (with hyphens and apostrophes)
export const validFullName = (v) => { const w = String(v).trim().split(/\s+/); return w.length >= 2 && w.every((x) => /^[\p{L}][\p{L}'’.-]*$/u.test(x)); };
const flag = (r) => String.fromCodePoint(...[...r].map((c) => 127397 + c.charCodeAt(0)));
const region = (r) => DIAL.find((d) => d[0] === r);

// which check a field gets, from its key
function kind(el) {
  if (el.dataset.v) return el.dataset.v;
  const k = (el.name || el.dataset.k || '').toLowerCase();
  if (el.closest('[data-auth-form]') && k === 'name') return 'fullname';
  if (/(^|\.)email$/.test(k)) return 'email';
  if (/(^|\.)account$/.test(k)) return 'account';
  if (/(^|\.)iban$/.test(k)) return 'iban';
  if (/(^|\.)ico$/.test(k)) return 'ico';
  if (/(^|\.)dic$/.test(k)) return 'dic';
  return '';
}
function check(el) {
  const v = el.value.trim(), k = kind(el);
  if (!k || !v) return '';
  switch (k) {
    case 'email': return validEmail(v) ? '' : t('v.email');
    case 'fullname': return validFullName(v) ? '' : t('v.name');
    case 'account': return parseCzAccount(v) || validIban(v) ? '' : t('v.account');
    case 'iban': return validIban(v) ? '' : t('v.iban');
    case 'ico': return validIco(v) ? '' : t('v.ico');
    case 'dic': return validDic(v) ? '' : t('v.dic');
    case 'phone': {
      const d = region(el.closest('.phone')?.querySelector('[data-dial]')?.value || 'CZ');
      const n = v.replace(/\D/g, '').length;
      if (!/^[\d\s()-]+$/.test(v)) return t('v.phoneChars');
      return !d || !d[2].length || d[2].includes(n) ? '' : t('v.phone', { n: d[2].join(' / '), c: countryName(d[0]) });
    }
    default: return '';
  }
}
const names = {};
export const countryName = (r) => {
  const l = getLang();
  if (r === 'CZ' && l === 'cs') return 'Česká republika';
  try { names[l] ||= new Intl.DisplayNames([l === 'cs' ? 'cs' : 'en'], { type: 'region' }); return names[l].of(r) || r; } catch { return r; }
};
export function showCheck(el) {
  const msg = check(el);
  const field = el.closest('.field') || el.parentElement;
  let out = field.querySelector(':scope > .field-err');
  if (msg) {
    if (!out) { out = document.createElement('span'); out.className = 'field-err'; out.id = `err-${Math.random().toString(36).slice(2, 8)}`; field.append(out); }
    out.textContent = msg;
    el.setAttribute('aria-invalid', 'true');
    el.setAttribute('aria-describedby', out.id);
  } else {
    out?.remove();
    if (el.getAttribute('aria-invalid') === 'true' && kind(el)) el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
  }
  return !msg;
}
// checks every field in a form; focuses the first wrong one
export function checkAll(root) {
  let first = null;
  root.querySelectorAll('input').forEach((el) => { if (!el.hidden && kind(el) && !showCheck(el) && !first) first = el; });
  first?.focus();
  return !first;
}
// fields are checked when you leave them, and again on every key once they showed an error
if (typeof document !== 'undefined') {
  document.addEventListener('focusout', (e) => { if (e.target.matches?.('input') && kind(e.target)) showCheck(e.target); });
  document.addEventListener('input', (e) => { if (e.target.matches?.('input[aria-invalid="true"]') && kind(e.target)) showCheck(e.target); });
}

function splitPhone(value) {
  const raw = String(value || '').trim();
  const m = raw.match(/^\+(\d{1,4})\s*(.*)$/);
  if (m) {
    for (let len = Math.min(4, m[1].length); len >= 1; len--) {
      const code = +m[1].slice(0, len);
      const hits = DIAL.filter((d) => d[1] === code);
      if (hits.length) return [(hits.find((d) => d[3]) || hits[0])[0], (m[1].slice(len) + ' ' + m[2]).trim()];
    }
  }
  return ['CZ', raw];
}
export function syncPhones(root = document) { root.querySelectorAll('input[type="tel"][hidden]').forEach((o) => o._phoneRefresh?.()); }

// Phone fields: a country code picker plus the number. The original input stays (hidden) and holds "+420 777 123 456".
export function enhancePhones(root = document) {
  const lang = getLang();
  root.querySelectorAll('input[type="tel"]:not([data-phoned])').forEach((orig) => {
    orig.dataset.phoned = '1';
    const [reg, num] = splitPhone(orig.value);
    const list = DIAL.map((d) => [d, countryName(d[0])]).sort((a, b) => a[1].localeCompare(b[1], lang));
    const wrap = document.createElement('div');
    wrap.className = 'phone';
    const sel = document.createElement('select');
    sel.dataset.dial = '';
    sel.setAttribute('aria-label', t('v.dial'));
    sel.innerHTML = list.map(([d, n]) => `<option value="${d[0]}" ${d[0] === reg ? 'selected' : ''}>${flag(d[0])} +${d[1]}  ${n}</option>`).join('');
    const inp = document.createElement('input');
    inp.type = 'tel'; inp.inputMode = 'tel'; inp.autocomplete = 'tel-national'; inp.value = num; inp.dataset.v = 'phone'; inp.dataset.phoned = '1';
    inp.placeholder = '777 123 456';
    if (orig.id) { inp.id = orig.id; orig.removeAttribute('id'); }
    const label = orig.closest('label');
    orig.hidden = true;
    orig.after(wrap);
    wrap.append(sel, inp);
    // a <label> may wrap only one control, so the label now points at the number
    if (label && label.tagName === 'LABEL') { const div = document.createElement('div'); div.className = label.className; while (label.firstChild) div.append(label.firstChild); label.replaceWith(div); }
    const sync = () => {
      const d = region(sel.value);
      const digits = inp.value.trim();
      orig.value = digits ? `+${d[1]} ${digits}` : '';
      orig.dispatchEvent(new Event('input', { bubbles: true }));
    };
    inp.addEventListener('input', sync);
    // when a script fills the hidden input (e.g. "fill from profile"), show it in the picker and number
    orig._phoneRefresh = () => { const [r, n] = splitPhone(orig.value); sel.value = r; inp.value = n; sel.dispatchEvent(new Event('sync')); };
    sel.addEventListener('change', () => { sync(); if (inp.value) showCheck(inp); });
  });
}

// ---- Czech postcodes: type a PSČ and the town and country fill in (GeoNames data, CC BY 4.0) ----
let pscData = null;
const loadPsc = () => (pscData ||= fetch(new URL('../data/psc-cz.json', import.meta.url)).then((r) => r.json()).catch(() => ({})));
const sibling = (el, from, to) => {
  const key = el.name ? 'name' : 'data-k';
  const v = (el.getAttribute(key) || '').replace(new RegExp(from + '$'), to);
  return (el.form || el.closest('form, .dlg-card, .view, .ed-form') || document).querySelector(`[${key}="${v}"]`);
};
const setVal = (el, v) => { if (!el) return; el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
async function fillFromPsc(zipEl) {
  const digits = zipEl.value.replace(/\D/g, '');
  if (digits.length !== 5) return;
  const data = await loadPsc();
  const hit = data[digits];
  if (!hit) return;
  const places = hit.split('|');
  if (zipEl.value !== `${digits.slice(0, 3)} ${digits.slice(3)}`) setVal(zipEl, `${digits.slice(0, 3)} ${digits.slice(3)}`);
  const city = sibling(zipEl, 'zip', 'city'), country = sibling(zipEl, 'zip', 'country');
  if (city) {
    // the likely town goes in; every other place with this postcode is offered as a suggestion
    let list = document.getElementById(`psc-${digits}`);
    if (!list) { list = document.createElement('datalist'); list.id = `psc-${digits}`; list.innerHTML = places.map((p) => `<option value="${p.replace(/"/g, '&quot;')}">`).join(''); document.body.append(list); }
    city.setAttribute('list', list.id);
    if (!city.value.trim() || city.dataset.auto === '1') { setVal(city, places[0]); city.dataset.auto = '1'; }
  }
  if (country && (!country.value.trim() || country.dataset.auto === '1')) { setVal(country, getLang() === 'cs' ? 'Česká republika' : 'Czech Republic'); country.dataset.auto = '1'; }
}
if (typeof document !== 'undefined') {
  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el.matches?.('input')) return;
    const k = el.name || el.dataset.k || '';
    if (/(^|\.)zip$/.test(k) && e.isTrusted) fillFromPsc(el);
    if (/(^|\.)(city|country)$/.test(k) && e.isTrusted) el.dataset.auto = '0';
  });
}

// ---- Register entry: pick the kind instead of writing the sentence by hand ----
const COURTS = ['Městský soud v Praze', 'Krajský soud v Brně', 'Krajský soud v Ostravě', 'Krajský soud v Plzni', 'Krajský soud v Českých Budějovicích', 'Krajský soud v Hradci Králové', 'Krajský soud v Ústí nad Labem'];
const SECTIONS = ['C', 'B', 'A', 'Pr', 'L', 'U', 'Dr'];
const TRADE = 'Fyzická osoba zapsaná v živnostenském rejstříku.';
export function enhanceRegistry(root = document) {
  root.querySelectorAll('input[name$="registry"]:not([data-reg]), input[data-k$="registry"]:not([data-reg])').forEach((orig) => {
    orig.dataset.reg = '1';
    const cs = getLang() === 'cs';
    const v = orig.value.trim();
    const m = v.match(/zapsaná v obchodním rejstříku vedeném (.+?), oddíl (\w+), vložka (\d+)/);
    const kind = !v ? '' : v === TRADE ? 'trade' : m ? 'court' : 'other';
    const wrap = document.createElement('div');
    wrap.className = 'reg';
    wrap.innerHTML = `<select data-reg-kind aria-label="${cs ? 'Druh zápisu' : 'Kind of entry'}">
        <option value="" ${kind === '' ? 'selected' : ''}>${cs ? 'Vyberte druh zápisu' : 'Choose the kind of entry'}</option>
        <option value="trade" ${kind === 'trade' ? 'selected' : ''}>${cs ? 'Živnostenský rejstřík (OSVČ)' : 'Trade register (sole trader)'}</option>
        <option value="court" ${kind === 'court' ? 'selected' : ''}>${cs ? 'Obchodní rejstřík (firma)' : 'Commercial register (company)'}</option>
        <option value="other" ${kind === 'other' ? 'selected' : ''}>${cs ? 'Jiný zápis' : 'Other entry'}</option></select>
      <div class="reg-court" ${kind === 'court' ? '' : 'hidden'}>
        <select data-reg-court aria-label="${cs ? 'Soud' : 'Court'}">${COURTS.map((c) => `<option ${m && m[1] === c ? 'selected' : ''}>${c}</option>`).join('')}</select>
        <select data-reg-sec aria-label="${cs ? 'Oddíl' : 'Section'}">${SECTIONS.map((s) => `<option ${m && m[2] === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
        <input data-reg-no inputmode="numeric" maxlength="7" placeholder="${cs ? 'Vložka' : 'Insert no.'}" aria-label="${cs ? 'Vložka' : 'Insert number'}" value="${m ? m[3] : ''}">
      </div>`;
    orig.after(wrap);
    const label = orig.closest('label');
    if (label) { const div = document.createElement('div'); div.className = label.className; while (label.firstChild) div.append(label.firstChild); label.replaceWith(div); }
    const other = orig;
    other.placeholder = cs ? 'Text zápisu' : 'Entry text';
    const sync = () => {
      const k = wrap.querySelector('[data-reg-kind]').value;
      wrap.querySelector('.reg-court').hidden = k !== 'court';
      other.hidden = k !== 'other';
      let text = other.value;
      if (k === 'trade') text = TRADE;
      if (k === '') text = '';
      if (k === 'court') { const no = wrap.querySelector('[data-reg-no]').value.replace(/\D/g, ''); text = `Společnost zapsaná v obchodním rejstříku vedeném ${wrap.querySelector('[data-reg-court]').value}, oddíl ${wrap.querySelector('[data-reg-sec]').value}, vložka ${no}.`; }
      if (k !== 'other' && orig.value !== text) { orig.value = text; orig.dispatchEvent(new Event('input', { bubbles: true })); }
    };
    other.hidden = kind !== 'other';
    wrap.addEventListener('change', sync);
    wrap.addEventListener('input', (e) => { if (e.target.matches('[data-reg-no]')) sync(); });
  });
}

// after a script changed the entry (fill from profile), rebuild the pickers from the new text
export function syncRegistry(root = document) {
  root.querySelectorAll('input[data-reg]').forEach((o) => { o.nextElementSibling?.classList.contains('reg') && o.nextElementSibling.remove(); delete o.dataset.reg; o.hidden = false; });
  enhanceRegistry(root);
}
