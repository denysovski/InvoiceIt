// The memberships page: four plans, by the month or for a year. No payment gate is connected, so choosing one only keeps the choice
// in this browser and says so.
import './legal.js?v=54';
import './field.js?v=54';
import { getLang, t as tr } from './i18n.js?v=54';
import { openDialog, toast, reduceMotion, foldFaq, $, $$ } from './ui.js?v=54';
import { PLANS, SAVE, bytes } from './plans.js?v=54';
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
  $('[data-plans]').innerHTML = PLANS.map((p, i) => `<section class="pl-card ${p.best ? 'is-best' : ''}" data-plan="${p.id}" style="--i:${i + 3}"><div><h2>${t('pl.' + p.id)}</h2><p>${t('pl.' + p.id + 'D')}</p></div>
    <p class="pl-price"><b data-price></b><span>${perOf(p)}</span></p>
    <p class="pl-gb">${icon('storage')}<span>${p.gb ? t('pl.gb', { n: bytes(p.gb * 1e9, lang) }) : t('pl.gbAny')}</span></p>
    <ul>${t('pl.' + p.id + 'L').split('|').map((x) => `<li>${icon('check')}<span>${x}</span></li>`).join('')}${p.later ? t('pl.' + p.id + 'N').split('|').map((x) => `<li class="is-later">${icon('clock')}<span>${x}</span></li>`).join('') : ''}</ul>
    ${p.id === 'free' ? `<a class="btn btn--quiet" href="../app/?r=signup">${t('pl.have')}</a>` : `<button class="btn ${p.best ? 'btn--white' : 'btn--quiet'}" type="button" data-choose="${p.id}"></button>`}</section>`).join('');
  $('.pl-card.is-best').prepend(light);
  if (!light.field) requestAnimationFrame(() => window.xfxField?.(light));
  // the same facts side by side; on a phone one plan at a time
  const yes = `${icon('check')}<span class="sr">${t('pl.c.yes')}</span>`, no = `<span class="cmp-no" aria-hidden="true">–</span><span class="sr">${t('pl.c.no')}</span>`, soon = `<small>${t('pl.c.soon')}</small>`;
  const rows = [['gb', ...PLANS.map((p) => (p.gb ? bytes(p.gb * 1e9, lang) : t('pl.ask')))], ['inv', ...PLANS.map(() => t('pl.c.un'))], ['des', yes, yes, yes, yes], ['rem', yes, yes, yes, yes], ['ppl', '1', '1', t('pl.c.upto') + soon, t('pl.c.any') + soon], ['shared', no, no, soon, soon], ['deal', no, no, no, soon]];
  $('[data-cmp]').innerHTML = `<table class="cmp"><thead><tr><th scope="col">${t('pl.c.what')}</th>${PLANS.map((p) => `<th scope="col">${t('pl.' + p.id)}</th>`).join('')}</tr></thead><tbody>${rows.map(([k, ...v]) => `<tr><th scope="row">${t('pl.c.' + k)}</th>${v.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  const at = (i) => PLANS[i].price, sum = (i, y) => kc(at(i)[y] * 12);
  $('[data-year-sum]').textContent = t('pl.a2', { s: SAVE, a: sum(1, 1), b: sum(1, 0), c: sum(2, 1), d: sum(2, 0) });
  show();
}
// "a month" stays, the sum for the year fades in and out behind it
const perOf = (p) => (!p.price ? t('pl.perAsk') : !p.price[0] ? t('pl.perFree') : `${t('pl.perMonth')}<i data-sum>${t('pl.perYear', { n: kc(p.price[1] * 12) })}</i>`);
function show(moving) {
  $('[data-plans]').classList.toggle('is-year', year);
  $$('[data-sum]').forEach((x) => x.setAttribute('aria-hidden', String(!year)));
  for (const p of PLANS) {
    const c = $(`[data-plan="${p.id}"]`), b = $('[data-price]', c), v = p.price ? p.price[year ? 1 : 0] : null, mine = want?.id === p.id && want.year === year, btn = $('[data-choose]', c);
    if (v == null) b.textContent = t('pl.ask'); else { const from = +(b.dataset.n ?? v); b.dataset.n = v; if (moving && from !== v && !reduceMotion()) roll(b, from, v); else b.innerHTML = big(v); }
    if (btn) btn.textContent = mine ? t('pl.chosen') : p.price ? t('pl.pick') : t('pl.talk');
    c.classList.toggle('is-chosen', mine);
  }
}
function roll(el, from, to) {
  const start = performance.now(), step = (now) => { if (+el.dataset.n !== to) return; const k = Math.min(1, Math.max(0, (now - start) / 560)); el.innerHTML = big(Math.round(from + (to - from) * (1 - (1 - k) ** 4))); if (k < 1) requestAnimationFrame(step); };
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
foldFaq();
document.addEventListener('click', (e) => { const b = e.target.closest('[data-choose]'); if (b) choose(PLANS.find((p) => p.id === b.dataset.choose)); });
$$('[data-col]').forEach((b) => b.addEventListener('click', () => { $$('[data-col]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); $('[data-cmp]').dataset.show = b.dataset.col; }));
// the note about paying: under the pointer, with the keyboard, or held open by a press
const info = $('[data-info]'), ib = $('button', info), hold = (on) => { info.classList.toggle('on', on); ib.setAttribute('aria-expanded', String(on)); };
ib.addEventListener('click', () => hold(!info.classList.contains('on')));
document.addEventListener('pointerdown', (e) => { if (!info.contains(e.target)) hold(false); }); document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { hold(false); info.classList.add('shut'); } });
info.addEventListener('pointerleave', () => info.classList.remove('shut')); ib.addEventListener('blur', () => { hold(false); info.classList.remove('shut'); });
// a large company seen from above: every tile a branch, a few of them busy
$('[data-tiles]').innerHTML = Array.from({ length: 24 * 9 }, (_, i) => { const n = Math.abs(Math.sin(i * 127.1 + 3) * 43758.5) % 1, x = (i % 24) / 23; return `<i style="--a:${(0.05 + n * 0.16 + (n > 0.72 ? x * 0.75 : 0)).toFixed(2)};--n:${(n * 6).toFixed(1)}s"${n > 0.72 ? ' class="lit"' : ''}></i>`; }).join('');
// the sections below come in once, when they are reached
if (!reduceMotion()) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }); $$('[data-in]').forEach((x) => { x.classList.add('rv'); io.observe(x); }); }
// the page comes in when its words, prices and fonts are ready, one part after another; nothing is shown half done
const main = $('#main'), enter = () => { if (main.classList.contains('is-in')) return; main.classList.add('is-in', 'is-intro'); setTimeout(() => main.classList.remove('is-intro'), 1700); };
Promise.race([document.fonts?.ready, new Promise((r) => setTimeout(r, 900))]).then(() => requestAnimationFrame(() => requestAnimationFrame(enter)));
$$('[data-year]').forEach((b) => b.addEventListener('click', () => { year = !!b.dataset.year; $$('[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(true); }));
// the language is switched by legal.js, which sets it on the page
new MutationObserver(() => { const l = document.documentElement.lang; if (l !== lang) { lang = l; draw(); } }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
const burger = $('[data-burger]'), menu = $('[data-mnav]');
const fold = (open) => { burger.setAttribute('aria-expanded', String(open)); if (open) { menu.classList.remove('out'); menu.hidden = false; } else if (!menu.hidden) { menu.classList.add('out'); setTimeout(() => { menu.hidden = true; }, reduceMotion() ? 0 : 200); } };
burger.addEventListener('click', () => fold(menu.hidden)); document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) { fold(false); burger.focus(); } });
