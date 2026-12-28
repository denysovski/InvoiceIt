// The membership page: four plans, by the month or for a year. No payment gate is connected, so choosing one only keeps the choice
// in this browser and says so.
import './legal.js';
import './field.js';
import { getLang, t as tr } from './i18n.js';
import { openDialog, toast, reduceMotion, $, $$ } from './ui.js';
import { PLANS, SAVE, bytes } from './plans.js';
const KEY = 'invoiceit:plan';
let lang = getLang(), year = true;
const t = (k, v) => tr(k, v, lang), icon = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`, loc = () => (lang === 'cs' ? 'cs-CZ' : 'en-GB');
const parts = (n) => new Intl.NumberFormat(loc(), { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 }).formatToParts(n), kc = (n) => parts(n).map((p) => p.value).join(''), big = (n) => parts(n).map((p) => (p.type === 'currency' ? `<small>${p.value}</small>` : p.value)).join('');
const chosen = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const keep = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch { /* private window: the choice lasts as long as the page */ } };
let want = chosen();

const light = Object.assign(document.createElement('div'), { className: 'pl-light xfx-field' });
light.setAttribute('aria-hidden', 'true'); Object.assign(light.dataset, { xfxField: 'corner', still: '', seed: '2', grain: '.22', at: '1.3 -.22', colors: '#170d0a #55230f #cd5525 #f3a582' });

function draw() {
  $('[data-save]').textContent = `−${SAVE} %`;
  $('[data-plans]').innerHTML = PLANS.map((p) => `<section class="pl-card ${p.best ? 'is-best' : ''}" data-plan="${p.id}"><div><h2>${t('pl.' + p.id)}</h2><p>${t('pl.' + p.id + 'D')}</p></div>
    <p class="pl-price"><b data-price></b><span data-per></span></p>
    <p class="pl-gb">${icon('storage')}<span>${p.gb ? t('pl.gb', { n: bytes(p.gb * 1e9, lang) }) : t('pl.gbAny')}</span></p>
    <ul>${t('pl.' + p.id + 'L').split('|').map((x) => `<li>${icon('check')}<span>${x}</span></li>`).join('')}${p.later ? t('pl.' + p.id + 'N').split('|').map((x) => `<li class="is-later">${icon('clock')}<span>${x}</span></li>`).join('') : ''}</ul>
    ${p.id === 'free' ? `<a class="btn btn--quiet" href="../app/?r=signup">${t('pl.have')}</a>` : `<button class="btn ${p.best ? 'btn--white' : 'btn--quiet'}" type="button" data-choose="${p.id}"></button>`}</section>`).join('');
  $('.pl-card.is-best').prepend(light);
  if (!light.field) requestAnimationFrame(() => window.xfxField?.(light));
  $$('[data-choose]').forEach((b) => b.addEventListener('click', () => choose(PLANS.find((p) => p.id === b.dataset.choose))));
  show();
}
function show(moving) {
  for (const p of PLANS) {
    const c = $(`[data-plan="${p.id}"]`), b = $('[data-price]', c), v = p.price ? p.price[year ? 1 : 0] : null, mine = want?.id === p.id && want.year === year, btn = $('[data-choose]', c);
    if (v == null) b.textContent = t('pl.ask'); else { const from = +(b.dataset.n ?? v); b.dataset.n = v; if (moving && from !== v && !reduceMotion()) roll(b, from, v); else b.innerHTML = big(v); }
    $('[data-per]', c).textContent = v == null ? t('pl.perAsk') : v === 0 ? t('pl.perFree') : year ? t('pl.perYear', { n: kc(v * 12) }) : t('pl.perMonth');
    if (btn) btn.textContent = mine ? t('pl.chosen') : p.price ? t('pl.pick') : t('pl.talk');
    c.classList.toggle('is-chosen', mine);
  }
}
function roll(el, from, to) {
  const start = performance.now(), step = (now) => { if (+el.dataset.n !== to) return; const k = Math.min(1, Math.max(0, (now - start) / 420)); el.innerHTML = big(Math.round(from + (to - from) * (1 - (1 - k) ** 3))); if (k < 1) requestAnimationFrame(step); };
  step(start);
}
function choose(p) {
  const v = p.price?.[year ? 1 : 0], mine = want?.id === p.id && want.year === year, d = document.createElement('dialog');
  d.className = 'mb-dlg'; d.setAttribute('aria-labelledby', 'pl-t');
  d.innerHTML = `<form method="dialog" class="dlg-card"><div class="mb-top"><h2 id="pl-t">${t('pl.' + p.id)}</h2><button type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
    <dl><div><dt>${t('st.title')}</dt><dd>${p.gb ? bytes(p.gb * 1e9, lang) : t('pl.ask')}</dd></div><div><dt>${t('pl.billing')}</dt><dd>${t(year ? 'pl.year' : 'pl.month')}</dd></div><div><dt>${t('pl.price')}</dt><dd>${v == null ? t('pl.ask') : year ? t('pl.sumYear', { n: kc(v * 12) }) : t('pl.sumMonth', { n: kc(v) })}</dd></div></dl>
    <p>${t('pl.noPay')}</p>
    <div class="mb-go"><button class="btn btn--quiet" value="no">${t(mine ? 'pl.drop' : 'c.cancel')}</button><button class="btn btn--white" value="yes">${t(mine ? 'c.ok' : 'pl.save')}</button></div></form>`;
  openDialog(d, (r) => { if (r === 'yes' && !mine) { want = { id: p.id, year }; keep(want); show(); toast(t('pl.saved')); } if (r === 'no' && mine) { want = null; keep(null); show(); } });
}
draw();
$$('[data-year]').forEach((b) => b.addEventListener('click', () => { year = !!b.dataset.year; $$('[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(true); }));
// the language is switched by legal.js, which sets it on the page
new MutationObserver(() => { const l = document.documentElement.lang; if (l !== lang) { lang = l; draw(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
const burger = $('[data-burger]'), menu = $('[data-mnav]');
const fold = (open) => { burger.setAttribute('aria-expanded', String(open)); if (open) { menu.classList.remove('out'); menu.hidden = false; } else if (!menu.hidden) { menu.classList.add('out'); setTimeout(() => { menu.hidden = true; }, reduceMotion() ? 0 : 200); } };
burger.addEventListener('click', () => fold(menu.hidden)); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { fold(false); burger.focus(); } });
