// Landing page: language, header, menu, FAQ, the drawn visuals and GSAP motion.
import { applyI18n, getLang, setLang, t } from './i18n.js';
import { TEMPLATES, sampleInvoice, qrSvg } from './templates.js';
import { spayd } from './invoice.js';
import { $, $$, sheetFrame, smoothScroll, reduceMotion } from './ui.js';
import { grainBackground } from './grain-bg.js';

let lang = getLang();
const G = window.gsap;
const motion = !!G && !reduceMotion();
if (motion) { document.documentElement.classList.add('js-motion'); G.registerPlugin(window.ScrollTrigger, window.SplitText); }

const ICON_CHECK = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const ICON_ALERT = '<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.5"/></svg>';

function drawVisuals() {
  $$('[data-sheet]').forEach((el) => el.replaceChildren(sheetFrame(sampleInvoice(el.dataset.sheet, lang))));
  const designs = $('[data-art-designs]');
  designs?.replaceChildren(...['paper', 'studio', 'wave'].map((id) => sheetFrame(sampleInvoice(id, lang))));
  const check = $('[data-art-check]');
  if (check) {
    const rows = lang === 'cs'
      ? [['IČO 12345679', 'platné', 1], ['Zápis v rejstříku', '§ 435', 1], ['DIČ odběratele', 'platné', 1], ['Datum splatnosti', 'doporučené', 0]]
      : [['IČO 12345679', 'valid', 1], ['Register entry', '§ 435', 1], ['Client VAT ID', 'valid', 1], ['Due date', 'recommended', 0]];
    check.innerHTML = `<div class="ckcard"><div class="ckbar"><i></i></div>${rows.map(([a, b, ok]) => `<div class="ckrow ${ok ? '' : 'bad'}">${ok ? ICON_CHECK : ICON_ALERT}<span>${a}</span><small>${b}</small></div>`).join('')}</div>`;
  }
  const qr = $('[data-art-qr]');
  if (qr) {
    const inv = sampleInvoice('studio', lang);
    qr.innerHTML = `<div class="qrbox">${qrSvg(spayd(inv))}<span>${lang === 'cs' ? 'QR platba · 138 000 Kč' : 'QR Platba · CZK 138,000'}</span></div>
      <div class="notif"><i>${ICON_CHECK}</i><div><b>${lang === 'cs' ? 'Zaplaceno' : 'Paid'}</b>${lang === 'cs' ? 'Faktura 2026047' : 'Invoice 2026047'}</div></div>`;
  }
}

// ---- tabs: Design, Fill, Check, Track ----
let tab = 0;
function drawTab(i, animate = true) {
  tab = i;
  const list = $('.tab-list');
  $$('[data-tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  let ind = $('.tab-ind', list);
  if (!ind) { ind = document.createElement('span'); ind.className = 'tab-ind'; list.prepend(ind); }
  const b = $(`[data-tab="${i}"]`);
  ind.style.left = `${b.offsetLeft}px`;
  ind.style.width = `${b.offsetWidth}px`;
  $('[data-tab-text]').textContent = t(`l.t${i + 1}d`, {}, lang);
  const view = $('[data-tab-view]');
  const pane = document.createElement('div');
  pane.className = 'tv-pane';
  if (!animate) pane.style.animation = 'none';
  if (i === 0) {
    const row = document.createElement('div');
    row.className = 'tv-sheets';
    TEMPLATES.forEach((tp, k) => { const f = sheetFrame(sampleInvoice(tp.id, lang)); if (k === 2) f.classList.add('sel'); row.append(f); });
    pane.append(row);
  } else {
    const img = document.createElement('img');
    img.className = 'tv-shot';
    img.width = 1680; img.height = 1050; img.alt = ''; img.decoding = 'async';
    img.src = ['', 'assets/img/shot-editor.jpg', 'assets/img/shot-editor.jpg', 'assets/img/shot-dashboard.jpg'][i];
    if (i === 2) img.style.objectPosition = 'left';
    pane.append(img);
  }
  view.replaceChildren(pane);
}
function tabs() {
  const list = $('.tab-list');
  if (!list) return;
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) drawTab(+b.dataset.tab); });
  list.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const n = (tab + (e.key === 'ArrowRight' ? 1 : 3)) % 4;
    drawTab(n); $(`[data-tab="${n}"]`).focus();
  });
  addEventListener('resize', () => drawTab(tab, false));
  drawTab(0, false);
}

