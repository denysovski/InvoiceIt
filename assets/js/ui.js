// Small pieces shared by the landing page and the app.
import Lenis from './vendor/lenis.mjs?v=54';
import { renderInvoice } from './templates.js?v=54';
import { t } from './i18n.js?v=54';
import { ownScrollbars } from './bars.js?v=54';

ownScrollbars();

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// An A4 sheet that scales to the width of its frame. One observer serves every frame on the page.
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((entries) => {
  for (const e of entries) e.target.style.setProperty('--s', (e.contentRect.width / 794).toFixed(4));
}) : null;
export function sheetFrame(inv, cls = '') {
  const f = document.createElement('div');
  f.className = `sheet-frame ${cls}`.trim();
  f.innerHTML = renderInvoice(inv);
  ro?.observe(f);
  return f;
}
export function fillFrame(frame, inv) {
  frame.innerHTML = renderInvoice(inv);
  if (!frame.dataset.observed) { ro?.observe(frame); frame.dataset.observed = '1'; }
}

let lenis = null;
export function smoothScroll() {
  if (reduceMotion() || lenis) return lenis;
  lenis = new Lenis({ duration: 1.1, easing: (x) => 1 - Math.pow(1 - x, 4), smoothWheel: true, anchors: { offset: -72 } });
  const raf = (time) => { lenis.raf(time); requestAnimationFrame(raf); };
  requestAnimationFrame(raf);
  return lenis;
}
export const getLenis = () => lenis;

