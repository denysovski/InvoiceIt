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