// ---- the 3D card: follows the pointer, and turns as the section scrolls by ----
function card3d() {
  const stage = $('[data-stage3d]'), card = $('[data-card3d]');
  if (!stage || !card) return;
  let px = 0, py = 0, scroll = 0;
  const apply = () => {
    card.style.setProperty('--rx', `${58 - py * 10 - scroll * 18}deg`);
    card.style.setProperty('--rz', `${-18 + px * 8 + scroll * 30}deg`);
    card.style.setProperty('--ry', `${px * 10}deg`);
    card.style.setProperty('--tz', `${scroll * 30}px`);
    card.style.setProperty('--sx', `${-30 + px * 30 + scroll * 60}%`);
  };
  if (reduceMotion()) { apply(); return; }
  stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; apply(); });
  stage.addEventListener('pointerleave', () => { px = 0; py = 0; card.style.transition = 'transform .8s cubic-bezier(.16,1,.3,1)'; apply(); setTimeout(() => (card.style.transition = ''), 800); });
  if (motion) {
    window.ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', scrub: 0.6, onUpdate: (s) => { scroll = s.progress - 0.5; apply(); } });
    G.from('.fan-s', { y: 80, opacity: 0, rotate: 0, stagger: 0.12, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: stage, start: 'top 75%' } });
    G.to(card, { y: -10, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  }
  apply();
}

// ---- motion: headline words rise, sections rise into place, shots flatten as you scroll ----
let split = null;
function heroMotion(first) {
  if (!motion) return;
  const h = $('[data-split]');
  split?.revert();
  split = new window.SplitText(h, { type: 'words', wordsClass: 'w' });
  if (first) {
    G.from(split.words, { yPercent: 60, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 0.1 });
    G.from('[data-fade], .pill, .kicker', { y: 16, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.35 });
    G.from('.shots-in', { y: 90, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.45 });
  }
}
function scrollMotion() {
  if (!motion) { $$('[data-rise]').forEach((e) => (e.style.opacity = 1)); return; }
  G.set('[data-rise]', { opacity: 0, y: 28 });
  window.ScrollTrigger.batch('[data-rise]', { start: 'top 88%', once: true, onEnter: (els) => G.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, overwrite: true }) });
  // the turned dashboard straightens part of the way as it scrolls into view
  G.fromTo('.shots', { '--tilt': 1 }, { '--tilt': 0.35, ease: 'none', scrollTrigger: { trigger: '.shots', start: 'top 80%', end: 'center 35%', scrub: 0.5 } });
}

function setLanguage(l, first = false) {
  lang = l;
  setLang(l);
  split?.revert();
  applyI18n(document, l);
  document.title = t('meta.title', {}, l);
  $('meta[name="description"]')?.setAttribute('content', t('meta.desc', {}, l));
  drawVisuals();
  if ($('.tab-list')) drawTab(tab, false);
  heroMotion(first);
}

function header(lenis) {
  const nav = $('[data-nav]');
  let lastY = 0, turnY = 0, dir = 0;
  const onScroll = (y) => {
    nav.classList.toggle('is-solid', y > 24);
    const d = y > lastY ? 1 : y < lastY ? -1 : dir;
    if (d !== dir) { turnY = lastY; dir = d; }
    if (!$('[data-mnav]:not([hidden])')) {
      if (dir === 1 && y - turnY > 120 && y > 400) nav.classList.add('is-hidden');
      if (dir === -1 && turnY - y > 40) nav.classList.remove('is-hidden');
      if (y < 80) nav.classList.remove('is-hidden');
    }
    lastY = y;
  };
  if (lenis) { lenis.on('scroll', ({ scroll }) => { onScroll(scroll); window.ScrollTrigger?.update(); }); }
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  onScroll(scrollY);
}

function mobileMenu(lenis) {
  const btn = $('[data-burger]'), menu = $('[data-mnav]');
  if (!btn || !menu) return;
  const open = () => {
    menu.hidden = false; menu.classList.remove('out');
    btn.setAttribute('aria-expanded', 'true'); btn.setAttribute('aria-label', t('nav.close', {}, lang));
    btn.querySelector('use').setAttribute('href', '#i-x');
    lenis?.stop();
    menu.querySelector('a')?.focus();
  };
  const close = (focus = true) => {
    if (menu.hidden) return;
    menu.classList.add('out');
    btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-label', t('nav.menu', {}, lang));
    btn.querySelector('use').setAttribute('href', '#i-menu');
    lenis?.start();
    setTimeout(() => { menu.hidden = true; menu.classList.remove('out'); }, 200);
    if (focus) btn.focus();
  };
  btn.addEventListener('click', () => (menu.hidden ? open() : close()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) close(false); });
  document.addEventListener('keydown', (e) => {
    if (menu.hidden) return;
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') {
      const f = [btn, ...$$('a', menu)];
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });
  matchMedia('(min-width: 721px)').addEventListener('change', (m) => m.matches && close(false));
}

function faq() {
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

const lenis = smoothScroll();
if (lenis && motion) { G.ticker.lagSmoothing(0); }
$$('[data-grain]').forEach((c) => grainBackground(c));
$$('[data-grain2]').forEach((c) => grainBackground(c, 1));
setLanguage(lang, true);
header(lenis);
mobileMenu(lenis);
faq();
tabs();
card3d();
scrollMotion();
$$('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => b.dataset.langBtn !== lang && setLanguage(b.dataset.langBtn)));
