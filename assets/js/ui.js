// Small pieces shared by the landing page and the app.
import Lenis from './vendor/lenis.mjs';
import { renderInvoice } from './templates.js';
import { t } from './i18n.js';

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

// A confirm dialog built on <dialog>, so focus and Escape behave.
export function confirmDialog(message, { ok = t('c.confirm'), danger = false } = {}) {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `<form method="dialog" class="dlg-card"><p class="dlg-msg"></p><div class="dlg-actions"><button class="btn btn--quiet btn--sm" value="no">${t('c.cancel')}</button><button class="btn btn--sm ${danger ? 'btn--danger' : 'btn--primary'}" value="yes">${ok}</button></div></form>`;
    d.querySelector('.dlg-msg').textContent = message;
    document.body.append(d);
    d.addEventListener('close', () => { resolve(d.returnValue === 'yes'); d.classList.add('out'); setTimeout(() => d.remove(), 300); });
    d.showModal();
    d.querySelector('[value="yes"]').focus();
  });
}

export function promptDialog(label, value = '') {
  return new Promise((resolve) => {
    const d = document.createElement('dialog');
    d.className = 'dlg';
    d.innerHTML = `<form method="dialog" class="dlg-card"><label class="field"><span></span><input name="v" required maxlength="80"></label><div class="dlg-actions"><button class="btn btn--quiet btn--sm" value="no" formnovalidate>${t('c.cancel')}</button><button class="btn btn--primary btn--sm" value="yes">${t('c.save')}</button></div></form>`;
    d.querySelector('span').textContent = label;
    const input = d.querySelector('input');
    input.value = value;
    document.body.append(d);
    d.addEventListener('close', () => { resolve(d.returnValue === 'yes' ? input.value.trim() : null); setTimeout(() => d.remove(), 300); });
    d.showModal();
    input.select();
  });
}