// Reveal on scroll, once.
export function reveals(root = document) {
  const els = $$('.rv:not(.in)', root);
  if (!('IntersectionObserver' in window) || reduceMotion()) { els.forEach((e) => e.classList.add('in')); return; }
  const io = new IntersectionObserver((list) => {
    for (const e of list) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  els.forEach((e) => io.observe(e));
}

export function toast(msg, action) {
  let box = $('.toasts');
  if (!box) { box = document.createElement('div'); box.className = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span></span>`;
  el.firstChild.textContent = msg;
  if (action) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = action.label;
    b.addEventListener('click', () => { action.run(); close(); });
    el.append(b);
  }
  box.append(el);
  let timer = setTimeout(close, action ? 6000 : 3200);
  function close() { clearTimeout(timer); el.classList.add('out'); el.addEventListener('animationend', () => el.remove(), { once: true }); setTimeout(() => el.remove(), 500); }
  return close;
}

// Every window opens and closes here: the close button, Escape and a click beside it all let it fade through.
export function openDialog(d, onClose) {
  let done = false, downOutside = false;
  const close = (value = '') => {
    if (done) return;
    done = true;
    closeSel(true);
    onClose?.(value);
    d.classList.add('out');
    setTimeout(() => { d.close(); d.remove(); if (!document.querySelector('dialog[open]')) { document.documentElement.classList.remove('has-dlg'); lenis?.start(); } }, reduceMotion() ? 0 : 200);
  };
  document.body.append(d);
  // the smooth page scroll rests while a window is open, and the wheel belongs to whatever scrolls inside it
  d.querySelectorAll('.dlg-card').forEach((c) => c.setAttribute('data-lenis-prevent', ''));
  lenis?.stop();
  document.documentElement.classList.add('has-dlg');
  d.addEventListener('cancel', (e) => { if (e.target !== d) return; e.preventDefault(); close(); });
  // the press must start outside too, so selecting text and letting go beside the window keeps it open
  const outside = (e) => { if (e.target !== d) return false; const r = d.getBoundingClientRect(); return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom; };
  d.addEventListener('pointerdown', (e) => { downOutside = outside(e); });
  d.addEventListener('click', (e) => { if (downOutside && outside(e)) close(); if (e.target.closest?.('[data-x]')) close(); });
  d.querySelector('form[method="dialog"]')?.addEventListener('submit', (e) => { e.preventDefault(); close(e.submitter?.value || 'yes'); });
  d.showModal();
  return close;
}
// where a list, calendar or bubble belongs: inside the open window, otherwise it would stay under it
export const layerOf = (el) => el.closest?.('dialog[open]') || document.body;

// The question is the title, what happens stands under it, and the buttons say what they do.
export function confirmDialog(message, { ok = t('c.confirm'), no = t('c.cancel'), danger = false } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `<form method="dialog" class="dlg-card"><h2 class="dlg-q" id="dlg-q"></h2><p class="dlg-msg"></p><div class="dlg-actions"><button class="btn btn--quiet" value="no">${no}</button><button class="btn ${danger ? 'btn--danger' : 'btn--primary'}" value="yes">${ok}</button></div></form>`;
    const [, q, rest] = message.match(/^(.+?[?“”]\??)\s+(.+)$/s) || [0, message, ''];
    d.setAttribute('aria-labelledby', 'dlg-q');
    d.querySelector('.dlg-q').textContent = q;
    const msg = d.querySelector('.dlg-msg'); if (rest) msg.textContent = rest; else msg.remove();
    openDialog(d, (v) => resolve(v === 'yes'));
    d.querySelector(danger ? '[value="no"]' : '[value="yes"]').focus();
  });
}
export function promptDialog(label, value = '') {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `<form method="dialog" class="dlg-card" novalidate><label class="field"><span></span><input name="v" maxlength="80"></label><div class="dlg-actions"><button class="btn btn--quiet" type="button" data-x>${t('c.cancel')}</button><button class="btn btn--primary" value="yes">${t('c.save')}</button></div></form>`;
    d.querySelector('span').textContent = label;
    const input = d.querySelector('input');
    input.value = value;
    d.querySelector('form').addEventListener('submit', (e) => { if (!input.value.trim()) { e.preventDefault(); e.stopImmediatePropagation(); input.setAttribute('aria-invalid', 'true'); input.focus(); } });
    openDialog(d, (v) => resolve(v === 'yes' ? input.value.trim() : null));
    input.select();
  });
}

// Cards with .hov get a soft light that drifts after the pointer (set as --mx / --my on the card).
// The light eases towards the pointer, so it flows across the card instead of sticking to it.
if (typeof document !== 'undefined') {
  let card = null, tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  const step = () => {
    x += (tx - x) * 0.12; y += (ty - y) * 0.12;
    card.style.setProperty('--mx', `${x.toFixed(1)}px`); // proui-ignore SL-34: a light inside cards only, asked for by the owner (DB-36)
    card.style.setProperty('--my', `${y.toFixed(1)}px`); // proui-ignore SL-34: same card light
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(step) : 0;
  };
  document.addEventListener('pointermove', (e) => {
    const c = e.target.closest?.('.hov');
    if (!c) return;
    const r = c.getBoundingClientRect();
    tx = e.clientX - r.left; ty = e.clientY - r.top;
    if (c !== card) { card = c; x = tx; y = ty; }
    if (!raf) raf = requestAnimationFrame(step);
  }, { passive: true });
}

// ---- Custom select ----
// The native <select> stays in the page (hidden) and keeps the value, so forms and listeners work as before.
// A button shows the value; a listbox opens under it (or above, when there is no room) and stays inside the window.
const chev = '<svg class="icon" aria-hidden="true"><use href="#i-chev"/></svg>';
const tick = '<svg class="icon" aria-hidden="true"><use href="#i-check"/></svg>';
let selOpen = null;
let selSeq = 0;
export function enhanceSelects(root = document) {
  root.querySelectorAll('select:not([data-enh])').forEach((sel) => {
    sel.dataset.enh = '1';
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    const wrap = document.createElement('div');
    wrap.className = 'sel' + (sel.dataset.chip != null ? ' sel--chip' : '');
    sel.before(wrap);
    wrap.append(sel);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sel-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    btn.setAttribute('aria-expanded', 'false');
    const label = sel.closest('label')?.querySelector('span')?.textContent?.trim() || sel.getAttribute('aria-label') || document.querySelector(`label[for="${sel.id}"]`)?.textContent?.trim() || '';
    if (label) btn.setAttribute('aria-label', label);
    if (sel.id) { btn.id = sel.id + '-btn'; document.querySelector(`label[for="${sel.id}"]`)?.setAttribute('for', btn.id); }
    btn.innerHTML = `<span></span>${chev}`;
    wrap.append(btn);
    // a click on the surrounding <label> must open the list, not the hidden select
    sel.closest('label')?.addEventListener('click', (e) => { if (!e.target.closest('.sel')) { e.preventDefault(); btn.focus(); } });
    const sync = () => { btn.firstChild.textContent = sel.selectedOptions[0]?.textContent ?? ''; };
    sel._sync = sync;
    sync();
    btn.addEventListener('click', () => (selOpen?.btn === btn ? closeSel() : openSel(sel, btn)));
    btn.addEventListener('keydown', (e) => {
      if (['ArrowDown', 'ArrowUp'].includes(e.key) && selOpen?.btn !== btn) { e.preventDefault(); openSel(sel, btn); }
    });
  });
}
export function setSelect(sel, value) { sel.value = value; sel._sync?.(); }
export function syncSelects(root = document) { root.querySelectorAll('select[data-enh]').forEach((s) => s._sync?.()); }

function openSel(sel, btn) {
  closeSel(true);
  const pop = document.createElement('div');
  pop.className = 'sel-pop';
  pop.setAttribute('role', 'listbox');
  pop.id = 'sel-pop-' + ++selSeq;
  pop.tabIndex = -1;
  const opts = [...sel.options];
  pop.innerHTML = opts.map((o, i) => `<div class="sel-opt" role="option" id="${pop.id}-${i}" data-i="${i}" aria-selected="${o.selected}"><span></span>${tick}</div>`).join('');
  pop.querySelectorAll('.sel-opt span').forEach((s, i) => { s.textContent = opts[i].textContent; });
  // long lists (time zones, phone codes) get a search line at the top
  const os = [...pop.children];
  let shown = opts.map((_, i) => i);
  let find = null;
  if (opts.length > 24) {
    find = document.createElement('input');
    find.className = 'sel-find';
    find.type = 'text'; find.autocomplete = 'off'; find.spellcheck = false;
    find.placeholder = document.documentElement.lang === 'cs' ? 'Hledat' : 'Search';
    find.setAttribute('aria-label', find.placeholder);
    pop.prepend(find);
    const flat = (x) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    find.addEventListener('input', (e) => {
      e.stopPropagation();
      const q = flat(find.value.trim());
      shown = opts.map((_, i) => i).filter((i) => flat(opts[i].textContent).includes(q));
      os.forEach((o, i) => { o.hidden = !shown.includes(i); });
      if (shown.length) mark(shown[0]);
    });
  }
  // Lenis must not take the wheel while the pointer is over the list: the list scrolls, the page stays
  pop.setAttribute('data-lenis-prevent', '');
  layerOf(btn).append(pop);
  // as wide as the longest option needs (up to the window), never narrower than the field
  pop.style.width = 'max-content';
  const w = Math.max(btn.getBoundingClientRect().width, Math.min(pop.scrollWidth + 8, 520, innerWidth - 16));
  const fullH = pop.scrollHeight;
  let up = null;
  // the list stays attached to its field while the page scrolls under it
  const place = () => {
    const r = btn.getBoundingClientRect();
    const below = innerHeight - r.bottom - 12, above = r.top - 12;
    if (up === null) up = below < Math.min(fullH, 320) && above > below;
    pop.style.width = `${w}px`;
    pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
    pop.style.maxHeight = `${Math.max(120, Math.min(400, up ? above : below))}px`;
    if (up) { pop.classList.add('up'); pop.style.top = ''; pop.style.bottom = `${innerHeight - r.top + 6}px`; } else { pop.style.bottom = ''; pop.style.top = `${r.bottom + 6}px`; }
    return r;
  };
  place();
  btn.setAttribute('aria-expanded', 'true');
  btn.setAttribute('aria-controls', pop.id);
  let cur = Math.max(0, sel.selectedIndex);
  // the keyboard brings its option into view; the pointer only lights up what is under it, so the list never moves by itself
  const mark = (i, reveal = true) => {
    cur = i;
    pop.querySelectorAll('.sel-opt').forEach((o, k) => o.classList.toggle('on', k === cur));
    const el = os[cur], head = find ? find.offsetHeight + 6 : 0;
    // keep the active option visible without scrolling anything outside the list
    if (el && reveal) { if (el.offsetTop - head < pop.scrollTop) pop.scrollTop = el.offsetTop - head - 6; else if (el.offsetTop + el.offsetHeight > pop.scrollTop + pop.clientHeight) pop.scrollTop = el.offsetTop + el.offsetHeight - pop.clientHeight + 6; }
    pop.setAttribute('aria-activedescendant', el?.id || '');
  };
  const choose = (i) => {
    if (sel.selectedIndex !== i) {
      sel.selectedIndex = i;
      sel._sync();
      sel.dispatchEvent(new Event('input', { bubbles: true }));
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    }
    closeSel();
    btn.focus();
  };
  const go = (d) => { if (!shown.length) return; const at = shown.indexOf(cur); mark(shown[(at + d + shown.length) % shown.length]); };
  mark(cur);
  pop.addEventListener('pointermove', (e) => { const o = e.target.closest('.sel-opt'); if (o && +o.dataset.i !== cur) mark(+o.dataset.i, false); });
  pop.addEventListener('click', (e) => { const o = e.target.closest('.sel-opt'); if (o) choose(+o.dataset.i); });
  let typed = '', typedAt = 0;
  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSel(); btn.focus(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); go(-1); }
    else if (e.key === 'Home') { if (find) return; e.preventDefault(); mark(0); }
    else if (e.key === 'End') { if (find) return; e.preventDefault(); mark(opts.length - 1); }
    else if (e.key === 'Enter' || (e.key === ' ' && !find)) { e.preventDefault(); if (shown.includes(cur)) choose(cur); }
    else if (e.key === 'Tab') closeSel();
    else if (!find && e.key.length === 1) {
      const now = Date.now();
      typed = (now - typedAt < 600 ? typed : '') + e.key.toLowerCase();
      typedAt = now;
      // matches the start of any word, so "če" finds "🇨🇿 +420 Česká republika"
      const re = new RegExp('(^|\\s)' + typed.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
      const i = opts.findIndex((o) => re.test(o.textContent.toLowerCase()));
      if (i >= 0) mark(i);
    }
  };
  const onDoc = (e) => { if (!e.target.closest('.sel-pop') && !btn.contains(e.target)) closeSel(); };
  // scrolling the page moves the list with its field; it closes only once the field has left the screen
  let raf = 0;
  const onScroll = (e) => {
    if (pop.contains(e.target)) return;
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; const r = place(); if (r.bottom < 0 || r.top > innerHeight) closeSel(); });
  };
  btn.addEventListener('keydown', onKey);
  if (find) { find.addEventListener('keydown', onKey); find.focus({ preventScroll: true }); }
  setTimeout(() => document.addEventListener('pointerdown', onDoc), 0);
  addEventListener('scroll', onScroll, { capture: true, passive: true });
  addEventListener('resize', closeSel);
  selOpen = { pop, btn, cleanup: () => { btn.removeEventListener('keydown', onKey); document.removeEventListener('pointerdown', onDoc); removeEventListener('scroll', onScroll, true); removeEventListener('resize', closeSel); } };
}
export function closeSel(now = false) {
  if (!selOpen) return;
  const { pop, btn, cleanup } = selOpen;
  selOpen = null;
  cleanup();
  btn.setAttribute('aria-expanded', 'false');
  if (now) { pop.remove(); return; }
  pop.classList.add('out');
  setTimeout(() => pop.remove(), 130);
}

// Help lines under fields move into a small info icon beside the label (shown on hover, focus or tap).
let tipN = 0;
export function helpTips(root = document) {
  root.querySelectorAll('.field > .help:not([data-tipped])').forEach((help) => {
    const field = help.parentElement;
    const label = field.firstElementChild;
    if (!label || label === help) return;
    help.dataset.tipped = '1';
    const id = help.id || (help.id = `tip-${++tipN}`);
    const tip = document.createElement('span');
    tip.className = 'tip';
    tip.innerHTML = `<button class="tip-btn" type="button" aria-label="Info" aria-describedby="${id}"><svg class="icon" aria-hidden="true"><use href="#i-info"/></svg></button>`;
    help.classList.add('tip-pop');
    help.setAttribute('role', 'tooltip');
    tip.append(help);
    const text = label.firstElementChild && label.firstElementChild.tagName === 'SPAN' ? label.firstElementChild : null;
    if (text) text.after(tip); else label.append(tip);
    // the label belongs to its input, not to the info button inside it; otherwise pointing at the input would light up the icon
    const lab = tip.closest('label'), input = lab && [...lab.querySelectorAll('input, select, textarea')].find((x) => !tip.contains(x));
    if (input && !lab.htmlFor) { input.id ||= `f-tip-${tipN}-${id}`; lab.htmlFor = input.id; }
    const btn = tip.firstElementChild;
    // the bubble is fixed to the window so a card's rounded clipping never cuts it off
    const place = () => {
      const r = btn.getBoundingClientRect(), w = help.offsetWidth, h = help.offsetHeight;
      const left = Math.min(innerWidth - w - 8, Math.max(8, r.left + r.width / 2 - w / 2));
      const top = r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8;
      help.style.left = `${left}px`; help.style.top = `${top}px`;
    };
    // shown from <body>, so no transformed card around it can move or clip it
    const show = () => { layerOf(btn).append(help); place(); requestAnimationFrame(() => help.classList.add('on')); tip.classList.add('on'); };
    const hide = () => { help.classList.remove('on'); tip.classList.remove('on'); setTimeout(() => { if (!tip.classList.contains('on') && tip.isConnected) tip.append(help); else if (!tip.isConnected) help.remove(); }, 260); };
    btn.addEventListener('pointerenter', show);
    btn.addEventListener('pointerleave', () => { if (document.activeElement !== btn) hide(); });
    btn.addEventListener('focus', show);
    btn.addEventListener('blur', hide);
    btn.addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); tip.classList.contains('on') ? hide() : show(); });
    addEventListener('scroll', hide, { passive: true, capture: true });
  });
}

// Two-way switches (.lang, .toggle): the chosen pill slides to the pressed button instead of jumping.
if (typeof document !== 'undefined') {
  // while the page is loading (fonts, the saved language) the pill is only put in its place, it slides once a person can press
  let ready = false;
  const sync = () => {
    document.querySelectorAll('.lang, .toggle').forEach((g) => {
      const on = g.querySelector('button[aria-pressed="true"]');
      let ind = g.querySelector(':scope > .pill-ind');
      if (!on || !g.offsetParent) return;
      if (!ind) { ind = document.createElement('span'); ind.className = 'pill-ind'; ind.setAttribute('aria-hidden', 'true'); g.prepend(ind); }
      const x = on.offsetLeft, w = on.offsetWidth;
      if (ind.dataset.x === String(x) && ind.dataset.w === String(w)) return;
      const first = !ind.dataset.x || !ready;
      if (first) ind.style.transition = 'none';
      ind.style.transform = `translateX(${x}px)`;
      ind.style.width = `${w}px`;
      ind.style.height = `${on.offsetHeight}px`;
      ind.style.top = `${on.offsetTop}px`;
      ind.dataset.x = x; ind.dataset.w = w;
      g.classList.add('has-ind');
      if (first) requestAnimationFrame(() => requestAnimationFrame(() => { ind.style.transition = ''; }));
    });
  };
  let q = 0;
  const later = () => { if (!q) q = requestAnimationFrame(() => { q = 0; sync(); }); };
  const start = () => {
    sync();
    new MutationObserver(later).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ['aria-pressed', 'hidden', 'class'] });
    addEventListener('resize', later);
    (document.fonts?.ready || Promise.resolve()).then(() => { sync(); requestAnimationFrame(() => requestAnimationFrame(() => { sync(); ready = true; })); });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
}

// Language change: a loader fades in over the page, the words change underneath it, and then the view
// flies through the ring back into the page. Nothing of the new language shows before the loader is fully up.
const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
export const loaderHtml = (label) => `<div class="ll-box"><span class="ll-ring" aria-hidden="true"><span class="ll-spin"></span></span><p>${label}<span class="ll-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p></div>`;
function openLoader(label) {
  document.querySelector('.lang-loader')?.remove();
  const el = document.createElement('div');
  el.className = 'lang-loader';
  el.setAttribute('role', 'status');
  el.innerHTML = loaderHtml(label);
  document.body.append(el);
  void el.offsetWidth;
  el.classList.add('on');
  return el;
}
export function withLoader(nextLang, swap, label = nextLang === 'cs' ? 'Měním jazyk' : 'Changing the language', leave = 'out') {
  if (typeof document === 'undefined') { swap(); return Promise.resolve(); }
  const open = document.querySelector('.lang-loader');
  if (open && !open.classList.contains('out')) return Promise.resolve();
  const el = openLoader(label), calm = reduceMotion();
  return wait(calm ? 0 : 480).then(() => { swap(); return wait(calm ? 200 : leave === 'out' ? 800 : 500); })
    .then(() => { el.classList.add('out', leave); return wait(calm ? 0 : 950); })
    .then(() => el.remove());
}
// from the site into the app: the loader comes up here, the app opens behind the same one (app/base.js) and fades it away
export function appDoor(langNow) {
  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href*="app/?r="]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    let known = false;
    try { sessionStorage.setItem('invoiceit:door', '1'); known = !!JSON.parse(localStorage.getItem('invoiceit:v1') || '{}').session; } catch { /* private window */ }
    const cs = langNow() === 'cs';
    openLoader(known ? (cs ? 'Načítám váš přehled' : 'Loading your dashboard') : cs ? 'Otevírám InvoiceIt' : 'Opening InvoiceIt');
    setTimeout(() => { location.href = a.href; }, reduceMotion() ? 0 : 460);
  });
  // coming back with the browser's own button must not find the loader still up
  addEventListener('pageshow', (e) => { if (e.persisted) document.querySelector('.lang-loader')?.remove(); });
}

// the questions open and close smoothly
export function foldFaq() {
  $$('[data-faq] details').forEach((d) => {
    const s = d.querySelector('summary');
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        d.classList.remove('is-open');
        reduceMotion() ? (d.open = false) : setTimeout(() => { d.open = false; }, 350);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      }
    });
  });
}
