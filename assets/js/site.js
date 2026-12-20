// Landing page.
import { applyI18n, getLang, setLang, t } from './i18n.js';
import { TEMPLATES, sampleInvoice } from './templates.js';
import { BACKDROPS } from './backdrops.js';
import { bestInk, money } from './invoice.js';
import { $, $$, sheetFrame, smoothScroll, reveals, reduceMotion } from './ui.js';

let lang = getLang();

function drawDynamic() {
  // hero sheets and the client card's sheet
  $$('[data-sheet]').forEach((el) => { el.replaceChildren(sheetFrame(sampleInvoice(el.dataset.sheet, lang))); });

  const row = $('[data-tpl-row]');
  if (row) {
    row.replaceChildren(...TEMPLATES.map((tp, i) => {
      const li = document.createElement('li');
      li.className = 'tpl-card rv in';
      li.style.setProperty('--d', i);
      const a = document.createElement('a');
      a.href = `app/?r=library`;
      a.setAttribute('aria-label', t('lib.preview', { name: tp.name }, lang));
      a.append(sheetFrame(sampleInvoice(tp.id, lang)));
      const cap = document.createElement('p');
      cap.className = 'tpl-name';
      cap.innerHTML = `<b></b><span></span>`;
      cap.firstChild.textContent = tp.name;
      cap.lastChild.textContent = tp.tone === 'dark' ? t('c.dark', {}, lang) : t('c.light', {}, lang);
      a.append(cap);
      li.append(a);
      return li;
    }));
  }

  const cu = $('[data-cu-rows]');
  if (cu) {
    const rows = [['2026047', '1 Dec', 98000, 'issued'], ['2026039', '3 Nov', 64000, 'paid'], ['2026031', '2 Oct', 42500, 'paid']];
    cu.innerHTML = rows.map(([n, d, a, s]) => `<div class="cu-row"><span><b>${n}</b> · ${lang === 'cs' ? d.replace('Dec', 'pro').replace('Nov', 'lis').replace('Oct', 'říj') : d}</span><span>${money(a, 'CZK', lang)}</span><span class="cu-pill ${s}">${t(s === 'paid' ? 'inv.paid' : 'inv.issued', {}, lang)}</span></div>`).join('');
  }

  const bd = $('[data-bd-grid]');
  if (bd) {
    bd.innerHTML = BACKDROPS.map((b, i) => {
      const r = bestInk(b.stops);
      return `<li class="bd-tile rv" style="--d:${i % 5};background:${b.bg};color:${r.ink}"><b>${b.name}</b><span>${r.ratio.toFixed(1)}:1 ${r.level}</span><i aria-hidden="true"></i></li>`;
    }).join('');
  }
}

function setLanguage(l) {
  lang = l;
  setLang(l);
  applyI18n(document, l);
  document.title = t('meta.title', {}, l);
  $('meta[name="description"]')?.setAttribute('content', t('meta.desc', {}, l));
  drawDynamic();
  reveals();
}

// Header: solid once the page moves, hides on the way down after a real distance, returns on the way up.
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
    const word = $('[data-drift]');
    if (word && !reduceMotion()) word.style.setProperty('--drift', `${Math.min(y * 0.12, 80)}px`);
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => onScroll(scroll));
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
    setTimeout(() => { menu.hidden = true; menu.classList.remove('out'); }, 280);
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

// FAQ: <details> that opens and closes with a height transition instead of jumping.
function faq() {
  $$('[data-faq] details').forEach((d) => {
    const s = d.querySelector('summary');
    if (d.open) d.classList.add('is-open');
    s.addEventListener('click', (e) => {
      e.preventDefault();
      if (d.open) {
        d.classList.remove('is-open');
        const done = () => { d.open = false; };
        reduceMotion() ? done() : setTimeout(done, 600);
      } else {
        d.open = true;
        requestAnimationFrame(() => requestAnimationFrame(() => d.classList.add('is-open')));
      }
    });
  });
}

const lenis = smoothScroll();
setLanguage(lang);
header(lenis);
mobileMenu(lenis);
faq();
$$('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => b.dataset.langBtn !== lang && setLanguage(b.dataset.langBtn)));
