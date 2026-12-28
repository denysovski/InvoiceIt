// InvoiceIt app: auth, shell with a collapsible sidebar, and the views.
import { STR, applyI18n, getLang, setLang, t as tr } from './i18n.js';
import { store, uid, validEmail } from './store.js';
import { TEMPLATES, renderInvoice, sampleInvoice } from './templates.js';
import { BACKDROPS, backdropById } from './backdrops.js';
import { blankInvoice, totals, money, addDays, nextNumber, legalCheck, bestInk, esc, num, VAT_RATES, CURRENCIES, czIban, groupIban } from './invoice.js';
import { convert, refreshRates, onRates, ratesInfo, DISPLAY_CURRENCIES } from './rates.js';
import { enhanceFields, closeField, tooltips } from './fields.js';
import './address.js';
import { randomData } from './demo.js';
import './field.js';
import { clientScore, scoreLevel, remindersOf, daysLate } from './score.js';
import { PLANS, SAVE, limitOf, bytes, percent } from './plans.js';
import { glassCards } from './glass.js';
import { history as newsOf, unread } from './notify.js';
import { KINDS, DEADLINE, nextKind, reminder } from './reminders.js';
import { DATE_FORMATS, setDatePrefs, showDate, showTime, todayIn, monthName, timeZones, deviceZone } from './dates.js';
import { checkAll, enhancePhones, syncPhones, validFullName, enhanceRegistry, syncRegistry } from './validate.js';
import { $, $$, sheetFrame, smoothScroll, getLenis, toast, confirmDialog, promptDialog, reduceMotion, openDialog, enhanceSelects, setSelect, syncSelects, closeSel, helpTips, withLoader } from './ui.js';

let lang = getLang();
const t = (k, v) => tr(k, v, lang);
const view = () => $('[data-view]');
const today = () => todayIn();
const initials = (s) => (String(s || '?').trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('') || '?');
// a small star marks what must be filled in; nothing marks what may stay empty
const star = '<i class="req" aria-hidden="true">*</i>';
const icon = (id, cls = 'icon') => `<svg class="${cls}" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const SIDE_KEY = 'invoiceit:sidebar';

// ---------- routing ----------
const base = () => document.baseURI.replace(/[?#].*$/, '');
function routeFromUrl() {
  const u = new URL(location.href);
  const r = u.searchParams.get('r');
  if (r != null) {
    u.searchParams.delete('r');
    const qs = u.searchParams.toString();
    history.replaceState(null, '', base() + r.replace(/^\/+/, '') + (qs ? '?' + qs : ''));
  }
  const path = decodeURIComponent(location.href.slice(base().length).split(/[?#]/)[0]).replace(/\/+$/, '');
  return path;
}
function go(path, { replace = false } = {}) {
  const url = base() + path.replace(/^\.?\/?/, '');
  if (replace) history.replaceState(null, '', url); else history.pushState(null, '', url);
  render();
}
const query = () => new URL(location.href).searchParams;

document.addEventListener('click', (e) => {
  const a = e.target.closest('a[data-route]');
  if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  const href = a.getAttribute('href');
  const target = href === './' ? '' : href;
  // already on that page: stay put, no re-render and no fade
  if (location.href.slice(base().length).split('#')[0].replace(/\/+$/, '') === target.replace(/^\.?\/?/, '')) return;
  go(target);
});
addEventListener('popstate', () => render());

// ---------- boot ----------
async function boot() {
  await store.ready();
  applyI18n(document, lang);
  smoothScroll();
  routeFromUrl();
  render();
  requestAnimationFrame(() => { const b = $('[data-boot]'); b.classList.add('out'); setTimeout(() => b.remove(), 600); });
}

let current = '';
function render() {
  const path = routeFromUrl();
  const user = store.session();
  const authRoutes = ['signin', 'signup'];
  if (!user) {
    $('[data-shell]').hidden = true;
    $('[data-auth]').hidden = false;
    drawAuth(path === 'signup' ? 'signup' : 'signin');
    return;
  }
  if (authRoutes.includes(path)) { go('', { replace: true }); return; }
  $('[data-auth]').hidden = true;
  $('[data-shell]').hidden = false;
  shellOnce();
  drawShellUser(user);
  applyTheme(store.data()?.settings.theme);
  usePrefs();
  closeSideMobile(false);
  const [name, id] = path.split('/');
  const routes = { '': drawOverview, library: drawLibrary, editor: drawEditor, invoices: drawInvoices, clients: drawClients, templates: drawPresets, profile: drawProfile, settings: drawSettings, plans: drawPlans };
  const fn = routes[name] ?? drawNotFound;
  const navKey = name === '' ? 'overview' : name;
  $$('[data-nav]').forEach((a) => (a.dataset.nav === navKey ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('[data-acct]').classList.toggle('is-here', navKey === 'settings');
  navCounts();
  const titleKey = { '': 'app.overview', library: 'app.library', editor: 'app.editor', invoices: 'app.invoices', clients: 'app.clients', templates: 'app.mytemplates', profile: 'app.profile', settings: 'app.settings', plans: 'pl.title' }[name];
  document.title = (titleKey ? t(titleKey) + ' · ' : '') + 'InvoiceIt';
  const changed = path !== current;
  current = path;
  edTeardown();
  pickBar([]);
  closeSel(true);
  fn(id);
  enhancePhones(view());
  enhanceRegistry(view());
  enhanceSelects(view());
  closeField();
  enhanceFields(view());
  helpTips(view());
  if (!tipObs) { let q = 0; tipObs = new MutationObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; helpTips(view()); }); }); tipObs.observe(view(), { childList: true, subtree: true }); }
  if (changed) {
    // every new page opens at its top (NV-15)
    getLenis()?.scrollTo(0, { immediate: true });
    scrollTo(0, 0);
    view().focus({ preventScroll: true });
  }
}

// ---------- auth ----------
function drawAuth(mode) {
  const el = $('[data-auth]');
  el.innerHTML = `
    <div class="auth-form">
      <a class="logo" href="../"><svg class="logo-mark" viewBox="0 0 32 32" aria-hidden="true"><defs><mask id="lm3" maskUnits="userSpaceOnUse"><rect width="32" height="32" fill="#fff"/><circle cx="23.4" cy="8.6" r="7.4"/></mask></defs><circle cx="14.5" cy="17.5" r="12.5" fill="currentColor" mask="url(#lm3)"/><circle cx="23.4" cy="8.6" r="3.9" fill="currentColor"/></svg><span>InvoiceIt</span></a>
      <div><h1>${t('auth.title')}</h1><p class="auth-lead" style="margin-top:14px">${t('auth.lead')}</p></div>
      <div class="segc" role="tablist" data-mode="${mode}"><span class="seg-ind" aria-hidden="true"></span>
        <button type="button" role="tab" aria-selected="${mode === 'signin'}" data-mode-btn="signin">${t('auth.signin')}</button>
        <button type="button" role="tab" aria-selected="${mode === 'signup'}" data-mode-btn="signup">${t('auth.signup')}</button></div>
      <form class="auth-fields" novalidate data-auth-form>
        <div class="auth-name ${mode === 'signup' ? '' : 'is-hidden'}"><div><label class="field"><span><span>${t('auth.name')}${star}</span></span><input name="name" autocomplete="name" ${mode === 'signup' ? '' : 'tabindex="-1"'}></label></div></div>
        <label class="field"><span><span>${t('auth.email')}${star}</span></span><input name="email" type="email" autocomplete="email" required></label>
        <label class="field"><span><span>${t('auth.password')}${star}</span></span><input name="password" type="password" autocomplete="${mode === 'signup' ? 'new-password' : 'current-password'}" required minlength="8"><span class="help">${t('auth.passwordHint')}</span></label>
        <p class="auth-err" role="alert" data-auth-err></p>
        <button class="btn btn--primary" type="submit" data-auth-submit><span>${mode === 'signup' ? t('auth.create') : t('auth.go')}</span><span class="chip">${icon('arrow')}</span></button>
      </form>
      <div class="auth-foot"><p>${t('auth.local')}</p><p><a href="../">${t('auth.back')}</a></p>
        <div class="lang" role="group" aria-label="${t('lang.label')}" style="justify-self:start"><button type="button" data-lang-btn="en" aria-pressed="${lang === 'en'}">EN</button><button type="button" data-lang-btn="cs" aria-pressed="${lang === 'cs'}">CZ</button></div></div>
    </div>
    <div class="auth-art" aria-hidden="true"></div>`;
  const art = $('.auth-art', el);
  art.append(sheetFrame(sampleInvoice('studio', lang), 'a1'), sheetFrame(sampleInvoice('paper', lang), 'a2'));
  const form = $('[data-auth-form]', el);
  let m = mode;
  $$('[data-mode-btn]', el).forEach((b) => b.addEventListener('click', () => {
    m = b.dataset.modeBtn;
    history.replaceState(null, '', base() + m);
    $('.segc', el).dataset.mode = m;
    $$('[data-mode-btn]', el).forEach((x) => x.setAttribute('aria-selected', String(x === b)));
    $('.auth-name', el).classList.toggle('is-hidden', m !== 'signup');
    form.name.tabIndex = m === 'signup' ? 0 : -1;
    form.password.autocomplete = m === 'signup' ? 'new-password' : 'current-password';
    $('[data-auth-submit] span', el).textContent = m === 'signup' ? t('auth.create') : t('auth.go');
    $('[data-auth-err]', el).textContent = '';
  }));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const err = $('[data-auth-err]', el), btn = $('[data-auth-submit]', el);
    const name = form.name.value.trim(), email = form.email.value.trim(), pw = form.password.value;
    const fail = (k, input) => { err.textContent = t(k); input?.setAttribute('aria-invalid', 'true'); input?.focus(); };
    $$('input', form).forEach((i) => i.removeAttribute('aria-invalid'));
    if (m === 'signup' && !name) return fail('auth.errName', form.name);
    if (m === 'signup' && !validFullName(name)) return fail('v.name', form.name);
    if (!validEmail(email)) return fail('auth.errEmail', form.email);
    if (pw.length < 8) return fail('auth.errShort', form.password);
    btn.classList.add('is-busy');
    try {
      if (m === 'signup') {
        await store.signUp(name, email, pw);
        store.update((d) => { d.profile.lang = lang; d.profile.supplier.email = email; });
      } else await store.signIn(email, pw);
      go(new URLSearchParams(location.search).get('next') || '', { replace: true });
    } catch (x) {
      btn.classList.remove('is-busy');
      fail(x.message === 'exists' ? 'auth.errExists' : 'auth.errWrong');
    }
  });
  bindLang(el);
}

// ---------- shell ----------
let shellReady = false;
const isMobile = () => matchMedia('(max-width: 960px)').matches;
function shellOnce() {
  if (shellReady) return;
  shellReady = true;
  bellOnce();
  const app = document.body;
  let saved = 'open';
  try { saved = localStorage.getItem(SIDE_KEY) || 'open'; } catch {}
  app.classList.toggle('side-closed', saved === 'closed');
  // labels come back one after another, top to bottom
  $$('.side-nav > *').forEach((el, i) => { el.style.setProperty('--i', i); el.querySelectorAll('span').forEach((sp) => sp.style.setProperty('--i', i)); });
  syncToggle();
  $('[data-side-toggle]').addEventListener('click', () => {
    if (isMobile()) { app.classList.contains('side-open') ? closeSideMobile() : openSideMobile(); return; }
    const closed = !app.classList.contains('side-closed');
    app.classList.toggle('side-closed', closed);
    try { localStorage.setItem(SIDE_KEY, closed ? 'closed' : 'open'); } catch {}
    syncToggle();
    hideTip();
  });
  $('[data-scrim]').addEventListener('click', () => closeSideMobile());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && app.classList.contains('side-open')) closeSideMobile();
    if (e.key === 'Tab' && app.classList.contains('side-open')) trapSide(e);
  });
  matchMedia('(max-width: 960px)').addEventListener('change', () => { closeSideMobile(false); syncToggle(); });
  // tooltips for the icons when the sidebar is collapsed
  const tip = document.createElement('div');
  tip.className = 'side-tip';
  tip.setAttribute('aria-hidden', 'true');
  document.body.append(tip);
  const show = (a) => {
    if (!app.classList.contains('side-closed') || isMobile()) return;
    const r = a.getBoundingClientRect();
    tip.textContent = a.textContent.trim();
    tip.style.left = `${r.right + 10}px`;
    tip.style.top = `${r.top + r.height / 2 - 15}px`;
    tip.classList.add('on');
  };
  $$('.side-nav a').forEach((a) => {
    a.addEventListener('mouseenter', () => show(a));
    a.addEventListener('focus', () => show(a));
    a.addEventListener('mouseleave', hideTip);
    a.addEventListener('blur', hideTip);
  });
  // account menu
  const btn = $('[data-acct]'), menu = $('[data-acct-menu]');
  const close = () => { if (menu.hidden) return; menu.classList.add('out'); btn.setAttribute('aria-expanded', 'false'); setTimeout(() => { menu.hidden = true; menu.classList.remove('out'); }, 170); };
  const place = () => { const r = btn.getBoundingClientRect(); menu.style.left = `${Math.max(8, r.left)}px`; menu.style.top = `${r.bottom + 6}px`; };
  btn.addEventListener('click', (e) => { e.stopPropagation(); if (menu.hidden) { place(); menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); menu.querySelector('a,button').focus(); } else close(); });
  addEventListener('resize', close);
  document.addEventListener('click', (e) => { if (!e.target.closest('.acct')) close(); });
  menu.addEventListener('click', (e) => { if (e.target.closest('a,button') && !e.target.closest('[data-lang-btn]')) close(); });
  menu.addEventListener('keydown', (e) => {
    const items = $$('a,button', menu).filter((b) => !b.matches('[data-lang-btn]') || b.getAttribute('aria-pressed') !== 'true'); const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { close(); btn.focus(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });
  $('[data-signout]').addEventListener('click', () => { store.signOut(); go('signin', { replace: true }); });
  bindLang(menu);
  searchBox();
}
// Quick search over invoices and clients; "/" focuses it from anywhere.
function searchBox() {
  const wrap = $('[data-search]'), input = $('[data-search-input]');
  let pop = null, sel = 0, results = [];
  const close = () => { pop?.remove(); pop = null; input.setAttribute('aria-expanded', 'false'); };
  const draw = () => {
    const q = input.value.trim().toLowerCase();
    if (!q) { close(); return; }
    const d = data();
    results = [
      ...d.clients.filter((c) => [c.name, c.ico, c.city].some((v) => (v || '').toLowerCase().includes(q))).slice(0, 4).map((c) => ({ href: 'clients/' + c.id, title: c.name, sub: t('app.clients'), right: '' })),
      ...sortByDate(d.invoices).filter((i) => [i.number, i.client?.name].some((v) => (v || '').toLowerCase().includes(q))).slice(0, 6).map((i) => ({ href: 'editor/' + i.id, title: `${i.number || t('inv.noNumber')} · ${i.client?.name || '—'}`, sub: t('inv.' + statusOf(i)), right: money(invTotal(i), i.currency, lang) })),
    ];
    if (!pop) { pop = document.createElement('div'); pop.className = 'search-pop'; pop.id = 'search-pop'; pop.setAttribute('role', 'listbox'); wrap.append(pop); }
    sel = 0;
    pop.innerHTML = results.length ? results.map((r, i) => `<a href="${esc(r.href)}" data-route role="option" class="${i === 0 ? 'on' : ''}"><b style="font-weight:400">${esc(r.title)}</b><small>${esc(r.sub)}</small><span>${esc(r.right)}</span></a>`).join('') : `<p>${t('tb.noResults')}</p>`;
    input.setAttribute('aria-expanded', 'true');
  };
  input.addEventListener('input', draw);
  input.addEventListener('focus', draw);
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { input.value = ''; close(); input.blur(); }
    if (!pop || !results.length) return;
    const links = $$('a', pop);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length; links.forEach((l, i) => l.classList.toggle('on', i === sel)); }
    if (e.key === 'Enter') { e.preventDefault(); input.value = ''; close(); go(results[sel].href); input.blur(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-search]')) close(); else if (e.target.closest('.search-pop a')) { input.value = ''; close(); } });
  document.addEventListener('keydown', (e) => {
    if (e.key === '/' && !e.target.closest('input, textarea, select, [contenteditable]')) { e.preventDefault(); input.focus(); }
  });
}
let tipObs = null;
function hideTip() { $('.side-tip')?.classList.remove('on'); }
function syncToggle() {
  const b = $('[data-side-toggle]');
  if (!b) return;
  const mobile = isMobile();
  const open = mobile ? document.body.classList.contains('side-open') : !document.body.classList.contains('side-closed');
  b.setAttribute('aria-expanded', String(open));
  const label = mobile ? t('app.openMenu') : open ? t('app.collapse') : t('app.expand');
  b.setAttribute('aria-label', label);
  b.title = label;
}
function openSideMobile() {
  const app = document.body;
  app.classList.add('side-open');
  $('[data-scrim]').hidden = false;
  getLenis()?.stop();
  syncToggle();
  setTimeout(() => $('.side-nav a')?.focus(), 60);
}
function closeSideMobile(focus = true) {
  const app = document.body;
  if (!app.classList.contains('side-open')) return;
  app.classList.remove('side-open');
  getLenis()?.start();
  syncToggle();
  setTimeout(() => { if (!app.classList.contains('side-open')) $('[data-scrim]').hidden = true; }, 460);
  if (focus) $('[data-side-toggle]').focus();
}
function trapSide(e) {
  const f = [$('[data-side-toggle]'), ...$$('.side-nav a')];
  const i = f.indexOf(document.activeElement);
  if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
  else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
}
function drawShellUser(u) {
  $$('[data-av]').forEach((e) => (e.textContent = initials(u.name)));
  $$('[data-acct-name]').forEach((e) => (e.textContent = u.name));
  $$('[data-acct-email]').forEach((e) => (e.textContent = u.email));
}
function bindLang(root) {
  $$('[data-lang-btn]', root).forEach((b) => {
    if (b.dataset.bound) return;
    b.dataset.bound = '1';
    b.addEventListener('click', () => {
      if (b.dataset.langBtn === lang) return;
      const next = b.dataset.langBtn;
      withLoader(next, () => {
        lang = next;
        setLang(lang);
        applyI18n(document, lang);
        syncToggle();
        current = '';
        render();
      });
    });
  });
}

// ---------- helpers for data ----------
const data = () => store.data();
const statusOf = (inv) => (inv.status === 'issued' && inv.dates?.due && inv.dates.due < today() ? 'overdue' : inv.status || 'draft');
const pill = (inv) => { const s = statusOf(inv); return `<span class="pill ${s}">${t('inv.' + s)}</span>`; };
const invTotal = (inv) => totals(inv).total;
// invoices that count as billed: a draft was never sent, a cancelled one will never be paid
const isBilled = (i) => !!i.status && i.status !== 'draft' && i.status !== 'cancelled';
const ofSameClient = (inv) => data().invoices.filter((i) => (inv.clientId ? i.clientId === inv.clientId : i.client?.name === inv.client?.name));
// a ring that fills up to the score, with the number in the middle; colour, number and word say the same thing
function scoreRing(s, cls = '') {
  const lv = scoreLevel(s.score), label = s.score == null ? t('sc.none') : `${t('sc.title')}: ${t('sc.of', { n: s.score })}, ${t('sc.' + lv)}`;
  return `<span class="score is-${lv} ${cls}" role="img" aria-label="${esc(label)}"><svg viewBox="0 0 64 64" aria-hidden="true"><circle class="sc-t" cx="32" cy="32" r="28"/>${s.score ? `<circle class="sc-v" cx="32" cy="32" r="28" pathLength="100" stroke-dasharray="${s.score} 100"/>` : ''}</svg><b>${s.score ?? '–'}</b>${cls ? `<small>${t('sc.out')}</small>` : ''}</span>`;
}
const scoreFacts = (s) => [s.counted ? t('sc.onTimeOf', { a: s.onTime, b: s.counted }) : '', s.reminders ? t('rm.times', { n: s.reminders }) : ''].filter(Boolean).join(', ');
function sortByDate(list) { return [...list].sort((a, b) => (b.dates?.issued || b.created || '').localeCompare(a.dates?.issued || a.created || '') || (b.updated || '').localeCompare(a.updated || '')); }

function newInvoiceFrom(over = {}) {
  const d = data();
  const inv = blankInvoice({ lang: d.profile.lang || lang, currency: d.profile.currency || 'CZK', ...over });
  inv.id = uid();
  inv.autoNumber = d.profile.autoNumber !== false;
  if (inv.autoNumber) inv.number = nextNumber(d.profile.numbering, d.invoices.map((x) => x.number));
  inv.created = new Date().toISOString();
  inv.updated = inv.created;
  return inv;
}
function saveInvoice(inv) {
  inv.updated = new Date().toISOString();
  store.update((d) => {
    const i = d.invoices.findIndex((x) => x.id === inv.id);
    if (i >= 0) d.invoices[i] = inv; else d.invoices.push(inv);
  });
}
function duplicate(inv, { keepItems = true } = {}) {
  const d = data();
  const copy = JSON.parse(JSON.stringify(inv));
  copy.id = uid();
  copy.status = 'draft';
  copy.created = copy.updated = new Date().toISOString();
  copy.number = nextNumber(d.profile.numbering, d.invoices.map((x) => x.number));
  copy.payment.vs = copy.number.replace(/\D/g, '').slice(0, 10);
  const due = Math.max(0, Math.round((new Date(inv.dates?.due || today()) - new Date(inv.dates?.issued || today())) / 864e5)) || d.profile.dueDays || 14;
  copy.dates = { issued: today(), taxable: inv.supplier?.vat === 'payer' ? today() : '', due: addDays(today(), due) };
  delete copy.paidAt; delete copy.cancelledAt; delete copy.reminders; delete copy.remindedAt;
  if (!keepItems) copy.items = blankInvoice().items;
  return copy;
}

// Sample data for trying the app: fictional companies, numbers that pass every check.
function addSamples() {
  const iso = (d) => d.toISOString().slice(0, 10);
  const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  store.update((d) => {
    const P = d.profile;
    const supplier = P.supplier.name ? { ...P.supplier } : { name: 'Halvar Studio', ico: '24181234', dic: 'CZ24181234', street: 'Dlouhá 14', city: 'Praha 1', zip: '110 00', country: 'Česká republika', email: 'hello@halvar.studio', phone: '+420 777 123 456', web: 'halvar.studio', registry: 'Fyzická osoba zapsaná v živnostenském rejstříku.', vat: 'payer' };
    const account = P.payment.account || '2001345608/0100';
    const cl = [
      { id: uid(), name: 'Fernhill Digital s.r.o.', ico: '55301231', dic: 'CZ55301231', street: 'Údolní 8', city: 'Brno', zip: '602 00', country: '', email: 'billing@fernhill.example', phone: '+420 602 555 014', template: 'wave', dueDays: '14', notes: 'Monthly retainer' },
      { id: uid(), name: 'Atelier Ostrov', ico: '77611233', dic: '', street: 'Vinohradská 30', city: 'Praha 2', zip: '120 00', country: '', email: 'studio@ostrov.example', phone: '+420 731 220 118', template: 'paper', dueDays: '30', notes: '' },
      { id: uid(), name: 'Bröker Haus GmbH', ico: '', dic: 'DE811115368', street: 'Torstraße 12', city: 'Berlin', zip: '10119', country: 'Germany', email: 'ap@broeker.example', phone: '+49 30 901820', template: 'studio', dueDays: '14', notes: '' },
    ];
    const used = d.invoices.map((x) => x.number);
    const mk = (c, tpl, status, issued, dueIn, items, extra = {}) => {
      const number = nextNumber(P.numbering, used); used.push(number);
      return blankInvoice({ id: uid(), number, autoNumber: true, lang: extra.lang || 'cs', currency: extra.currency || 'CZK', template: tpl, accent: sampleInvoice(tpl).accent, status, clientId: c.id, backdrop: 'coal',
        supplier: { ...supplier }, client: { name: c.name, ico: c.ico, dic: c.dic, street: c.street, city: c.city, zip: c.zip, region: c.region || '', country: c.country, email: c.email },
        dates: { issued: day(issued), taxable: day(issued), due: day(issued + dueIn) },
        payment: { method: 'transfer', account, bank: '', iban: '', swift: '', vs: number.replace(/\D/g, '').slice(0, 10), ks: '', qr: true },
        items, reverse: !!extra.reverse, note: 'Děkujeme za spolupráci.', paidAt: status === 'paid' ? day(issued + Math.min(dueIn, 9)) : undefined,
        created: new Date().toISOString(), updated: new Date().toISOString() });
    };
    const inv = [
      mk(cl[0], 'wave', 'paid', -95, 14, [{ desc: 'Retainer, design a vývoj', qty: 1, unit: '', price: 42000, vat: 21 }]),
      mk(cl[0], 'wave', 'paid', -64, 14, [{ desc: 'Retainer, design a vývoj', qty: 1, unit: '', price: 42000, vat: 21 }, { desc: 'Ilustrace', qty: 3, unit: 'ks', price: 4500, vat: 21 }]),
      mk(cl[1], 'paper', 'paid', -40, 30, [{ desc: 'Vizuální identita', qty: 1, unit: '', price: 36000, vat: 21 }]),
      mk(cl[1], 'paper', 'issued', -45, 30, [{ desc: 'Menu a tiskoviny', qty: 1, unit: '', price: 18000, vat: 21 }, { desc: 'Tisk', qty: 200, unit: 'ks', price: 35, vat: 12 }]),
      mk(cl[2], 'studio', 'issued', -6, 30, [{ desc: 'Brand identity', qty: 1, unit: '', price: 3200, vat: 21 }, { desc: 'Frontend development', qty: 24, unit: 'h', price: 60, vat: 21 }], { currency: 'EUR', lang: 'en', reverse: true }),
      mk(cl[0], 'wave', 'draft', -1, 14, [{ desc: 'Webová aplikace, sprint 3', qty: 32, unit: 'h', price: 1400, vat: 21 }, { desc: 'Hosting a údržba', qty: 1, unit: '', price: 2400, vat: 21 }]),
    ];
    d.clients.push(...cl);
    d.invoices.push(...inv);
  });
}

// ---------- overview ----------
// A dashboard that answers "where does my invoicing stand?": four numbers with context, the trend,
// the status split, recent invoices and what needs attention. Five widgets, key numbers top left.
let ovRange = 6;
// KPI periods people can pick per card: months back from now, whole years, or everything
const PERIODS = ['m1', 'm2', 'm3', 'm6', 'm9', 'm12', 'y0', 'y1', 'y2', 'all'];
const iso = (d) => d.toISOString().slice(0, 10);
function periodRange(k, now = new Date()) {
  const Y = now.getFullYear(), M = now.getMonth();
  const end = iso(new Date(Y, M, now.getDate(), 12));
  if (k === 'all') return { from: '0000-01-01', to: '9999-12-31', prev: null };
  if (k[0] === 'm') {
    const n = +k.slice(1);
    return { from: iso(new Date(Y, M - n + 1, 1, 12)), to: end, prev: { from: iso(new Date(Y, M - 2 * n + 1, 1, 12)), to: iso(new Date(Y, M - n + 1, 0, 12)) } };
  }
  if (k === 'y0') return { from: `${Y}-01-01`, to: end, prev: { from: `${Y - 1}-01-01`, to: `${Y - 1}-12-31` } };
  if (k === 'y1') return { from: `${Y - 1}-01-01`, to: `${Y - 1}-12-31`, prev: { from: `${Y - 2}-01-01`, to: `${Y - 2}-12-31` } };
  return { from: `${Y - 1}-01-01`, to: end, prev: { from: `${Y - 3}-01-01`, to: `${Y - 2}-12-31` } };
}
const inRange = (date, r) => !!date && date.slice(0, 10) >= r.from && date.slice(0, 10) <= r.to;
function periodLabel(k) {
  if (k === 'm1') return t('p.m1');
  if (k[0] === 'm') { const n = +k.slice(1); return t(lang === 'cs' && n < 5 ? 'p.mFew' : 'p.mN', { n }); }
  return t('p.' + k);
}
const kpiSelect = (card, title, val) => `<span class="kpi-t">${t(title)}</span><select data-kpi="${card}" data-chip aria-label="${esc(t(title))}, ${esc(t('ov.period'))}">${PERIODS.map((k) => `<option value="${k}" ${k === val ? 'selected' : ''}>${esc(cap1(periodLabel(k)))}</option>`).join('')}</select>`;
const cap1 = (x) => x[0].toUpperCase() + x.slice(1);

// every total on the overview is shown in one currency, converted at the latest rate
const showCur = (d) => d.settings.displayCurrency || d.profile.currency || 'CZK';
const conv = (i, cur) => convert(invTotal(i), i.currency || 'CZK', cur);
// A ring of rounded pieces with a gap between them. A piece is drawn smaller by its corner radius and stroked with the same colour,
// which rounds the corners. Tiny shares get a visible minimum.
function donut(list) {
  const [CX, CY, R, IN, MIN] = [90, 90, 88, 44, 0.04], GAP = 5, live = list.filter((x) => x.share > 0);
  const tiny = live.filter((x) => x.share < MIN), rest = 1 - tiny.length * MIN, big = live.reduce((s, x) => s + (x.share < MIN ? 0 : x.share), 0);
  const p = (a, r) => [CX + r * Math.sin(a), CY - r * Math.cos(a)].map((v) => v.toFixed(2)).join(' ');
  let from = 0;
  live.forEach((x) => { x.w = x.share < MIN ? MIN : (x.share / big) * rest; x.mid = (from + x.w / 2) * 2 * Math.PI; x.h = x.w * Math.PI; from += x.w; });
  return live.map((x) => {
    if (live.length === 1) return `<g class="yp yp-${x.k}" data-yp="${x.k}"><circle class="yp-ring" cx="${CX}" cy="${CY}" r="${(R + IN) / 2}" stroke-width="${R - IN}"/></g>`;
    const sn = Math.sin(Math.min(x.h, Math.PI / 2)), c = sn > 0.95 ? 8 : Math.min(8, Math.max(0.6, (0.9 * (IN * sn - GAP / 2)) / (1 - sn)));
    const ro = R - c, ri = IN + c, d = GAP / 2 + c, ho = x.h - Math.asin(d / ro), hi = Math.max(0.001, x.h - Math.asin(d / ri));
    return `<g class="yp yp-${x.k}" data-yp="${x.k}"><path stroke-width="${(c * 2).toFixed(2)}" d="M${p(x.mid - ho, ro)}A${ro} ${ro} 0 ${ho * 2 > Math.PI ? 1 : 0} 1 ${p(x.mid + ho, ro)}L${p(x.mid + hi, ri)}A${ri} ${ri} 0 ${hi * 2 > Math.PI ? 1 : 0} 0 ${p(x.mid - hi, ri)}Z"/></g>`;
  }).join('');
}
// this year's money split into paid, unpaid and overdue: a pie in shades of the theme colour, with every part explained beside it
function yearPie(year, cur) {
  const part = (k) => { const l = year.filter((i) => (i.status === 'paid' ? 'paid' : statusOf(i) === 'overdue' ? 'over' : 'un') === k); return { k, n: l.length, v: l.reduce((s, i) => s + (conv(i, cur) ?? 0), 0) }; };
  const parts = ['paid', 'over', 'un'].map(part), total = parts.reduce((s, x) => s + x.v, 0);
  const pct = parts.map((x) => (total ? (x.v / total) * 100 : 0)), show = (x) => new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: x && x < 1 ? 1 : 0 }).format(x);
  const label = esc(parts.map((x, i) => `${t('ov.pie_' + x.k)} ${show(pct[i])} %`).join(', '));
  // the share stands beside the ring while its line or its piece is pointed at; the three numbers lie on one spot and fade into each other
  const ring = `<div class="yp-top"><p class="yp-pct" aria-hidden="true">${parts.map((x, i) => `<b data-yp="${x.k}">${show(pct[i])} <small>%</small></b>`).join('')}</p><svg class="yp-svg" viewBox="0 0 180 180" role="img" aria-label="${label}"><mask id="yp-m" maskUnits="userSpaceOnUse" x="0" y="0" width="180" height="180"><circle class="yp-sweep" cx="90" cy="90" r="45" stroke-width="90" style="transform-origin:90px 90px" pathLength="100"/></mask><g mask="url(#yp-m)">${donut(parts.map((x) => ({ k: x.k, share: total ? x.v / total : 0 })))}</g></svg></div>`;
  return `<div class="card-h"><h2>${t('ov.pie')}</h2></div>${total ? `<div class="yp-wrap">${ring}
    <ul class="yp-key">${parts.map((x, i) => `<li data-yp="${x.k}" tabindex="0"><i class="yp-${x.k}"></i><span><b>${t('ov.pie_' + x.k)}</b><small>${t('ov.pie_' + x.k + 'D')}</small></span><span class="yp-n">${x.n}</span><span class="yp-w">${t(x.n === 1 ? 'ov.inv1' : x.n > 1 && x.n < 5 ? 'ov.inv2' : 'ov.inv5')}</span><b class="yp-v">${money(x.v, cur, lang)}</b></li>`).join('')}</ul></div>` : `<p class="sub">${t('ov.pieNone')}</p>`}`;
}
// "11 invoices", "3 days": the right word for every number, in both languages
const plural = (n, one, few, many) => (n === 1 ? one : lang === 'cs' && n > 1 && n < 5 ? few : many);
const invoicesOf = (n) => `${n} ${t(plural(n, 'ov.inv1', 'ov.inv2', 'ov.inv5'))}`;
const daysOf = (n) => `${n} ${t(plural(n, 'ov.day1', 'ov.day2', 'ov.day5'))}`;
const bigDays = (n) => `${n} <small>${t(plural(n, 'ov.day1', 'ov.day2', 'ov.day5'))}</small>`;
// a large sum: the number is what people read, the currency stands back
const bigMoney = (v, cur) => new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { style: 'currency', currency: cur, maximumFractionDigits: 0 }).formatToParts(v || 0).map((p) => (p.type === 'currency' ? `<small>${esc(p.value)}</small>` : esc(p.value))).join('');
let ovSeen = false;
// The light in the card that says how much is owed: one corner field in the colour of the theme, one still picture.
// The canvas is made once and moved into every new card, so coming back to the page draws nothing again.
let light = null, lightOf = '';
function oweLight(card, at = '1.04 -.1') {
  const acc = getComputedStyle(document.documentElement).getPropertyValue('--orange').trim();
  const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, k) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * k).toString(16).padStart(2, '0')).join('');
  if (!light) { light = document.createElement('div'); light.className = 'owe-light xfx-field'; light.setAttribute('aria-hidden', 'true'); Object.assign(light.dataset, { xfxField: 'corner', still: '', seed: '2', grain: '.22', at: '1.04 -.1' }); }
  if (lightOf !== acc) { const colors = [mix(acc, '#0c0b0c', 0.93), mix(acc, '#120907', 0.66), mix(acc, '#0c0808', 0.12), mix(acc, '#ffffff', 0.42)].join(' '); lightOf = acc; if (light.field) light.field.set({ colors }); else light.dataset.colors = colors; }
  if (light.dataset.at !== at) { if (light.field) light.field.set({ at }); else light.dataset.at = at; }
  card.prepend(light);
  if (!light.field) requestAnimationFrame(() => window.xfxField?.(light));
}
function drawOverview() {
  const d = data(), u = store.session();
  const cur = showCur(d);
  const sum = (list) => list.reduce((s, i) => s + (conv(i, cur) ?? 0), 0);
  const m = (n) => `<span data-tip="${esc(money(n, cur, lang))}" data-count="${Math.round(n || 0)}" data-fmt="money" data-cur="${cur}">${bigMoney(n, cur)}</span>`;
  const now = new Date(today() + 'T12:00:00'), y = String(now.getFullYear()), ym = now.toISOString().slice(0, 7);
  const lastYm = new Date(now.getFullYear(), now.getMonth() - 1, 15).toISOString().slice(0, 7);
  const issuedAll = d.invoices.filter(isBilled);
  const open = d.invoices.filter((i) => i.status === 'issued');
  const overdue = open.filter((i) => statusOf(i) === 'overdue');
  const paidIn = (prefix) => d.invoices.filter((i) => i.status === 'paid' && (i.paidAt || i.dates?.due || i.dates?.issued || '').startsWith(prefix));
  const year = issuedAll.filter((i) => (i.dates?.issued || '').startsWith(y));
  // the three cards with a period picker; called again for one card when its period changes
  const kpis = () => {
    const kp = { paid: 'm1', inv: 'y0', avg: 'all', ...(data().settings.kpi || {}) };
    const paidDate = (i) => i.paidAt || i.dates?.due || i.dates?.issued || '';
    const paidList = (r) => d.invoices.filter((i) => i.status === 'paid' && inRange(paidDate(i), r));
    const rPaid = periodRange(kp.paid), rInv = periodRange(kp.inv), rAvg = periodRange(kp.avg);
    const paidNow = sum(paidList(rPaid)), paidLast = rPaid.prev ? sum(paidList(rPaid.prev)) : 0;
    const delta = paidLast ? Math.round(((paidNow - paidLast) / paidLast) * 100) : null;
    const invList = issuedAll.filter((i) => inRange(i.dates?.issued, rInv));
    const withPay = d.invoices.filter((i) => i.status === 'paid' && i.paidAt && i.dates?.issued && inRange(i.paidAt, rAvg));
    const avg = withPay.length ? Math.round(withPay.reduce((s, i) => s + Math.max(0, (new Date(i.paidAt) - new Date(i.dates.issued)) / 864e5), 0) / withPay.length) : null;
    const deltaHtml = delta == null ? '' : `<span class="delta ${delta >= 0 ? 'up' : 'down'}">${icon(delta >= 0 ? 'up' : 'down')}${Math.abs(delta)} %</span> ${t(kp.paid === 'm1' ? 'ov.vsLast' : 'ov.vsPrev')}`;
    return {
      kp,
      paid: [m(paidNow), deltaHtml || (rPaid.prev ? t('ov.noComparePrev') : t('ov.allTime'))],
      inv: [m(sum(invList)), t('ov.invYearFoot', { n: invList.length })],
      avg: [avg == null ? '—' : `<span data-count="${avg}" data-fmt="days">${bigDays(avg)}</span>`, avg == null ? t('ov.noPaid') : t('ov.avgFoot', { n: withPay.length, d: daysOf(+data().profile.dueDays || 14) })],
      avgDays: avg,
    };
  };
  const K = kpis(), kp = K.kp;
  const months8 = Array.from({ length: 8 }, (_, k) => new Date(now.getFullYear(), now.getMonth() - (7 - k), 15).toISOString().slice(0, 7));
  const sparkPaid = months8.map((k) => sum(paidIn(k)));
  const sparkInv = months8.map((k) => sum(issuedAll.filter((i) => (i.dates?.issued || '').startsWith(k))));
  const hasData = d.invoices.length > 0;
  // the reminder shows until the basics are in the profile, unless it was put off for a few days
  const S = d.profile.supplier;
  const basics = ['name', 'ico', 'street', 'city', 'registry', ...(S.vat === 'payer' || S.vat === 'identified' ? ['dic'] : [])];
  const profileEmpty = basics.some((k) => !String(S[k] || '').trim()) && !(d.settings.nudgeUntil && Date.now() < d.settings.nudgeUntil);
  const owed = sum(open), late = sum(overdue), wait = open.length - overdue.length;
  const due = +data().profile.dueDays || 14, reach = Math.max(due, K.avgDays || 0) * 1.15;
  const lead = !hasData ? t('ov.lead') : overdue.length ? t('ov.leadLate', { n: invoicesOf(overdue.length) }) : open.length ? t('ov.leadWait', { n: invoicesOf(wait) }) : t('ov.leadClear');
  view().innerHTML = `<div class="view ov ${ovSeen || reduceMotion() ? '' : 'is-first'}">
    <div class="view-head"><div><h1>${esc(t('ov.hello', { name: u.name.split(' ')[0] }))}</h1><p>${lead}</p></div></div>
    ${profileEmpty ? `<div class="nudge-wrap" data-nudge><a class="nudge" href="profile" data-route><span class="nudge-t"><b>${t('ov.nudgeTitle')}</b><span>${t('ov.profileHint')}</span></span><span class="nudge-go">${t('ov.profileGo')}${icon('arrow')}</span></a><button class="nudge-x" type="button" data-nudge-x>${t('ov.later')}</button></div>` : ''}
    <div class="bento">
      <section class="card kpi accent owe c7" data-owe><h2 class="kpi-top kpi-main">${t('ov.outstanding')}</h2><b>${m(owed)}</b>
        ${owed ? `<div class="owe-bar" role="img" aria-label="${esc(`${t('ov.pie_over')} ${money(late, cur, lang)}, ${t('ov.notDue')} ${money(owed - late, cur, lang)}`)}">${late ? `<i class="is-late" style="flex-grow:${Math.max(late / owed, 0.02)}"></i>` : ''}${owed - late > 0 ? `<i style="flex-grow:${Math.max(1 - late / owed, 0.02)}"></i>` : ''}</div>
        <div class="owe-parts"><a href="invoices?status=overdue" data-route><span><i class="is-late"></i>${t('ov.pie_over')}</span><b>${bigMoney(late, cur)}</b><small>${invoicesOf(overdue.length)}</small></a><a href="invoices?status=issued" data-route><span><i></i>${t('ov.notDue')}</span><b>${bigMoney(owed - late, cur)}</b><small>${invoicesOf(wait)}</small></a></div>` : `<p class="owe-none">${hasData ? t('ov.leadClear') : t('ov.oweStart')}</p>`}</section>
      <section class="card c5 att">${hasData ? attentionCard(d, cur) : `<div class="start"><h2>${t('ov.startT')}</h2><p>${t('ov.startP')}</p><div class="empty-go"><a class="btn btn--primary" href="library" data-route>${t('ov.pick')}</a><button class="btn btn--quiet" type="button" data-sample>${t('ov.sample')}</button></div></div>`}</section>
      ${hasData ? `
      <section class="card kpi kpi--pick c4"><div class="kpi-top">${kpiSelect('paid', 'ov.kPaid', kp.paid)}</div><b>${K.paid[0]}</b><div class="kpi-foot">${K.paid[1]}</div>${spark(sparkPaid)}</section>
      <section class="card kpi kpi--pick c4"><div class="kpi-top">${kpiSelect('inv', 'ov.kInv', kp.inv)}</div><b>${K.inv[0]}</b><div class="kpi-foot">${K.inv[1]}</div>${spark(sparkInv)}</section>
      <section class="card kpi kpi--pick c4"><div class="kpi-top">${kpiSelect('avg', 'ov.kAvg', kp.avg)}</div><b>${K.avg[0]}</b><div class="kpi-foot">${K.avg[1]}</div>${K.avgDays == null ? '' : `<div class="due-line" aria-hidden="true"><i style="width:${(K.avgDays / reach) * 100}%"></i><u style="left:${(due / reach) * 100}%"></u></div>`}</section>

      <section class="card c7"><div class="card-h"><h2>${t('ov.chart')}</h2><div class="toggle" role="group" aria-label="${t('ov.chart')}">${[6, 12].map((n) => `<button type="button" data-range="${n}" aria-pressed="${ovRange === n}">${t('ov.m' + n)}</button>`).join('')}</div></div>
        <div class="chart" data-chart></div>
        <p class="keys"><span><i></i>${t('ov.legPaid')}</span><span><i class="is-open"></i>${t('ov.legOpen')}</span></p></section>
      <section class="card c5 yp-card" data-yp-card>${yearPie(year, cur)}</section>

      <section class="card c12"><div class="card-h"><h2>${t('ov.recent')}</h2><a href="invoices" data-route>${t('ov.all')}</a></div>
        <div data-recent></div></section>` : ''}
    </div></div>`;
  ovSeen = true;
  $$('.bento > .card', view()).forEach((c, i) => c.style.setProperty('--i', i));
  oweLight($('[data-owe]'));
  bindAttention();
  // five recent invoices, ten more on request; everything else lives on the Invoices page
  const box = $('[data-recent]');
  if (box) {
    const list = sortByDate(d.invoices), LESS = 5, MORE = 15;
    box.innerHTML = `<div class="tbl-wrap">${invoiceTable(list.slice(0, LESS))}</div>${list.length > LESS ? `<div class="more-row"><button class="btn btn--quiet more" type="button" data-recent-more aria-expanded="false"><span>${t('inv.more')}</span>${icon('chev')}</button></div>` : ''}`;
    bindInvoiceTable();
    let open = false, run = 0;
    // more rows and fewer rows go the same way: the table grows or shrinks and the button rides along on its edge
    $('[data-recent-more]')?.addEventListener('click', (e) => {
      const b = e.currentTarget, wrap = $('.tbl-wrap', box), body = $('tbody', box), h0 = wrap.offsetHeight, mine = ++run;
      open = !open;
      b.setAttribute('aria-expanded', String(open)); b.classList.toggle('is-open', open); $('span', b).textContent = t(open ? 'inv.less' : 'inv.more');
      wrap.style.height = '';
      if (open && body.rows.length <= LESS) {
        const more = document.createElement('table'); more.innerHTML = invoiceTable(list.slice(LESS, MORE));
        [...more.querySelectorAll('tbody tr')].forEach((tr, i) => { tr.style.setProperty('--i', i); tr.addEventListener('click', (x) => { if (x.target.closest('a, button')) return; const inv = data().invoices.find((v) => v.id === tr.dataset.id); if (inv) peek(inv, () => render()); }); body.append(tr); });
      }
      const extra = [...body.rows].slice(LESS), h1 = wrap.offsetHeight - (open ? 0 : extra.reduce((h, tr) => h + tr.offsetHeight, 0));
      const end = () => { if (mine !== run) return; wrap.style.height = ''; wrap.classList.remove('is-sizing'); if (!open) extra.forEach((tr) => tr.remove()); getLenis()?.resize(); };
      if (reduceMotion()) { end(); return; }
      extra.forEach((tr) => { tr.classList.toggle('row-in', open); tr.classList.toggle('row-out', !open); });
      wrap.classList.add('is-sizing'); wrap.style.height = `${h0}px`; void wrap.offsetHeight; wrap.style.height = `${h1}px`;
      setTimeout(end, 560);
    });
  }
  // a line of the list or a piece of the ring lights up, the rest steps back
  const yp = $('[data-yp-card]');
  if (yp) {
    const point = (k) => { yp.classList.toggle('is-pick', !!k); $$('[data-yp]', yp).forEach((x) => x.classList.toggle('on', x.dataset.yp === k)); };
    yp.addEventListener('pointerover', (e) => point(e.target.closest('li[data-yp], g[data-yp]')?.dataset.yp));
    yp.addEventListener('pointerleave', () => point());
    yp.addEventListener('focusin', (e) => point(e.target.closest('[data-yp]')?.dataset.yp)); yp.addEventListener('focusout', () => point());
  }
  drawChart(d, cur);
  countUp();
  // "Remind me later": the reminder folds away in a good second and the cards below rise into its place
  // the two buttons sit side by side, 8 px apart, whatever the language makes their width
  const nx = $('[data-nudge-x]');
  if (nx) $('[data-nudge]').style.setProperty('--xw', `${nx.offsetWidth}px`);
  $('[data-nudge-x]')?.addEventListener('click', (e) => {
    e.preventDefault(); e.stopPropagation();
    store.update((dd) => { dd.settings.nudgeUntil = Date.now() + 3 * 864e5; });
    const w = $('[data-nudge]');
    w.style.height = `${w.offsetHeight}px`;
    void w.offsetHeight;
    w.classList.add('is-leaving');
    w.style.height = '0px';
    setTimeout(() => w.remove(), reduceMotion() ? 0 : 1200);
  });
  // each KPI card keeps its own period; only its number and the line under it change, nothing is drawn again
  $$('[data-kpi]').forEach((sel) => sel.addEventListener('change', () => {
    store.update((dd) => { dd.settings.kpi = { ...(dd.settings.kpi || {}), [sel.dataset.kpi]: sel.value }; });
    const card = sel.closest('.kpi'), next = kpis()[sel.dataset.kpi];
    const parts = [card.querySelector(':scope > b'), card.querySelector('.kpi-foot')];
    const was = parts[0].querySelector('[data-count]')?.dataset.count;
    parts[1].classList.add('is-changing');
    setTimeout(() => { parts[1].innerHTML = next[1]; parts[1].classList.remove('is-changing'); }, reduceMotion() ? 0 : 160);
    parts[0].innerHTML = next[0];
    const now = parts[0].querySelector('[data-count]');
    if (now && was !== undefined) roll([{ el: now, from: +was }], 520);
    const line = card.querySelector('.due-line'), days = kpis().avgDays;
    if (line && days != null) { const far = Math.max(due, days) * 1.15; line.children[0].style.width = `${(days / far) * 100}%`; line.children[1].style.left = `${(due / far) * 100}%`; }
  }));
  $('[data-sample]')?.addEventListener('click', async () => {
    if (!(await confirmDialog(t('ov.sampleQ'), { ok: t('ov.sample') }))) return;
    addSamples(); countedOnce = false; current = ''; render(); toast(t('ov.sampleDone'));
  });
  $$('[data-range]').forEach((b) => b.addEventListener('click', () => { ovRange = +b.dataset.range; $$('[data-range]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); drawChart(d, cur, true); }));
  bindInvoiceTable();
}
// Numbers count up from a smaller value on the first visit after a page load; moving between pages
// later shows them at once.
tooltips();
let countedOnce = false;
function countUp() {
  const els = $$('[data-count]', view());
  if (countedOnce || reduceMotion()) { countedOnce = true; return; }
  countedOnce = true;
  roll(els.map((el) => ({ el, from: +el.dataset.count * 0.35 })), 700);
}
// numbers run from one value to the next; the exact one stands there at the end
function roll(items, dur) {
  if (reduceMotion()) return;
  const start = performance.now(), end = items.map((it) => it.el.innerHTML);
  const show = ({ el }, v) => { const { fmt, cur } = el.dataset; el.innerHTML = fmt === 'money' ? bigMoney(v, cur) : fmt === 'days' ? bigDays(Math.round(v)) : String(Math.round(v)); };
  const step = (now) => {
    const k = Math.min(1, Math.max(0, (now - start) / dur)), e = 1 - Math.pow(1 - k, 3);
    items.forEach((it, i) => { if (k < 1) show(it, it.from + (+it.el.dataset.count - it.from) * e); else it.el.innerHTML = end[i]; });
    if (k < 1) requestAnimationFrame(step);
  };
  step(start);
}
// A small trend line under a KPI: eight months, the last point marked.
let sparkId = 0;
function spark(vals) {
  const w = 220, h = 40, max = Math.max(1, ...vals), id = 'sp' + ++sparkId;
  const pts = vals.map((v, i) => [i * (w / (vals.length - 1)), h - 4 - (v / max) * (h - 8)]);
  const line = pts.map((p, i) => {
    if (!i) return `M${p[0]},${p[1]}`;
    const q = pts[i - 1], cx = (q[0] + p[0]) / 2;
    return `C${cx},${q[1]} ${cx},${p[1]} ${p[0]},${p[1]}`;
  }).join(' ');
  const last = pts[pts.length - 1];
  return `<svg class="spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--orange)" stop-opacity=".35"/><stop offset="1" style="stop-color:var(--orange)" stop-opacity="0"/></linearGradient></defs>
    <path d="${line} L${w},${h} L0,${h} Z" fill="url(#${id})"/><path d="${line}" fill="none" style="stroke:var(--orange)" stroke-width="2" vector-effect="non-scaling-stroke"/><circle cx="${last[0]}" cy="${last[1]}" r="3.5" style="fill:var(--orange-3)"/></svg>`;
}
function attentionCard(d, cur) {
  const open = d.invoices.filter((i) => i.status === 'issued' && i.dates?.due).sort((a, b) => a.dates.due.localeCompare(b.dates.due));
  const days = (iso) => Math.round((new Date(iso + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5);
  const all = open.filter((i) => days(i.dates.due) <= 7), items = all.slice(0, 4), lateN = all.filter((i) => days(i.dates.due) < 0).length;
  let body;
  if (items.length) {
    body = `<ul class="todo">${items.map((i) => {
      const n = days(i.dates.due);
      const when = n < 0 ? t('ov.daysOver', { n: daysOf(-n) }) : n === 0 ? t('ov.dueToday') : t('ov.dueIn', { n: daysOf(n) });
      const times = clientScore(ofSameClient(i), today()).reminders, who = i.client?.name || i.number;
      return `<li><button class="todo-open" type="button" data-peek="${esc(i.id)}"><b>${esc(i.client?.name) || t('inv.noNumber')}</b><span class="todo-amt">${money(invTotal(i), i.currency, lang)}</span><small class="${n < 0 ? 'is-late' : ''}">${when}${times ? `<em>${t('rm.times', { n: times })}</em>` : ''}</small></button><button class="bell-btn ${times ? 'is-sent' : ''}" type="button" data-remind="${esc(i.id)}" aria-label="${esc(`${t('rm.do')}: ${who}`)}" data-tip="${esc(t('rm.do'))}">${icon('bell')}</button></li>`;
    }).join('')}</ul>`;
  } else {
    const year = String(new Date().getFullYear());
    const by = new Map();
    for (const i of d.invoices) if (isBilled(i) && (i.dates?.issued || '').startsWith(year) && conv(i, cur) != null) by.set(i.clientId || i.client?.name, { name: i.client?.name, id: i.clientId, v: (by.get(i.clientId || i.client?.name)?.v || 0) + conv(i, cur) });
    const top = [...by.values()].sort((a, b) => b.v - a.v).slice(0, 4);
    const max = top[0]?.v || 1;
    return `<div class="card-h"><h2>${t('ov.topClients')}</h2><a href="clients" data-route>${t('app.clients')}</a></div>
      <p class="sub" style="margin-top:-6px">${t('ov.allClear')}</p>
      ${top.length ? `<div class="top-clients">${top.map((c) => `<a href="${c.id ? 'clients/' + esc(c.id) : 'invoices'}" data-route><span class="cl-av">${esc(initials(c.name))}</span><b>${esc(c.name || '—')}</b><span class="v">${money(c.v, cur, lang)}</span><span class="bar-mini"><i style="width:${Math.max(6, (c.v / max) * 100)}%"></i></span></a>`).join('')}</div>` : ''}`;
  }
  return `<div class="card-h"><h2>${t('ov.attention')}</h2>${lateN > items.length ? `<a href="invoices?status=overdue" data-route>${t('ov.allN', { n: lateN })}</a>` : ''}</div>${body}`;
}
function bindAttention() {
  const card = $('.att');
  card?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-peek], [data-remind]'), inv = b && data().invoices.find((x) => x.id === (b.dataset.peek || b.dataset.remind));
    if (!inv) return;
    if (b.dataset.remind) remindDialog(inv, () => render()); else peek(inv, () => render());
  });
}
// Bars per month: the paid part in orange, the rest in grey. Time on the x axis, bars start at zero (DB-08).
function drawChart(d, cur, moving = false) {
  const box = $('[data-chart]');
  if (!box) return;
  // where every bar stands right now, also in the middle of an earlier move
  const at = (r) => (r ? ['x', 'y', 'width', 'height'].map((k) => +r.getAttribute(k)) : null);
  const was = new Map(moving && !reduceMotion() ? $$('g.col:not(.is-gone)', box).map((g) => [g.dataset.k, [at(g.querySelector('.bar')), at(g.querySelector('.paid'))]]) : []);
  const n = ovRange, now = new Date(today() + 'T12:00:00');
  const months = Array.from({ length: n }, (_, k) => { const dt = new Date(now.getFullYear(), now.getMonth() - (n - 1 - k), 15); return { key: dt.toISOString().slice(0, 7), dt }; });
  for (const mo of months) {
    const list = d.invoices.filter((i) => isBilled(i) && conv(i, cur) != null && (i.dates?.issued || '').startsWith(mo.key));
    mo.total = list.reduce((s, i) => s + conv(i, cur), 0);
    mo.paid = list.filter((i) => i.status === 'paid').reduce((s, i) => s + conv(i, cur), 0);
    mo.n = list.length;
  }
  const W = box.clientWidth || 600, H = box.clientHeight || 250, padL = 44, padB = 28, padT = 10;
  const max = Math.max(1, ...months.map((x) => x.total));
  const step = niceStep(max / 4);
  const top = Math.ceil(max / step) * step;
  const cw = (W - padL) / n, bw = Math.min(46, cw * 0.56);
  const yv = (v) => padT + (H - padB - padT) * (1 - v / top);
  const short = (v) => (v >= 1e6 ? (v / 1e6).toFixed(1).replace(/\.0$/, '') + 'M' : v >= 1e3 ? Math.round(v / 1e3) + 'k' : String(v));
  let g = '';
  for (let v = 0; v <= top + 0.1; v += step) g += `<line class="grid-l" x1="${padL}" x2="${W}" y1="${yv(v)}" y2="${yv(v)}"/><text class="ax-y" x="${padL - 10}" y="${yv(v) + 4}" text-anchor="end">${short(v)}</text>`;
  const cols = months.map((mo, i) => {
    const x = padL + cw * i + (cw - bw) / 2;
    const hT = Math.max(mo.total ? 3 : 0, yv(0) - yv(mo.total)), hP = mo.paid ? Math.max(3, yv(0) - yv(mo.paid)) : 0;
    const r = Math.min(8, bw / 2);
    return `<g class="col${i === n - 1 ? ' now' : ''}" data-i="${i}" data-k="${mo.key}" style="--i:${i}"><rect class="bar" x="${x}" y="${yv(0) - hT}" width="${bw}" height="${hT}" rx="${r}"/><rect class="bar paid" x="${x}" y="${yv(0) - hP}" width="${bw}" height="${hP}" rx="${r}"/>
      <text class="ax" x="${x + bw / 2}" y="${H - 6}" text-anchor="middle">${monthName(mo.dt.getMonth(), cw < 74)}</text><rect class="bar-hit" x="${padL + cw * i}" y="0" width="${cw}" height="${H}"/></g>`;
  }).join('');
  box.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('ov.chartSummary', { n }))}"><defs><linearGradient id="bar-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--orange-2)"/><stop offset="1" style="stop-color:var(--orange)"/></linearGradient><pattern id="bar-h" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="hatch-bg" width="7" height="7"/><rect class="hatch-l" width="2" height="7"/></pattern></defs>${g}${cols}</svg><div class="chart-tip" aria-hidden="true"></div>
    <table class="sr"><caption>${esc(t('ov.chart'))}</caption><tbody>${months.map((mo) => `<tr><th>${monthName(mo.dt.getMonth())} ${mo.dt.getFullYear()}</th><td>${money(mo.total, cur, lang)}</td><td>${money(mo.paid, cur, lang)}</td></tr>`).join('')}</tbody></table>`;
  if (was.size) moveBars(box, was, { left: padL, floor: yv(0) });
  const tip = $('.chart-tip', box);
  box.querySelectorAll('g.col').forEach((gEl) => {
    gEl.addEventListener('pointerenter', () => {
      const mo = months[+gEl.dataset.i];
      const b = box.getBoundingClientRect(), bar = gEl.querySelector('.bar').getBoundingClientRect(), hit = gEl.querySelector('.bar-hit').getBoundingClientRect();
      const end = new Date(mo.dt.getFullYear(), mo.dt.getMonth() + 1, 0).getDate();
      tip.innerHTML = `<b>${money(mo.total, cur, lang)}</b><i>${money(mo.paid, cur, lang)}</i><span>${showDate(mo.key + '-01')} – ${showDate(`${mo.key}-${end}`)}</span>`;
      const half = tip.offsetWidth / 2 + 4;
      tip.style.left = `${Math.min(b.width - half, Math.max(half, hit.left - b.left + hit.width / 2))}px`;
      tip.style.top = `${Math.max(tip.offsetHeight + 12, (bar.height ? bar.top : bar.bottom) - b.top)}px`;
      tip.classList.add('on');
    });
    gEl.addEventListener('pointerleave', () => tip.classList.remove('on'));
  });
}
// Another range: the months that stay travel to their new place and size, new ones grow in from the left, the others shrink away to it.
let barRun = 0;
function moveBars(box, was, { left, floor }) {
  const run = ++barRun, svg = $('svg', box), at = (r) => ['x', 'y', 'width', 'height'].map((k) => +r.getAttribute(k)), none = [left, floor, 0, 0], moves = [];
  box.classList.add('is-moving');
  for (const g of $$('g.col', svg)) {
    const old = was.get(g.dataset.k), rects = [g.querySelector('.bar'), g.querySelector('.paid')];
    was.delete(g.dataset.k);
    if (!old) g.classList.add('is-new');
    const label = g.querySelector('.ax'), to = +label.getAttribute('x');
    rects.forEach((r, i) => moves.push({ r, from: old?.[i] || none, to: at(r) }));
    moves.push({ label, from: old ? old[0][0] + old[0][2] / 2 : left, to });
  }
  for (const old of was.values()) {
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g'); g.setAttribute('class', 'col is-gone');
    ['bar', 'bar paid'].forEach((c, i) => { if (!old[i]) return; const r = document.createElementNS('http://www.w3.org/2000/svg', 'rect'); r.setAttribute('class', c); g.append(r); moves.push({ r, from: old[i], to: none, gone: g }); });
    svg.append(g);
  }
  const start = performance.now(), dur = 620;
  const step = (now) => {
    if (run !== barRun || !svg.isConnected) return;
    const k = Math.min(1, Math.max(0, (now - start) / dur)), e = 1 - Math.pow(1 - k, 4);
    for (const m of moves) {
      if (m.label) { m.label.setAttribute('x', m.from + (m.to - m.from) * e); continue; }
      const v = m.from.map((a, i) => a + (m.to[i] - a) * e);
      ['x', 'y', 'width', 'height'].forEach((a, i) => m.r.setAttribute(a, Math.max(0, v[i])));
      m.r.setAttribute('rx', Math.min(8, v[2] / 2, v[3] / 2 + 0.01));
    }
    if (k < 1) requestAnimationFrame(step); else moves.forEach((m) => m.gone?.remove());
  };
  step(start);
}
function niceStep(raw) {
  const p = Math.pow(10, Math.floor(Math.log10(Math.max(raw, 1))));
  const f = raw / p;
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
}

// ---------- invoice table ----------
const pickBox = (id, on, label) => `<label class="pickbox"><input type="checkbox" ${id ? `data-pick="${esc(id)}"` : 'data-pick-all'} ${on ? 'checked' : ''} aria-label="${esc(label)}"></label>`;
function invoiceTable(list, picked) {
  const box = (i) => (picked ? `<td class="pick">${pickBox(i.id, picked.has(i.id), t('bk.pick', { n: i.number || t('inv.noNumber') }))}</td>` : '');
  return `<table class="tbl ${picked ? 'has-pick' : ''}"><colgroup>${picked ? '<col class="w-pick">' : ''}<col class="w-num"><col><col class="w-date"><col class="w-date"><col class="w-st"><col class="w-amt"></colgroup><thead><tr>${picked ? `<th class="pick" data-l="${esc(t('bk.all'))}">${pickBox('', false, t('bk.all'))}</th>` : ''}<th>${t('inv.number')}</th><th>${t('inv.client')}</th><th>${t('inv.date')}</th><th>${t('inv.due')}</th><th>${t('inv.status')}</th><th class="amt">${t('inv.total')}</th></tr></thead><tbody>
    ${list.map((i) => `<tr data-id="${esc(i.id)}" class="${picked?.has(i.id) ? 'is-picked' : ''}">${box(i)}
      <td data-c="number" class="num"><a class="rowlink" href="editor/${esc(i.id)}" data-route>${esc(i.number) || `<span class="mute">${t('inv.noNumber')}</span>`}</a></td>
      <td data-c="client"><span class="cli"><i aria-hidden="true">${esc(initials(i.client?.name))}</i><span title="${esc(i.client?.name || '')}">${esc(i.client?.name) || '<span class="mute">—</span>'}</span></span></td>
      <td data-c="date">${showDate(i.dates?.issued)}</td>
      <td data-c="due">${showDate(i.dates?.due)}</td>
      <td data-c="status">${pill(i)}</td>
      <td data-c="total" class="amt">${money(invTotal(i), i.currency, lang)}</td></tr>`).join('')}
  </tbody></table>`;
}
// The same invoices as cards. The bar is the time people were given to pay: it fills until the due date, and says so in words.
function invoiceCards(list, picked) {
  const T = today();
  return `<ul class="inv-cards">${list.map((i) => {
    const st = statusOf(i), all = i.dates?.issued && i.dates?.due ? Math.max(1, daysLate({ dates: { due: i.dates.issued } }, i.dates.due)) : 0, late = i.dates?.due ? daysLate(i, T) : 0;
    const part = st === 'paid' || late >= 0 ? 100 : all ? Math.min(100, Math.max(4, (1 + late / all) * 100)) : 0;
    const when = st === 'paid' ? t('pk.paid', { d: showDate(i.paidAt || i.dates?.due) }) : st === 'draft' ? t('pk.draft') : st === 'cancelled' ? t('pk.cancelled') : !i.dates?.due ? '' : late > 0 ? t('ov.daysOver', { n: daysOf(late) }) : late === 0 ? t('ov.dueToday') : t('ov.dueIn', { n: daysOf(-late) });
    return `<li class="inv-card card ${picked.has(i.id) ? 'is-picked' : ''}" data-id="${esc(i.id)}"><div class="ic-top">${pickBox(i.id, picked.has(i.id), t('bk.pick', { n: i.number || t('inv.noNumber') }))}<i class="ic-av" aria-hidden="true">${esc(initials(i.client?.name))}</i><div><b>${esc(i.client?.name) || '—'}</b><a class="rowlink" href="editor/${esc(i.id)}" data-route>${esc(i.number) || t('inv.noNumber')}</a></div></div>
      <p class="ic-sum">${money(invTotal(i), i.currency, lang)}</p>
      <dl><div><dt>${t('inv.date')}</dt><dd>${showDate(i.dates?.issued) || '—'}</dd></div><div><dt>${t('inv.due')}</dt><dd>${showDate(i.dates?.due) || '—'}</dd></div></dl>
      <div class="ic-end"><p>${pill(i)}<span>${st === 'draft' || st === 'cancelled' ? '' : when}</span></p><div class="ic-bar is-${st}" aria-hidden="true"><i style="width:${st === 'draft' || st === 'cancelled' ? 0 : part}%"></i></div></div></li>`;
  }).join('')}</ul>`;
}
function bindInvoiceTable(after = () => current && render()) {
  // the whole row shows the invoice at the side, with everything that can be done with it; its number leads straight to the editor
  $$('.tbl tbody tr, .inv-card', view()).forEach((tr) => tr.addEventListener('click', (e) => { if (e.target.closest('a, button, .pickbox, td.pick')) return; const inv = data().invoices.find((x) => x.id === tr.dataset.id); if (inv) peek(inv, after); }));
}
// What can be done with invoices: which of them it fits, and what it does. The same list serves one invoice and fifty.
const ACTS = [
  { k: 'edit', icon: 'editor', one: true, fits: () => true },
  { k: 'remind', icon: 'bell', fits: (i) => i.status === 'issued' },
  { k: 'paid', icon: 'check', fits: (i) => i.status === 'issued' },
  { k: 'issue', icon: 'send', fits: (i) => (i.status || 'draft') === 'draft' },
  { k: 'copy', icon: 'copy', fits: () => true },
  { k: 'cancel', icon: 'cancel', fits: (i) => i.status === 'issued' },
  { k: 'reopen', icon: 'history', fits: (i) => i.status === 'cancelled' },
  { k: 'delete', icon: 'trash', danger: true, fits: () => true },
];
async function act(k, list, after) {
  const fit = list.filter(ACTS.find((x) => x.k === k).fits), n = fit.length;
  if (!n) return false;
  if (k === 'edit') { go('editor/' + fit[0].id); return true; }
  if (k === 'remind') { remindAll(fit, after); return true; }
  if (k === 'copy' && n === 1) { const c = duplicate(fit[0]); saveInvoice(c); go('editor/' + c.id); return true; }
  if (k === 'delete' && !(await confirmDialog(n === 1 ? t('inv.deleteQ', { n: fit[0].number || t('inv.noNumber') }) : t('bk.deleteQ', { n: invoicesOf(n) }), { ok: n === 1 ? t('c.delete') : t('bk.deleteN', { n }), no: t('c.keep'), danger: true }))) return false;
  // one Undo for all of them: the invoices as they were, and nothing that was added
  const was = JSON.parse(JSON.stringify(fit)), added = [];
  if (k === 'copy') for (const i of [...fit].sort((a, b) => (a.number || '').localeCompare(b.number || ''))) { const c = duplicate(i); saveInvoice(c); added.push(c.id); }
  else if (k === 'delete') { const ids = new Set(fit.map((i) => i.id)); store.update((d) => { d.invoices = d.invoices.filter((x) => !ids.has(x.id)); }); }
  else for (const i of fit) {
    if (k === 'paid') markPaid(i);
    if (k === 'issue') i.status = 'issued';
    if (k === 'cancel') { i.status = 'cancelled'; i.cancelledAt = today(); }
    if (k === 'reopen') { i.status = 'issued'; delete i.cancelledAt; }
    saveInvoice(i);
  }
  after();
  toast(t('bk.did_' + k, { n: n === 1 ? fit[0].number || t('inv.noNumber') : invoicesOf(n) }), { label: t('inv.undo'), run: () => {
    store.update((d) => { d.invoices = d.invoices.filter((x) => !added.includes(x.id)); for (const o of k === 'copy' ? [] : was) { const at = d.invoices.findIndex((x) => x.id === o.id); if (at >= 0) d.invoices[at] = o; else d.invoices.push(o); } });
    after();
  } });
  return true;
}
// several reminders are written one after another: every company gets its own
function remindAll(list, after, at = 0) {
  if (at < list.length) remindDialog(list[at], after, list.length > 1 ? { at: at + 1, of: list.length, next: () => remindAll(list, after, at + 1) } : null);
}
function markPaid(inv) { inv.status = 'paid'; inv.paidAt = today(); }
// One invoice at the side, while the page stays where it is: what it is, what is due, and what can be done with it.
function peek(inv, after = () => {}) {
  const d = document.createElement('dialog'), st = statusOf(inv), left = inv.dates?.due ? Math.round((new Date(inv.dates.due + 'T12:00:00') - new Date(today() + 'T12:00:00')) / 864e5) : null;
  const when = st === 'paid' ? t('pk.paid', { d: showDate(inv.paidAt || inv.dates?.due) }) : st === 'draft' ? t('pk.draft') : st === 'cancelled' ? t('pk.cancelled') : left == null ? '' : left < 0 ? t('ov.daysOver', { n: daysOf(-left) }) : left === 0 ? t('ov.dueToday') : t('ov.dueIn', { n: daysOf(left) });
  const sent = remindersOf(inv);
  d.className = 'dlg dlg-peek'; d.setAttribute('aria-labelledby', 'pk-t');
  d.innerHTML = `<div class="dlg-card"><div class="dlg-head"><h2 id="pk-t">${esc(inv.number) || t('inv.noNumber')}</h2><div class="pk-acts">${ACTS.filter((a) => ['edit', 'copy', 'cancel', 'reopen', 'delete'].includes(a.k) && a.fits(inv)).map((a) => `<button class="icon-btn ${a.danger ? 'is-danger' : ''}" type="button" data-act="${a.k}" aria-label="${esc(t('bk.' + a.k))}" data-tip="${esc(t('bk.' + a.k))}">${icon(a.icon)}</button>`).join('')}<button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div></div>
    <div class="pk-sum"><b>${money(invTotal(inv), inv.currency, lang)}</b><p>${esc(inv.client?.name) || '—'}</p><p class="pk-when">${pill(inv)}<span>${when}</span></p></div>
    <dl class="pk-facts"><div><dt>${t('inv.date')}</dt><dd>${showDate(inv.dates?.issued) || '—'}</dd></div><div><dt>${t('inv.due')}</dt><dd>${showDate(inv.dates?.due) || '—'}</dd></div>${sent.length ? `<div><dt>${t('rm.last')}</dt><dd>${showDate(sent.at(-1).at)}</dd></div>` : ''}</dl>
    ${st === 'paid' ? `<label class="field pk-paid"><span>${t('pk.paidOn')}</span><input type="date" data-paid-at value="${esc(inv.paidAt || '')}" max="${today()}"></label>` : ''}
    <a class="pk-sheet" href="editor/${esc(inv.id)}" data-route aria-label="${esc(t('pk.edit'))}"></a>
    <div class="dlg-actions">${st === 'issued' || st === 'overdue' ? `<button class="btn btn--quiet" type="button" data-pk="remind">${t('rm.do')}</button><button class="btn btn--primary" type="button" data-pk="paid">${t('pk.gotIt')}</button>` : `<a class="btn btn--primary" href="editor/${esc(inv.id)}" data-route>${t(st === 'draft' ? 'pk.finish' : 'pk.edit')}</a>`}</div></div>`;
  $('.pk-sheet', d).append(sheetFrame(inv));
  const close = openDialog(d);
  enhanceFields(d);
  // the day the money came decides whether it was on time, so it can be put right
  $('[data-paid-at]', d)?.addEventListener('change', (e) => { if (!e.target.value) return; inv.paidAt = e.target.value; saveInvoice(inv); after(); $('.pk-when span:last-child', d).textContent = t('pk.paid', { d: showDate(inv.paidAt) }); });
  d.addEventListener('click', (e) => {
    if (e.target.closest('a[data-route]')) { close(); return; }
    const k = e.target.closest('[data-pk], [data-act]')?.dataset, what = k && (k.pk || k.act);
    if (what) { close(); act(what, [inv], after); }
  });
}
// One reminder a day for one invoice: opening the email after copying the text is still the same reminder.
function noteReminder(inv, kind, after) {
  const was = remindersOf(inv);
  inv.reminders = [...was.filter((x) => x.at !== today()), { at: today(), kind }]; delete inv.remindedAt;
  saveInvoice(inv); after();
  return () => { inv.reminders = was; saveInvoice(inv); after(); };
}
// A payment reminder in the language of the invoice: three kinds, each a step firmer. The person sends it from their own mail.
function remindDialog(inv, after = () => {}, queue = null) {
  const L = inv.lang === 'cs' ? 'cs' : 'en', late = daysLate(inv, today()), sent = remindersOf(inv).filter((x) => x.kind !== 'before'), S = { ...data().profile.supplier, ...Object.fromEntries(Object.entries(inv.supplier || {}).filter(([, x]) => x)) };
  const long = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString(L === 'cs' ? 'cs-CZ' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const make = (kind) => reminder(kind, { n: inv.number, sum: money(invTotal(inv), inv.currency, L), due: inv.dates?.due ? long(inv.dates.due) : '', late, by: long(addDays(today(), DEADLINE[kind])), last: sent.length ? long(sent.at(-1).at) : '', acc: inv.payment?.account, iban: inv.payment?.iban, vs: inv.payment?.vs, me: S.name, contact: [S.email, S.phone].filter(Boolean).join(', ') }, L);
  const mine = ofSameClient(inv), sc = clientScore(mine, today()), then = clientScore(mine.map((i) => (i.id === inv.id ? { ...i, reminders: [...remindersOf(i).filter((x) => x.at !== today()), { at: today(), kind: 'formal' }] } : i)), today());
  let kind = nextKind(sent.length);
  const drafts = {}, d = document.createElement('dialog'); d.className = 'dlg dlg-remind'; d.setAttribute('aria-labelledby', 'rm-t');
  d.innerHTML = `<div class="dlg-card"><div class="dlg-head"><div><h2 id="rm-t">${t('rm.title')}${queue ? ` <small>${t('rm.step', { a: queue.at, b: queue.of })}</small>` : ''}</h2><p>${esc(inv.client?.name) || '—'}, ${money(invTotal(inv), inv.currency, lang)}</p></div><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
    <div class="rm-who">${scoreRing(sc)}<div><b>${sc.reminders ? t('rm.count', { n: sc.reminders }) : t('rm.never')}</b><span>${[sc.lastReminder ? t('rm.lastOn', { d: showDate(sc.lastReminder) }) : '', sc.score != null && then.score < sc.score ? t('rm.drop', { n: then.score }) : ''].filter(Boolean).join(' ')}</span></div></div>
    ${late > 0 ? `<label class="field"><span>${t('rm.kind')}</span><select data-kind>${KINDS.map((k) => `<option value="${k}" ${k === kind ? 'selected' : ''}>${t('rm.k_' + k)}</option>`).join('')}</select></label>` : ''}
    <label class="field"><span>${t('rm.subj')}</span><input data-subj></label>
    <label class="field"><span>${t('rm.text')}</span><textarea data-msg data-lenis-prevent></textarea></label>
    <p class="dlg-note" data-note></p>
    <div class="dlg-actions">${queue ? `<button class="btn btn--quiet rm-skip" type="button" data-skip>${t(queue.at < queue.of ? 'rm.skip' : 'c.close')}</button>` : ''}<button class="btn btn--quiet" type="button" data-copy>${t('rm.copy')}</button><a class="btn btn--primary" data-mail href="mailto:">${t('rm.mail')}</a></div></div>`;
  const box = $('[data-msg]', d), subj = $('[data-subj]', d), mail = $('[data-mail]', d);
  const link = () => { mail.href = `mailto:${encodeURIComponent(inv.client?.email || '').replace('%40', '@')}?subject=${encodeURIComponent(subj.value)}&body=${encodeURIComponent(box.value.replace(/\n/g, '\r\n'))}`; };
  // what was typed into one kind is still there when people come back to it
  const show = () => { const m = drafts[kind] || make(kind); subj.value = m.subject; box.value = m.body; box.scrollTop = 0; $('[data-note]', d).textContent = t(kind === 'final' && late > 0 ? 'rm.noteFinal' : inv.client?.email ? 'rm.note' : 'rm.noMail'); link(); };
  const keep = () => { drafts[kind] = { subject: subj.value, body: box.value }; link(); };
  show(); box.addEventListener('input', keep); subj.addEventListener('input', keep);
  const close = openDialog(d);
  enhanceSelects(d);
  $('[data-kind]', d)?.addEventListener('change', (e) => { kind = e.target.value; show(); });
  const done = (msg) => { const undo = noteReminder(inv, late > 0 ? kind : 'before', after); toast(t(msg), { label: t('inv.undo'), run: undo }); queue?.next(); };
  d.addEventListener('click', async (e) => {
    if (e.target.closest('[data-copy]')) { try { await navigator.clipboard.writeText(`${subj.value}\n\n${box.value}`); } catch { box.select(); document.execCommand('copy'); } close(); done('rm.copied'); }
    if (e.target.closest('[data-mail]')) { close(); done('rm.opened'); }
    if (e.target.closest('[data-skip]')) { close(); queue.next(); }
  });
}
// A small menu next to its button that flips to stay inside the window.
let openMenuEl = null;
function openMenu(anchor, items) {
  closeMenu();
  const m = document.createElement('div');
  m.className = 'menu';
  m.setAttribute('role', 'menu');
  m.style.position = 'fixed';
  m.innerHTML = items.map((it, i) => `<button type="button" role="menuitem" data-i="${i}" class="${it.danger ? 'danger' : ''}">${icon(it.icon)}<span>${esc(it.label)}</span></button>`).join('');
  document.body.append(m);
  const r = anchor.getBoundingClientRect(), mw = m.offsetWidth, mh = m.offsetHeight;
  let left = r.right - mw, top = r.bottom + 6;
  if (left < 8) left = 8;
  if (top + mh > innerHeight - 8) { top = r.top - mh - 6; m.style.transformOrigin = 'bottom right'; }
  m.style.left = `${left}px`; m.style.top = `${Math.max(8, top)}px`;
  m.addEventListener('click', (e) => { const b = e.target.closest('[data-i]'); if (!b) return; closeMenu(); items[+b.dataset.i].run(); });
  m.addEventListener('keydown', (e) => {
    const bs = $$('button', m); const i = bs.indexOf(document.activeElement);
    if (e.key === 'Escape') { closeMenu(); anchor.focus(); }
    if (e.key === 'ArrowDown') { e.preventDefault(); bs[(i + 1) % bs.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); bs[(i - 1 + bs.length) % bs.length].focus(); }
  });
  openMenuEl = m;
  m.querySelector('button').focus();
  setTimeout(() => document.addEventListener('click', closeMenu, { once: true }), 0);
}
function closeMenu() {
  if (!openMenuEl) return;
  const m = openMenuEl; openMenuEl = null;
  m.classList.add('out');
  setTimeout(() => m.remove(), 180);
}
addEventListener('scroll', closeMenu, { passive: true });
addEventListener('resize', closeMenu);

// ---------- library ----------
function drawLibrary() {
  const filter = query().get('tone') || 'all';
  view().innerHTML = `<div class="view">
    <div class="view-head"><div><h1>${t('lib.title')}</h1><p>${t('lib.lead')}</p></div>
      <div class="chips" role="group">${['all', 'dark', 'light'].map((f) => `<button class="chip-btn" type="button" data-tone="${f}" aria-pressed="${f === filter}">${t('lib.' + f)}</button>`).join('')}</div></div>
    <ul class="lib-grid" data-lib></ul></div>`;
  const grid = $('[data-lib]');
  let turn = 0;
  // a wireframe of the sheet stands in every card at once; the designs fade in over it one after another
  const wire = (tone) => `<span class="wire ${tone}" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>`;
  const draw = (f) => {
    const mine = ++turn, late = [];
    grid.replaceChildren(...TEMPLATES.filter((x) => f === 'all' || x.tone === f).map((tp, i) => {
      const li = document.createElement('li');
      li.className = 'lib-card card hov';
      li.style.setProperty('--i', i);
      li.innerHTML = `<div style="position:relative"><button class="lib-thumb" type="button" data-preview="${tp.id}" aria-label="${esc(t('lib.preview', { name: tp.name }))}"></button>
        <div class="lib-hover"><a class="btn btn--primary btn--sm" href="editor?t=${tp.id}" data-route>${t('lib.use')}</a><button class="btn btn--light btn--sm" type="button" data-save="${tp.id}" aria-label="${t('lib.save')}" data-tip="${t('lib.save')}">${icon('bookmark')}</button></div></div>
        <p class="lib-meta"><b>${tp.name}</b></p>`;
      const box = $('.lib-thumb', li);
      box.innerHTML = wire(tp.tone);
      late.push(() => { const s = sheetFrame(sampleInvoice(tp.id, lang)); s.style.setProperty('--i', i); box.append(s); });
      return li;
    }));
    requestAnimationFrame(() => requestAnimationFrame(() => { if (mine === turn) late.forEach((x) => x()); }));
  };
  draw(filter);
  $$('[data-tone]').forEach((b) => b.addEventListener('click', () => {
    const f = b.dataset.tone;
    $$('[data-tone]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    history.replaceState(null, '', base() + 'library' + (f === 'all' ? '' : '?tone=' + f));
    grid.classList.add('is-filtered');
    draw(f);
  }));
  grid.addEventListener('click', async (e) => {
    const s = e.target.closest('[data-save]');
    if (s) { savePreset({ template: s.dataset.save }); return; }
    const p = e.target.closest('[data-preview]');
    if (p) previewDialog(p.dataset.preview);
  });
}
function savePreset(p, name) {
  const tp = TEMPLATES.find((x) => x.id === p.template);
  store.update((d) => d.presets.push({ id: uid(), name: name || tp?.name || 'Design', template: p.template, accent: p.accent || sampleInvoice(p.template).accent, backdrop: p.backdrop || d.settings.backdrop || 'coal', lang: p.lang || d.profile.lang, currency: p.currency || d.profile.currency, created: new Date().toISOString() }));
  toast(t('lib.saved'));
}
function previewDialog(id) {
  const tp = TEMPLATES.find((x) => x.id === id);
  const d = document.createElement('dialog');
  d.className = 'dlg dlg-preview';
  d.innerHTML = `<div class="dlg-card"><div data-frame></div><div class="dlg-side"><div class="dlg-head"><h2>${tp.name}</h2><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
    <p>${t('lib.lead')}</p><a class="btn btn--primary" href="editor?t=${id}" data-route>${t('lib.use')}</a><button class="btn btn--quiet" type="button" data-s>${icon('bookmark')}<span>${t('lib.save')}</span></button></div></div>`;
  $('[data-frame]', d).append(sheetFrame(sampleInvoice(id, lang)));
  const close = openDialog(d);
  $('[data-s]', d).addEventListener('click', () => savePreset({ template: id }));
  d.addEventListener('click', (e) => { if (e.target.closest('a[data-route]')) close(); });
}

// ---------- invoices ----------
function drawInvoices() {
  const q = query();
  let status = q.get('status') || 'all', search = q.get('q') || '', look = data().settings.invView === 'cards' ? 'cards' : 'table';
  view().innerHTML = `<div class="view">
    <div class="view-head"><div><h1>${t('inv.title')}</h1><p>${t('inv.lead')}</p></div><div class="toggle view-sw" role="group" aria-label="${t('inv.view')}">${[['table', 'rows'], ['cards', 'cards']].map(([k, ic]) => `<button type="button" data-look="${k}" aria-pressed="${k === look}">${icon(ic)}<span>${t('inv.v_' + k)}</span></button>`).join('')}</div></div>
    <div class="view-head" style="margin-bottom:20px;align-items:center">
      <label class="search">${icon('search')}<span class="sr">${t('inv.search')}</span><input type="search" placeholder="${t('inv.search')}" value="${esc(search)}" data-q></label>
      <div class="chips" role="group">${['all', 'draft', 'issued', 'overdue', 'paid', ...(status === 'cancelled' || data().invoices.some((i) => i.status === 'cancelled') ? ['cancelled'] : [])].map((s) => `<button class="chip-btn" type="button" data-st="${s}" aria-pressed="${s === status}">${t('inv.' + s)}<span class="n">${s === 'all' ? data().invoices.length : data().invoices.filter((i) => statusOf(i) === s).length}</span></button>`).join('')}</div></div>
    <div data-list></div></div>`;
  const list = $('[data-list]');
  const PAGE = 20, picked = new Set();
  let shown = PAGE, found = [], lastPick = null;
  // rows from `first` on come in one after another in a card that already has its final height
  const draw = (first = 0) => {
    const all = data().invoices;
    if (!all.length) { found = []; picked.clear(); showPicks(); list.innerHTML = `<div class="empty"><p>${t('inv.none')}</p><a class="btn btn--primary btn--sm" href="library" data-route>${t('ov.pick')}</a></div>`; return; }
    const s = search.toLowerCase();
    const rows = sortByDate(all).filter((i) => (status === 'all' || statusOf(i) === status) && (!s || (i.number || '').toLowerCase().includes(s) || (i.client?.name || '').toLowerCase().includes(s)));
    const left = rows.length - shown;
    // what is not in the list any more is not chosen any more, so nothing happens to an invoice nobody sees
    found = rows; for (const id of picked) if (!rows.some((i) => i.id === id)) picked.delete(id);
    list.innerHTML = rows.length ? `${look === 'cards' ? `<div class="pick-line"><label>${pickBox('', false, t('bk.all')).replace('<label', '<span').replace('</label>', '</span>')}${t('bk.all')}</label></div>${invoiceCards(rows.slice(0, shown), picked)}` : `<section class="card"><div class="tbl-wrap">${invoiceTable(rows.slice(0, shown), picked)}</div></section>`}${left > 0 ? `<button class="btn btn--quiet more" type="button" data-more>${t('inv.more')}<span class="n">${left}</span>${icon('chev')}</button>` : ''}` : `<div class="empty"><p>${t('inv.empty')}</p></div>`;
    bindInvoiceTable(() => redraw());
    showPicks();
    $('[data-more]')?.addEventListener('click', () => { const from = shown; shown += PAGE; draw(from); $$('.tbl tbody tr, .inv-card', list)[from]?.querySelector('a')?.focus({ preventScroll: true }); });
    getLenis()?.resize(); // the page has its full height at once, so it can be scrolled while the rows still come in
    if (reduceMotion()) return;
    $$('.tbl tbody tr, .inv-card', list).forEach((tr, i) => { if (i >= first) { tr.classList.add('row-in'); tr.style.setProperty('--i', i - first); } });
  };
  const redraw = () => { counts(); draw(Infinity); };
  const counts = () => $$('[data-st]').forEach((b) => { const k = b.dataset.st; $('.n', b).textContent = k === 'all' ? data().invoices.length : data().invoices.filter((i) => statusOf(i) === k).length; });
  // the bar with the actions is there only while something is chosen; every action says for how many of them it is
  function showPicks() {
    const chosen = found.filter((i) => picked.has(i.id)), n = chosen.length, all = $('[data-pick-all]', list);
    if (all) { all.checked = n > 0 && n === found.length; all.indeterminate = n > 0 && n < found.length; }
    $$('[data-id]', list).forEach((el) => { const on = picked.has(el.dataset.id); el.classList.toggle('is-picked', on); $('[data-pick]', el).checked = on; });
    pickBar(chosen, async (k) => { if (await act(k, chosen, redraw)) { picked.clear(); if ($('[data-list]') === list) showPicks(); } }, () => { picked.clear(); showPicks(); });
  }
  list.addEventListener('click', (e) => { const td = e.target.closest('td.pick'); if (td && !e.target.closest('.pickbox')) $('input', td).click(); });
  list.addEventListener('click', (e) => {
    const box = e.target.closest('[data-pick], [data-pick-all]');
    if (!box) return;
    if (box.matches('[data-pick-all]')) { if (box.checked) found.forEach((i) => picked.add(i.id)); else picked.clear(); lastPick = null; showPicks(); return; }
    // Shift takes everything between the last one and this one
    const ids = found.map((i) => i.id), id = box.dataset.pick, from = e.shiftKey && lastPick ? ids.indexOf(lastPick) : -1, to = ids.indexOf(id);
    for (const x of from >= 0 ? ids.slice(Math.min(from, to), Math.max(from, to) + 1) : [id]) { if (box.checked) picked.add(x); else picked.delete(x); }
    lastPick = id; showPicks();
  });
  const sync = () => { const p = new URLSearchParams(); if (status !== 'all') p.set('status', status); if (search) p.set('q', search); history.replaceState(null, '', base() + 'invoices' + (p.toString() ? '?' + p : '')); };
  $('[data-q]').addEventListener('input', (e) => { search = e.target.value.trim(); shown = PAGE; sync(); draw(); });
  $$('[data-st]').forEach((b) => b.addEventListener('click', () => { status = b.dataset.st; $$('[data-st]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); shown = PAGE; sync(); draw(); }));
  $$('[data-look]').forEach((b) => b.addEventListener('click', () => {
    if (b.dataset.look === look) return;
    look = b.dataset.look;
    store.update((dd) => { dd.settings.invView = look; });
    $$('[data-look]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    morph(list, () => draw(Infinity));
  }));
  draw();
}
// One bar for the whole app: it comes up from the bottom edge and goes back there.
let bar = null, barOff = 0;
function pickBar(list, run, clear) {
  const n = list.length;
  if (!n) { if (!bar) return; const old = bar; bar = null; old.classList.add('out'); document.body.classList.remove('has-picks'); setTimeout(() => old.remove(), reduceMotion() ? 0 : 260); return; }
  if (!bar) { bar = document.createElement('div'); bar.className = 'picks'; bar.setAttribute('role', 'toolbar'); document.body.append(bar); document.body.classList.add('has-picks'); }
  bar.setAttribute('aria-label', t('bk.bar'));
  const had = document.activeElement?.closest?.('.picks') && document.activeElement.dataset.act;
  bar.innerHTML = `<p aria-live="polite"><b>${n}</b> ${t(plural(n, 'bk.sel1', 'bk.sel2', 'bk.sel5'))}</p><div>${ACTS.filter((a) => !(a.one && n > 1)).map((a) => [a, list.filter(a.fits).length]).filter(([, c]) => c).map(([a, c]) => `<button type="button" data-act="${a.k}" class="${a.danger ? 'is-danger' : ''}">${icon(a.icon)}<span>${t('bk.' + a.k)}</span>${n > 1 ? `<i>${c}</i>` : ''}</button>`).join('')}</div><button class="icon-btn" type="button" data-clear aria-label="${t('bk.clear')}" data-tip="${t('bk.clear')}">${icon('x')}</button>`;
  if (had) $(`[data-act="${had}"]`, bar)?.focus();
  bar.onclick = (e) => { if (e.target.closest('[data-clear]')) { clear(); return; } const k = e.target.closest('[data-act]')?.dataset.act; if (k) run(k); };
  bar.onkeydown = (e) => { if (e.key === 'Escape') clear(); };
}
// Every row travels to the place of its card and back. The browser does the way between the two pictures; where it can't, the new view is there at once.
let morphing = null;
function morph(box, change) {
  if (!document.startViewTransition || reduceMotion()) { change(); return; }
  morphing?.skipTransition();
  const name = () => { let k = 0; $$('[data-id]', box).forEach((el) => { const r = el.getBoundingClientRect(), on = r.bottom > 0 && r.top < innerHeight && k < 24; el.style.viewTransitionName = on ? `i-${CSS.escape(el.dataset.id)}` : ''; if (on) k++; }); };
  document.documentElement.classList.add('is-morph');
  name();
  const vt = morphing = document.startViewTransition(() => { change(); name(); });
  vt.finished.catch(() => {}).then(() => { if (morphing !== vt) return; morphing = null; $$('[data-id]', box).forEach((el) => { el.style.viewTransitionName = ''; }); document.documentElement.classList.remove('is-morph'); });
  vt.ready.catch(() => {});
}

// ---------- clients ----------
const clientInvoices = (c) => data().invoices.filter((i) => i.clientId === c.id);
// every invoice of one client in a window; a row opens the invoice
function historyDialog(c) {
  const list = sortByDate(clientInvoices(c)), d = document.createElement('dialog');
  d.className = 'dlg dlg-wide dlg-hist';
  d.innerHTML = `<div class="dlg-card"><div class="dlg-head"><div><h2>${t('cl.histOf')}</h2><p>${esc(c.name)} · ${list.length === 1 ? t('cl.invoices1') : t('cl.invoices', { n: list.length })}</p></div><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
    <ul class="hist">${list.map((i, k) => `<li style="--i:${Math.min(k, 14)}"><button type="button" data-open="${esc(i.id)}"><span class="hist-n">${esc(i.number) || t('inv.noNumber')}</span><span class="hist-d">${icon('calendar')}${showDate(i.dates?.issued)}</span>${pill(i)}<b>${money(invTotal(i), i.currency, lang)}</b>${icon('arrow')}</button></li>`).join('')}</ul></div>`;
  const close = openDialog(d);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) { close(); go('editor/' + b.dataset.open); } });
}
function drawClients(id) {
  if (id) return drawClient(id);
  const d = data();
  view().innerHTML = `<div class="view">
    <div class="view-head"><div><h1>${t('cl.title2')}</h1><p>${t('cl.lead')}</p></div><div class="actions"><button class="btn btn--primary" type="button" data-add>${icon('plus')}<span>${t('cl.add')}</span></button></div></div>
    ${d.clients.length ? `<div class="cl-grid">${d.clients.map((c, i) => {
      const inv = clientInvoices(c);
      const byCur = {}, openCur = {};
      for (const x of inv) {
        if (!isBilled(x)) continue;
        const k = x.currency || 'CZK';
        byCur[k] = (byCur[k] || 0) + invTotal(x);
        if (x.status === 'issued') openCur[k] = (openCur[k] || 0) + invTotal(x);
      }
      const whole = (v, k) => new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { style: 'currency', currency: k, maximumFractionDigits: 0 }).format(v || 0);
      const fmt = (o) => Object.entries(o).map(([k, v]) => whole(v, k)).join(' + ') || whole(0, d.profile.currency || 'CZK');
      const n = inv.length, sc = clientScore(inv, today());
      const last = sortByDate(inv)[0];
      const lines = [['pin', esc(c.city || '')], ['call', esc(c.phone || '')], ['id', c.ico ? `IČO ${esc(c.ico)}` : c.dic ? `DIČ ${esc(c.dic)}` : ''], ['calendar', last ? `${t('cl.lastInv')} ${showDate(last.dates?.issued)}` : '']].filter(([, v]) => v);
      const tile = (label, v) => `<div data-pane><span>${label}</span><b>${v}</b></div>`;
      return `<article class="cl-card card hov" style="--i:${i}"><div class="cl-top"><div class="cl-id"><a href="clients/${esc(c.id)}" data-route>${esc(c.name)}</a></div>
        ${n ? `<button class="cl-hist" type="button" data-hist="${esc(c.id)}" aria-haspopup="dialog" aria-label="${esc(t('cl.histOf'))}, ${n === 1 ? t('cl.invoices1') : t('cl.invoices', { n })}" data-tip="${esc(t('cl.histOf'))}">${icon('history')}<b>${n}</b></button>` : ''}</div>
        <div class="cl-score">${scoreRing(sc)}<div><b>${t(sc.score == null ? 'sc.none' : 'sc.' + scoreLevel(sc.score))}</b><span>${sc.score == null ? t('sc.noneD') : scoreFacts(sc)}</span></div></div>
        <ul class="cl-lines">${lines.map(([ic, v]) => `<li>${icon(ic)}<span>${v}</span></li>`).join('')}${n ? '' : `<li>${icon('invoices')}<span>${t('cl.invoices0')}</span></li>`}</ul>
        <div class="cl-nums">${tile(t('cl.billed'), fmt(byCur))}${tile(t('cl.open'), fmt(openCur))}</div></article>`;
    }).join('')}<button class="cl-add" type="button" data-add>${icon('plus')}<span>${t('cl.add')}</span></button></div>` : `<div class="empty"><h3>${t('cl.title2')}</h3><p>${t('cl.empty')}</p><button class="btn btn--primary btn--sm" type="button" data-add>${t('cl.add')}</button></div>`}
  </div>`;
  glassCards($$('.cl-card'));
  $$('[data-add]').forEach((b) => b.addEventListener('click', () => clientDialog()));
  $$('[data-hist]').forEach((b) => b.addEventListener('click', () => historyDialog(d.clients.find((x) => x.id === b.dataset.hist))));
}
function drawClient(id) {
  const d = data();
  const c = d.clients.find((x) => x.id === id);
  if (!c) return drawNotFound();
  const list = sortByDate(clientInvoices(c));
  const tp = TEMPLATES.find((x) => x.id === c.template), sc = clientScore(list, today());
  view().innerHTML = `<div class="view">
    <a class="back" href="clients" data-route>${icon('back')}<span>${t('cl.back')}</span></a>
    <div class="view-head"><h1>${esc(c.name)}</h1>
      <div class="actions"><button class="btn btn--primary" type="button" data-new>${icon('plus')}<span>${t('cl.newFor')}</span></button>${list.length ? `<button class="btn btn--quiet" type="button" data-copy>${icon('copy')}<span>${t('cl.copyLast')}</span></button>` : ''}<button class="btn btn--quiet" type="button" data-edit>${t('cl.edit')}</button></div></div>
    <div class="cl-detail"><section class="card"><div class="card-h"><h2>${t('cl.history')}</h2></div>${list.length ? `<div class="tbl-wrap">${invoiceTable(list)}</div>` : `<div class="empty"><p>${t('cl.noHistory')}</p></div>`}</section>
      <aside class="cl-side"><section class="card cl-trust"><div class="card-h"><h2>${t('sc.title')}</h2></div>${scoreRing(sc, 'is-big')}<b>${t(sc.score == null ? 'sc.none' : 'sc.' + scoreLevel(sc.score))}</b>
        ${sc.score == null ? `<p>${t('sc.noneD')}</p>` : `<dl>${[['onTime', sc.onTime], ['late', sc.late], ['overdue', sc.overdue], ['cancelled', sc.cancelled], ['reminders', sc.reminders]].map(([k, n]) => `<div class="${n ? '' : 'is-zero'}"><dt>${t('sc.n_' + k)}</dt><dd>${n}</dd></div>`).join('')}</dl><p>${t('sc.how')}</p>`}</section>
      <section class="cl-info card"><dl>
        ${[['ed.ico', c.ico], ['ed.dic', c.dic], ['ed.street', [c.street, [c.zip, c.city].filter(Boolean).join(' '), c.country].filter(Boolean).join(', ')], ['ed.email', c.email], ['cl.defaultTpl', tp?.name], ['cl.defaultDue', c.dueDays], ['cl.notes', c.notes]].filter(([, v]) => v).map(([k, v]) => `<div><dt>${t(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
      </dl><button class="btn btn--danger btn--sm" type="button" data-del style="justify-self:start">${icon('trash')}<span>${t('cl.delete')}</span></button></section></aside></div></div>`;
  bindInvoiceTable();
  $('[data-edit]').addEventListener('click', () => clientDialog(c));
  $('[data-new]').addEventListener('click', () => {
    // a new invoice for this client: their details, plus the design and bank details of the last invoice
    const last = list[0];
    const base0 = last ? duplicate(last, { keepItems: false }) : newInvoiceFrom({ template: c.template || 'studio', number: '' });
    base0.client = pickClientFields(c);
    base0.clientId = c.id;
    if (!last) { base0.dates = { issued: today(), taxable: '', due: addDays(today(), num(c.dueDays) || d.profile.dueDays || 14) }; }
    saveInvoice(base0);
    go('editor/' + base0.id);
  });
  $('[data-copy]')?.addEventListener('click', () => { const cp = duplicate(list[0]); cp.client = pickClientFields(c); saveInvoice(cp); go('editor/' + cp.id); });
  $('[data-del]').addEventListener('click', async () => {
    if (!(await confirmDialog(t('cl.deleteQ', { n: c.name }), { ok: t('c.delete'), no: t('c.keep'), danger: true }))) return;
    store.update((x) => { x.clients = x.clients.filter((k) => k.id !== c.id); });
    toast(t('cl.deleted'));
    go('clients');
  });
}
const pickClientFields = (c) => ({ name: c.name || '', ico: c.ico || '', dic: c.dic || '', street: c.street || '', city: c.city || '', zip: c.zip || '', region: c.region || '', country: c.country || '', email: c.email || '' });
const PF_REQ = new Set(['s.name', 's.ico', 's.dic', 's.street', 's.city']);
function clientDialog(c = null, onSave) {
  const x = c || { id: '', name: '', ico: '', dic: '', street: '', city: '', zip: '', region: '', country: '', email: '', template: 'studio', dueDays: '', notes: '' };
  const d = document.createElement('dialog');
  d.className = 'dlg dlg-wide';
  const f = (k, label, type = 'text', extra = '') => `<label class="field"><span><span>${t(label)}${k === 'name' ? star : ''}</span></span><input name="${k}" type="${type}" value="${esc(x[k] ?? '')}" ${extra}></label>`;
  d.innerHTML = `<form class="dlg-card" data-f novalidate>
    <div class="dlg-head"><h2>${c ? t('cl.edit') : t('cl.add')}</h2><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
    ${f('name', 'ed.name', 'text', 'required autocomplete="organization"')}
    <div class="grid2">${f('ico', 'ed.ico', 'text', 'inputmode="numeric"')}${f('dic', 'ed.dic')}</div>
    ${f('street', 'ed.street')}
    <div class="grid-zip">${f('zip', 'ed.zip')}${f('city', 'ed.city')}</div><div class="grid2">${f('region', 'ed.region')}${f('country', 'ed.country')}</div>
    <div class="grid2">${f('email', 'ed.email', 'email')}${f('phone', 'ed.phone', 'tel')}</div>
    <div class="grid2">${f('dueDays', 'cl.defaultDue', 'number', 'min="0" max="365"')}</div>
    <label class="field"><span>${t('cl.defaultTpl')}</span><select name="template">${TEMPLATES.map((tp) => `<option value="${tp.id}" ${tp.id === x.template ? 'selected' : ''}>${tp.name}</option>`).join('')}</select></label>
    <label class="field"><span>${t('cl.notes')}</span><textarea name="notes">${esc(x.notes || '')}</textarea></label>
    <div class="dlg-actions"><button class="btn btn--quiet btn--sm" type="button" data-x>${t('c.cancel')}</button><button class="btn btn--primary btn--sm" type="submit">${t('cl.save')}</button></div></form>`;
  const close = openDialog(d);
  enhancePhones(d);
  enhanceSelects(d);
  enhanceFields(d);
  $('[data-f]', d).addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;
    if (!form.name.value.trim()) { form.name.setAttribute('aria-invalid', 'true'); form.name.focus(); return; }
    if (!checkAll(form)) { toast(t('v.fix')); return; }
    const out = { ...x, id: x.id || uid(), demo: undefined };
    for (const k of ['name', 'ico', 'dic', 'street', 'city', 'zip', 'region', 'country', 'email', 'phone', 'dueDays', 'template', 'notes']) out[k] = form[k].value.trim();
    store.update((dd) => { const i = dd.clients.findIndex((k) => k.id === out.id); if (i >= 0) dd.clients[i] = out; else dd.clients.push(out); });
    close();
    toast(t('cl.saved'));
    if (onSave) onSave(out); else render();
  });
  setTimeout(() => d.querySelector('input').focus(), 50);
}

// ---------- my templates ----------
function drawPresets() {
  const d = data();
  view().innerHTML = `<div class="view"><div class="view-head"><div><h1>${t('mt.title')}</h1><p>${t('mt.lead')}</p></div></div>
    ${d.presets.length ? `<ul class="mt-grid" data-mt></ul>` : `<div class="empty"><p>${t('mt.empty')}</p><a class="btn btn--primary btn--sm" href="library" data-route>${t('app.library')}</a></div>`}</div>`;
  const grid = $('[data-mt]');
  if (!grid) return;
  d.presets.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'mt-card card hov';
    li.style.setProperty('--i', i);
    const inv = sampleInvoice(p.template, p.lang || lang);
    inv.accent = p.accent;
    li.append(sheetFrame(inv));
    li.insertAdjacentHTML('beforeend', `<div class="mt-row"><div style="min-width:0;display:grid"><b>${esc(p.name)}</b><span>${esc(TEMPLATES.find((x) => x.id === p.template)?.name || '')}</span></div>
      <div style="display:flex;gap:4px"><a class="btn btn--light btn--sm" href="editor?p=${esc(p.id)}" data-route>${t('mt.use')}</a><button class="icon-btn" type="button" data-m="${esc(p.id)}" aria-label="${t('inv.actions')}">${icon('dots')}</button></div></div>`);
    grid.append(li);
  });
  grid.addEventListener('click', (e) => {
    const b = e.target.closest('[data-m]');
    if (!b) return;
    e.stopPropagation();
    const p = data().presets.find((x) => x.id === b.dataset.m);
    openMenu(b, [
      { label: t('mt.rename'), icon: 'editor', run: async () => { const n = await promptDialog(t('ed.tplName'), p.name); if (n) { store.update((dd) => { dd.presets.find((x) => x.id === p.id).name = n; }); toast(t('mt.renamed')); render(); } } },
      { label: t('mt.delete'), icon: 'trash', danger: true, run: async () => { if (await confirmDialog(t('mt.deleteQ', { n: p.name }), { ok: t('c.delete'), no: t('c.keep'), danger: true })) { store.update((dd) => { dd.presets = dd.presets.filter((x) => x.id !== p.id); }); render(); } } },
    ]);
  });
}

// ---------- profile ----------
function drawProfile() {
  const d = data(), p = d.profile, s = p.supplier, u = store.session();
  const f = (k, label, v, type = 'text', extra = '') => `<label class="field"><span><span>${t(label)}${PF_REQ.has(k) ? star : ''}</span></span><input name="${k}" ${PF_REQ.has(k) ? 'aria-required="true"' : ''} type="${type}" value="${esc(v ?? '')}" ${extra}></label>`;
  view().innerHTML = `<div class="view"><div class="view-head"><div><h1>${t('pf.title')}</h1><p>${t('pf.lead')}</p></div></div>
    <div class="pf"><form class="pf-form" data-pf novalidate>
      <section class="card"><h2>${t('pf.business')}</h2>
        ${f('s.name', 'ed.name', s.name, 'text', 'autocomplete="organization"')}
        <div class="grid2">${f('s.ico', 'ed.ico', s.ico, 'text', 'inputmode="numeric"')}${f('s.dic', 'ed.dic', s.dic)}</div>
        ${f('s.street', 'ed.street', s.street, 'text', 'autocomplete="street-address"')}
        <div class="grid-zip">${f('s.zip', 'ed.zip', s.zip, 'text', 'autocomplete="postal-code"')}${f('s.city', 'ed.city', s.city, 'text', 'autocomplete="address-level2"')}</div><div class="grid2">${f('s.region', 'ed.region', s.region, 'text', 'autocomplete="address-level1"')}${f('s.country', 'ed.country', s.country, 'text', 'autocomplete="country-name"')}</div>
        <div class="grid2">${f('s.email', 'ed.email', s.email, 'email')}${f('s.phone', 'ed.phone', s.phone, 'tel')}</div>
        ${f('s.web', 'ed.web', s.web, 'url')}
        <label class="field"><span><span>${t('ed.registry')}${star}</span></span><input name="s.registry" value="${esc(s.registry)}"><span class="help">${t('ed.registryHelp')}</span></label>
        <label class="field"><span>${t('ed.vat')}</span><select name="s.vat">${['non', 'payer', 'identified'].map((v) => `<option value="${v}" ${s.vat === v ? 'selected' : ''}>${t('ed.vat' + v[0].toUpperCase() + v.slice(1))}</option>`).join('')}</select></label>
      </section>
      <section class="card"><h2>${t('pf.bank')}</h2>
        <label class="field"><span><span>${t('ed.account')}${star}</span></span><input name="p.account" value="${esc(p.payment.account)}"><span class="help">${t('ed.accountHelp')}</span></label>
        <div class="grid2">${f('p.iban', 'ed.iban', p.payment.iban)}${f('p.swift', 'ed.swift', p.payment.swift)}</div>
      </section>
      <section class="card"><h2>${t('pf.defaults')}</h2>
        <label class="check"><input type="checkbox" name="autoNumber" ${p.autoNumber !== false ? 'checked' : ''}><span>${t('ed.autoNum')}</span></label>
        <div class="grid3">${f('dueDays', 'pf.dueDays', p.dueDays, 'number', 'min="0" max="365"')}
          <label class="field"><span>${t('pf.docLang')}</span><select name="lang"><option value="en" ${p.lang === 'en' ? 'selected' : ''}>English</option><option value="cs" ${p.lang === 'cs' ? 'selected' : ''}>Čeština</option></select></label>
          <label class="field"><span>${t('ed.currency')}</span><select name="currency">${CURRENCIES.map((c) => `<option ${p.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label></div>
        ${fileField('logo', t('ed.logo'), p.logo)}
        ${fileField('signature', t('ed.signature'), p.signature)}
      </section>
      <div><button class="btn btn--primary" type="submit">${t('pf.save')}</button></div>
    </form>
    <aside class="pf-side">
      <section class="card"><h2>${t('pf.account')}</h2><p><b style="color:var(--on-dark);font-weight:500">${esc(u.name)}</b><br>${esc(u.email)}</p></section>
    </aside></div></div>`;
  const form = $('[data-pf]');
  const vatSel = form.elements['s.vat'], dic = form.elements['s.dic'];
  needDic(dic, vatSel.value);
  vatSel.addEventListener('change', () => needDic(dic, vatSel.value));
  const files = { logo: p.logo, signature: p.signature };
  bindFiles(form, files, () => {});
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!checkAll(form)) { toast(t('v.fix')); return; }
    store.update((dd) => {
      const P = dd.profile;
      for (const el of form.elements) {
        if (!el.name) continue;
        const [grp, key] = el.name.split('.');
        if (key && grp === 's') P.supplier[key] = el.value.trim();
        else if (key && grp === 'p') P.payment[key] = el.value.trim();
        else if (['numbering', 'lang', 'currency'].includes(el.name)) P[el.name] = el.value.trim() || P[el.name];
        else if (el.name === 'autoNumber') P.autoNumber = el.checked;
        else if (el.name === 'dueDays') P.dueDays = Math.max(0, Math.min(365, parseInt(el.value, 10) || 14));
      }
      P.logo = files.logo; P.signature = files.signature;
    });
    toast(t('pf.saved'));
  });
}
// ---------- settings: theme, language, currency and your data ----------
const THEMES = [['ember', '#e8612a'], ['ocean', '#3f72f0'], ['lime', '#c3f05c'], ['violet', '#8566ee'], ['rose', '#e8457a'], ['mono', '#e9e8e4']];
// ---------- the bell: what happened, newest first ----------
const NEWS = { reminder: 'bell', overdue: 'clock', paid: 'check', cancelled: 'cancel' };
function bellDot() { const d = data(); if (d) $('[data-bell-dot]').hidden = !unread(newsOf(d.invoices, today()), d.settings.newsSeen || []).length; }
function drawNews(box) {
  const T = today(), all = newsOf(data().invoices, T), list = all.slice(0, 40), seen = data().settings.newsSeen || [], fresh = new Set(unread(all, seen).map((e) => e.id));
  const ago = (iso) => { const n = daysLate({ dates: { due: iso } }, T); return n === 0 ? t('nt.today') : n === 1 ? t('nt.yesterday') : showDate(iso); };
  const group = (e) => { const n = daysLate({ dates: { due: e.at } }, T); return n < 1 ? 'today' : n < 7 ? 'week' : 'older'; };
  let last = '';
  box.innerHTML = `<div class="news-in"><header><h2 id="news-t">${t('nt.title')}</h2><button class="icon-btn" type="button" data-news-x aria-label="${t('c.close')}">${icon('x')}</button></header>
    ${list.length ? `<ul data-lenis-prevent>${list.map((e) => { const g = group(e), head = g !== last ? `<li class="news-g">${t('nt.g_' + g)}</li>` : ''; last = g;
      return `${head}<li><button type="button" data-news="${esc(e.inv.id)}" class="is-${e.type}"><i aria-hidden="true">${icon(NEWS[e.type])}</i><span><b>${t('nt.' + e.type + (e.type === 'reminder' ? '_' + (e.extra || 'formal') : ''))}</b><small>${esc(e.inv.client?.name) || '—'}, ${esc(e.inv.number)}</small></span><em>${money(invTotal(e.inv), e.inv.currency, lang)}<small>${ago(e.at)}</small></em>${fresh.has(e.id) ? `<u title=""><span class="sr">${t('nt.new')}</span></u>` : ''}</button></li>`; }).join('')}</ul>` : `<p>${t('nt.none')}</p>`}</div>`;
  if (fresh.size) store.update((d) => { d.settings.newsSeen = all.filter((e) => e.type === 'overdue').map((e) => e.id); });
}
function bellOnce() {
  const b = $('[data-bell]'), box = $('[data-news-pop]');
  let on = false, off = 0;
  // the window grows out of the middle of the bell, wherever the words in the bar push it
  const place = () => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, w = box.offsetWidth, right = Math.max(10, innerWidth - x - 46); box.style.right = `${right}px`; box.style.transformOrigin = `${x - (innerWidth - right - w)}px ${-(box.offsetTop - r.top - r.height / 2)}px`; };
  const open = () => { clearTimeout(off); on = true; drawNews(box); box.hidden = false; box.classList.remove('out'); if (!isMobile() || innerWidth > 640) place(); else box.removeAttribute('style'); $('[data-bell-dot]').hidden = true; b.setAttribute('aria-expanded', 'true'); box.focus({ preventScroll: true }); };
  const close = (back) => { if (!on) return; on = false; box.classList.add('out'); b.setAttribute('aria-expanded', 'false'); if (back) b.focus({ preventScroll: true }); off = setTimeout(() => { box.hidden = true; box.classList.remove('out'); }, reduceMotion() ? 0 : 240); };
  b.addEventListener('click', () => (on ? close(true) : open()));
  document.addEventListener('pointerdown', (e) => { if (on && !e.target.closest('[data-news-pop], [data-bell]')) close(); });
  document.addEventListener('keydown', (e) => { if (on && e.key === 'Escape') close(true); });
  box.addEventListener('focusout', (e) => { if (on && e.relatedTarget && !box.contains(e.relatedTarget) && e.relatedTarget !== b) close(); });
  box.addEventListener('click', (e) => {
    if (e.target.closest('[data-news-x]')) { close(true); return; }
    const id = e.target.closest('[data-news]')?.dataset.news, inv = id && data().invoices.find((x) => x.id === id);
    if (inv) { close(); peek(inv, () => render()); }
  });
}
// ---------- storage and plans ----------
function drawStore() {
  const d = data(); if (!d) return;
  const used = store.used(), limit = limitOf(d.settings.plan), p = percent(used, limit), txt = t('st.of', { a: bytes(used, lang), b: bytes(limit, lang) }), say = p > 0 && p < 0.1 ? `< ${(0.1).toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB')} %` : `${p.toLocaleString(lang === 'cs' ? 'cs-CZ' : 'en-GB', { maximumFractionDigits: p < 10 ? 1 : 0 })} %`;
  $('[data-st-pct]').textContent = say; $('[data-st-txt]').textContent = txt;
  $('[data-st-bar]').style.width = `${Math.max(1.5, p)}%`; $('[data-st-ring]').setAttribute('stroke-dasharray', `${Math.max(3, p)} 100`);
  const a = $('[data-store]'); a.classList.toggle('is-full', p >= 90); a.setAttribute('aria-label', `${t('st.title')}: ${txt}. ${t('st.more')}`);
}
addEventListener('store:full', () => toast(t('st.full'), { label: t('st.more'), run: () => go('plans') }));
let planYear = true;
function drawPlans() {
  const d = data(), have = d.settings.plan || 'free', want = d.settings.wantPlan, kc = (n) => new Intl.NumberFormat(lang === 'cs' ? 'cs-CZ' : 'en-GB', { style: 'currency', currency: 'CZK', maximumFractionDigits: 0 }).format(n);
  view().innerHTML = `<div class="view pl">
    <div class="view-head"><div><h1>${t('pl.title')}</h1><p>${t('pl.lead')}</p></div>
      <div class="toggle pl-when" role="group" aria-label="${t('pl.billing')}">${[[false, 'pl.month'], [true, 'pl.year']].map(([y, k]) => `<button type="button" data-year="${y ? 1 : ''}" aria-pressed="${planYear === y}">${t(k)}${y ? ` <em>−${SAVE} %</em>` : ''}</button>`).join('')}</div></div>
    <p class="pl-note">${icon('info')}<span>${t('pl.soon')}</span></p>
    <div class="pl-grid">${PLANS.map((p) => `<section class="card pl-card ${p.best ? 'is-best' : ''}" data-plan="${p.id}"><header><h2>${t('pl.' + p.id)}</h2><p>${t('pl.' + p.id + 'D')}</p></header>
      <p class="pl-price"><b data-price></b><span data-per></span></p>
      <p class="pl-gb">${icon('storage')}<span>${p.gb ? t('pl.gb', { n: bytes(p.gb * 1e9, lang) }) : t('pl.gbAny')}</span></p>
      <ul>${t('pl.' + p.id + 'L').split('|').map((x) => `<li>${icon('check')}<span>${x}</span></li>`).join('')}${p.later ? t('pl.' + p.id + 'N').split('|').map((x) => `<li class="is-later">${icon('clock')}<span>${x}</span></li>`).join('') : ''}</ul>
      <button class="btn ${p.best ? 'btn--primary' : 'btn--quiet'}" type="button" data-choose="${p.id}"></button></section>`).join('')}</div>
    <p class="pl-foot">${t('pl.foot')}</p></div>`;
  const best = $('.pl-card.is-best'); oweLight(best, '1.35 -.24');
  const show = (rollIt) => {
    PLANS.forEach((p) => {
      const c = $(`[data-plan="${p.id}"]`), b = $('[data-price]', c), v = p.price ? p.price[planYear ? 1 : 0] : null, w = want?.id === p.id && want.year === planYear;
      if (v == null) b.textContent = t('pl.ask');
      else { const from = +(b.dataset.count ?? v); b.dataset.count = v; b.innerHTML = bigMoney(v, 'CZK'); b.dataset.fmt = 'money'; b.dataset.cur = 'CZK'; if (rollIt && from !== v) roll([{ el: b, from }], 420); }
      $('[data-per]', c).textContent = v == null ? t('pl.perAsk') : v === 0 ? t('pl.perFree') : planYear ? t('pl.perYear', { n: kc(v * 12) }) : t('pl.perMonth');
      const btn = $('[data-choose]', c); btn.disabled = p.id === have; btn.textContent = p.id === have ? t('pl.have') : w ? t('pl.chosen') : p.price ? t('pl.pick') : t('pl.talk');
      c.classList.toggle('is-chosen', w && p.id !== have);
    });
  };
  show();
  $$('[data-year]').forEach((b) => b.addEventListener('click', () => { planYear = !!b.dataset.year; $$('[data-year]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); show(true); }));
  $$('[data-choose]').forEach((b) => b.addEventListener('click', () => {
    const p = PLANS.find((x) => x.id === b.dataset.choose), dlg = document.createElement('dialog'), v = p.price?.[planYear ? 1 : 0], on = want?.id === p.id && want.year === planYear;
    dlg.className = 'dlg'; dlg.setAttribute('aria-labelledby', 'pl-t');
    // no payment gate is connected, so the window says so and takes no card
    dlg.innerHTML = `<form method="dialog" class="dlg-card"><div class="dlg-head"><h2 id="pl-t">${t('pl.' + p.id)}</h2><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>
      <dl class="pl-sum"><div><dt>${t('st.title')}</dt><dd>${p.gb ? bytes(p.gb * 1e9, lang) : t('pl.ask')}</dd></div><div><dt>${t('pl.billing')}</dt><dd>${t(planYear ? 'pl.year' : 'pl.month')}</dd></div><div><dt>${t('pl.price')}</dt><dd>${v == null ? t('pl.ask') : planYear ? t('pl.sumYear', { n: kc(v * 12) }) : t('pl.sumMonth', { n: kc(v) })}</dd></div></dl>
      <p class="dlg-note">${t('pl.noPay')}</p>
      <div class="dlg-actions"><button class="btn btn--quiet" value="no">${t(on ? 'pl.drop' : 'c.cancel')}</button><button class="btn btn--primary" value="yes">${t(on ? 'c.ok' : 'pl.save')}</button></div></form>`;
    openDialog(dlg, (r) => { if (r === 'yes' && !on) { store.update((x) => { x.settings.wantPlan = { id: p.id, year: planYear }; }); toast(t('pl.saved')); drawPlans(); } if (r === 'no' && on) { store.update((x) => { delete x.settings.wantPlan; }); drawPlans(); } });
  }));
}
function navCounts() {
  drawStore();
  bellDot();
  const od = (store.data()?.invoices || []).filter((i) => statusOf(i) === 'overdue').length;
  const odEl = $('[data-overdue-count]');
  odEl.hidden = !od; odEl.textContent = od || '';
}
// date, time and zone come from the settings of whoever is signed in
function usePrefs() { const x = store.session() ? data().settings : {}; setDatePrefs({ df: x.df || DATE_FORMATS[0], tf: x.tf || '24', tz: x.tz || '', lang }); }
function applyTheme(id) {
  if (id && id !== 'ember') document.documentElement.dataset.theme = id;
  else delete document.documentElement.dataset.theme;
}
let offRates = null;
let setTab = 'theme';
function drawSettings() {
  const d = data();
  const cur = showCur(d);
  const th = d.settings.theme || 'ember';
  view().innerHTML = `<div class="view">
    <div class="view-head"><div><h1>${t('app.settings')}</h1><p>${t('set.lead')}</p></div></div>
    <div class="toggle set-tabs" role="tablist" aria-label="${t('app.settings')}">${[['theme', 'set.theme'], ['prefs', 'set.prefs'], ['time', 'set.time'], ['data', 'pf.dataTitle']].map(([k, l]) => `<button type="button" role="tab" data-set-tab="${k}" aria-pressed="${setTab === k}" aria-selected="${setTab === k}">${t(l)}</button>`).join('')}</div>
    <div class="set-grid">
      <section class="card" data-set-pane="theme" ${setTab === 'theme' ? '' : 'hidden'}><h2>${t('set.theme')}</h2><p class="sub">${t('set.themeSub')}</p>
        <div class="themes" role="radiogroup" aria-label="${t('set.theme')}">${THEMES.map(([id, c]) => `<button class="theme" type="button" role="radio" aria-checked="${id === th}" data-theme-pick="${id}" style="--sw:${c}"><span class="theme-sw" aria-hidden="true"><i style="height:40%"></i><i style="height:75%"></i><i style="height:55%"></i><i style="height:100%"></i></span>${t('set.th.' + id)}</button>`).join('')}</div></section>
      <section class="card" data-set-pane="prefs" ${setTab === 'prefs' ? '' : 'hidden'}><div class="field set-h"><h2>${t('set.prefs')}</h2><span class="help" data-rate-info>${t('set.rateNone')}</span></div>
        <div class="set-row"><span>${t('lang.label')}</span><div class="lang" role="group" aria-label="${t('lang.label')}"><button type="button" data-lang-btn="en" aria-pressed="${lang === 'en'}">EN</button><button type="button" data-lang-btn="cs" aria-pressed="${lang === 'cs'}">CZ</button></div></div>
        <label class="field"><span>${t('set.currency')}</span><select data-show-cur>${DISPLAY_CURRENCIES.map((c) => `<option ${c === cur ? 'selected' : ''}>${c}</option>`).join('')}</select><span class="help">${t('set.currencyHelp')}</span></label>
        <div data-rates></div></section>
      <section class="card" data-set-pane="time" ${setTab === 'time' ? '' : 'hidden'}><h2>${t('set.time')}</h2>
        <p class="now-is" aria-live="off"><b data-now-time></b><span data-now-date></span></p>
        <label class="field"><span>${t('set.zone')}</span><select data-date-pref="tz"><option value="">${t('set.zoneAuto')} (${esc(deviceZone().replace(/_/g, ' '))})</option>${timeZones().map((z) => `<option value="${z.id}" ${d.settings.tz === z.id ? 'selected' : ''}>${esc(z.label)}</option>`).join('')}</select></label>
        <div class="grid2"><label class="field"><span>${t('set.dateFormat')}</span><select data-date-pref="df">${DATE_FORMATS.map((f) => `<option value="${f}" ${(d.settings.df || DATE_FORMATS[0]) === f ? 'selected' : ''}>${showDate(today(), f)}  (${lang === 'cs' ? f.replace(/Y/g, 'R') : f})</option>`).join('')}</select><span class="help">${t('set.dateHelp')}</span></label>
        <label class="field"><span>${t('set.timeFormat')}</span><select data-date-pref="tf"><option value="24" ${d.settings.tf === '12' ? '' : 'selected'}>${t('set.h24')}</option><option value="12" ${d.settings.tf === '12' ? 'selected' : ''}>${t('set.h12')}</option></select></label></div></section>
      <section class="card" data-set-pane="data" ${setTab === 'data' ? '' : 'hidden'}><h2>${t('pf.dataTitle')}</h2><p>${t('pf.dataBody')}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn--light btn--sm" type="button" data-export>${icon('download')}<span>${t('pf.export')}</span></button>
        <label class="btn btn--quiet btn--sm" style="cursor:pointer"><span>${t('pf.import')}</span><input type="file" accept="application/json,.json" data-import class="sr"></label></div>
        <div class="demo-zone"><p>${t('set.demoBody')}</p><div><button class="btn btn--primary btn--sm" type="button" data-demo>${icon('shuffle')}<span>${t('set.demo')}</span></button>
        <button class="btn btn--quiet btn--sm" type="button" data-demo-off ${d.invoices.some((i) => i.demo) || d.clients.some((c) => c.demo) ? '' : 'hidden'}>${t('set.demoOff')}</button></div></div>
        <div class="danger-zone"><button class="btn btn--danger btn--sm" type="button" data-delacct style="justify-self:start">${icon('trash')}<span>${t('pf.deleteAccount')}</span></button></div></section>
    </div></div>`;
  const drawRates = () => {
    const box = $('[data-rates]');
    if (!box) return;
    const info = ratesInfo();
    const c = $('[data-show-cur]').value;
    const others = DISPLAY_CURRENCIES.filter((x) => x !== c).slice(0, 4);
    const loc = lang === 'cs' ? 'cs-CZ' : 'en-GB';
    const fmt = new Intl.NumberFormat(loc, { maximumFractionDigits: 4, minimumFractionDigits: 2 });
    const refresh = `<button class="btn btn--quiet btn--sm" type="button" data-rates-refresh>${t('set.refresh')}</button>`;
    const infoEl = document.querySelector('[data-rate-info]');
    if (!info) { if (infoEl) infoEl.textContent = t('set.rateNone'); box.innerHTML = `<p class="rate-meta">${refresh}</p>`; return; }
    // source and date sit in the info icon next to the heading
    const day = showDate(info.date) || info.date || '';
    if (infoEl) infoEl.textContent = t('set.rateSrc', { src: /ECB/.test(info.source) ? 'ECB' : info.source, date: day });
    box.innerHTML = `<div class="rate-list">${others.map((o) => { const v = convert(1, o, c); return v == null ? '' : `<div><span>1 ${o}</span><span>${fmt.format(v)} ${c}</span></div>`; }).join('')}</div>
      <p class="rate-meta">${refresh}</p>`;
  };
  const drawNow = () => {
    const el = $('[data-now-time]');
    if (!el) return;
    el.textContent = showTime(); $('[data-now-date]').textContent = showDate(today());
    setTimeout(() => { if (el.isConnected) drawNow(); }, 60050 - (Date.now() % 60000));
  };
  drawNow();
  $$('[data-date-pref]').forEach((el) => el.addEventListener('change', () => {
    store.update((dd) => { dd.settings[el.dataset.datePref] = el.value; });
    usePrefs(); $('[data-now-time]').textContent = showTime(); $('[data-now-date]').textContent = showDate(today()); toast(t('set.saved'));
  }));
  drawRates();
  offRates?.();
  offRates = onRates(() => { if (current === 'settings') drawRates(); });
  refreshRates();
  view().addEventListener('click', async (e) => {
    const tabBtn = e.target.closest('[data-set-tab]');
    if (tabBtn) {
      // switch section like the 6 / 12 months switch: the pill slides, the panel fades in
      setTab = tabBtn.dataset.setTab;
      $$('[data-set-tab]').forEach((b) => { const on = b === tabBtn; b.setAttribute('aria-pressed', String(on)); b.setAttribute('aria-selected', String(on)); });
      $$('[data-set-pane]').forEach((p) => { p.hidden = p.dataset.setPane !== setTab; });
      return;
    }
    const pick = e.target.closest('[data-theme-pick]');
    if (pick) {
      store.update((dd) => { dd.settings.theme = pick.dataset.themePick; });
      applyTheme(pick.dataset.themePick);
      $$('[data-theme-pick]').forEach((b) => b.setAttribute('aria-checked', String(b === pick)));
      return;
    }
    const rb = e.target.closest('[data-rates-refresh]');
    if (rb) { rb.disabled = true; await refreshRates(true); drawRates(); toast(ratesInfo() ? t('set.rateOk') : t('set.rateNone')); }
  });
  $('[data-show-cur]').addEventListener('change', (e) => { store.update((dd) => { dd.settings.displayCurrency = e.target.value; }); drawRates(); toast(t('set.saved')); });
  bindLang(view());
  $('[data-export]').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(store.exportData(), null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `invoiceit-${today()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
  const clearDemo = (dd) => { dd.invoices = dd.invoices.filter((i) => !i.demo); dd.clients = dd.clients.filter((c) => !c.demo); };
  $('[data-demo]').addEventListener('click', () => {
    store.update((dd) => { const r = randomData(dd, today()); clearDemo(dd); dd.clients.push(...r.clients); dd.invoices.push(...r.invoices); });
    $('[data-demo-off]').hidden = false; navCounts(); toast(t('set.demoDone'));
  });
  $('[data-demo-off]').addEventListener('click', () => { store.update(clearDemo); $('[data-demo-off]').hidden = true; navCounts(); toast(t('set.demoGone')); });
  $('[data-import]').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try { store.importData(JSON.parse(await file.text())); toast(t('pf.imported')); render(); } catch { toast(t('pf.importBad')); }
  });
  $('[data-delacct]').addEventListener('click', async () => {
    if (!(await confirmDialog(t('pf.deleteQ'), { ok: t('pf.deleteAccount'), no: t('c.keep'), danger: true }))) return;
    store.deleteAccount();
    go('signup', { replace: true });
  });
}
function fileField(name, label, value) {
  return `<div class="field"><span>${label}</span><div class="file-row" data-file="${name}"><span class="file-pic file-pic--${name}">${value ? `<img src="${esc(value)}" alt="">` : icon(name === 'logo' ? 'image' : 'editor')}</span>
    <label class="btn btn--quiet btn--sm file-btn">${icon('upload')}<span>${t(value ? 'ed.change' : 'ed.upload')}</span><input type="file" accept="image/png,image/jpeg,image/svg+xml,image/webp" data-file-input="${name}"></label>
    ${value ? `<button class="btn btn--quiet btn--sm file-btn" type="button" data-file-remove="${name}">${t('ed.remove')}</button>` : ''}</div><span class="help">${t(name === 'logo' ? 'ed.logoHelp' : 'ed.fileHelp')}</span></div>`;
}
function bindFiles(root, target, onChange) {
  root.addEventListener('change', (e) => {
    const inp = e.target.closest('[data-file-input]');
    if (!inp) return;
    const file = inp.files[0];
    if (!file) return;
    if (file.size > 1024 * 1024) { toast(t('ed.fileBig')); inp.value = ''; return; }
    const r = new FileReader();
    r.onload = () => { target[inp.dataset.fileInput] = r.result; redrawFile(root, inp.dataset.fileInput, r.result); onChange(); };
    r.readAsDataURL(file);
  });
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-file-remove]');
    if (!b) return;
    target[b.dataset.fileRemove] = '';
    redrawFile(root, b.dataset.fileRemove, '');
    onChange();
  });
}
function redrawFile(root, name, value) {
  const row = $(`[data-file="${name}"]`, root);
  const wrap = document.createElement('div');
  wrap.innerHTML = fileField(name, '', value);
  row.replaceWith($(`[data-file="${name}"]`, wrap));
}

// ---------- editor ----------
let ed = null;
function edTeardown() {
  if (!ed) return;
  clearTimeout(ed.timer);
  if (ed.dirty) flushSave();
  removeEventListener('resize', ed.onResize);
  ed.pop?.remove();
  ed = null;
}
function flushSave() {
  if (!ed || !ed.dirty) return;
  saveInvoice(ed.inv);
  ed.dirty = false;
  ed.saved = true;
}
function drawEditor(id) {
  const d = data();
  const q = query();
  let inv;
  let persisted = false;
  if (id) {
    inv = d.invoices.find((x) => x.id === id);
    if (!inv) return drawNotFound();
    inv = JSON.parse(JSON.stringify(inv));
    inv = { ...blankInvoice(), ...inv, supplier: { ...blankInvoice().supplier, ...inv.supplier }, client: { ...blankInvoice().client, ...inv.client }, dates: { ...blankInvoice().dates, ...inv.dates }, payment: { ...blankInvoice().payment, ...inv.payment } };
    persisted = true;
  } else {
    const preset = d.presets.find((x) => x.id === q.get('p'));
    const tpl = TEMPLATES.some((x) => x.id === q.get('t')) ? q.get('t') : preset?.template || 'studio';
    inv = newInvoiceFrom({ template: tpl, backdrop: preset?.backdrop || d.settings.backdrop || 'coal', ...(preset ? { accent: preset.accent, lang: preset.lang || d.profile.lang, currency: preset.currency || d.profile.currency } : { accent: sampleInvoice(tpl).accent }) });
  }
  ed = { inv, persisted, dirty: false, zoom: 'fit', timer: 0 };
  view().innerHTML = edMarkup(inv);
  edBind();
  edPreview();
  edApplyBackdrop();
  edSyncItems();
  edCheck();
  ed.onResize = () => edFit();
  addEventListener('resize', ed.onResize);
  requestAnimationFrame(edFit);
}
const SEC_ICONS = { 'ed.secDoc': 'invoices', 'ed.secSupplier': 'user', 'ed.secClient': 'clients', 'ed.secDates': 'clock', 'ed.secPayment': 'bank', 'ed.secItems': 'list', 'ed.secNotes': 'editor', 'ed.secCheck': 'shield' };
const sec = (key, body, open = false) => `<section class="sec ${open ? '' : 'is-closed'}" data-sec="${key}"><h2 style="margin:0"><button class="sec-btn" type="button" aria-expanded="${open}" data-sec-btn><span class="sec-ic" data-sec-ic>${icon(SEC_ICONS[key] || 'editor')}</span><span class="sec-t">${t(key)}<small data-sec-sum></small></span>${icon('chev')}</button></h2><div class="sec-body"><div><div class="sec-in">${body}</div></div></div></section>`;
const REQ = new Set(['supplier.name', 'supplier.ico', 'supplier.dic', 'supplier.street', 'supplier.city', 'supplier.registry', 'client.name', 'client.dic', 'dates.issued', 'payment.account']);
function edField(path, label, { type = 'text', help = '', extra = '' } = {}) {
  const v = path.split('.').reduce((o, k) => o?.[k], ed.inv) ?? '';
  return `<label class="field"><span><span>${t(label)}${REQ.has(path) ? star : ''}</span></span><input data-k="${path}" ${REQ.has(path) ? 'aria-required="true"' : ''} type="${type}" value="${esc(v)}" ${extra}>${help ? `<span class="help">${help}</span>` : ''}</label>`;
}
function edMarkup(inv) {
  const p = (k, l, o) => edField(k, l, o);
  const vatOpts = ['non', 'payer', 'identified'].map((v) => `<option value="${v}" ${inv.supplier.vat === v ? 'selected' : ''}>${t('ed.vat' + v[0].toUpperCase() + v.slice(1))}</option>`).join('');
  return `<div class="ed" data-tab="form">
    <div class="ed-tabs"><div class="segc" role="tablist" data-mode="signin"><span class="seg-ind" aria-hidden="true"></span><button type="button" role="tab" aria-selected="true" data-tab-btn="form">${t('ed.showForm')}</button><button type="button" role="tab" aria-selected="false" data-tab-btn="preview">${t('ed.showPreview')}</button></div></div>
    <div class="ed-form" data-lenis-prevent aria-label="${t('ed.form')}">
      <div class="ed-top"><a class="back" href="invoices" data-route>${icon('back')}<span>${t('ed.back')}</span></a>
        <div class="ed-top-row"><h1 data-ed-title>${esc(inv.number) || t('ed.untitled')}</h1><span class="sr" data-ed-status aria-live="polite">${persisted() ? t('ed.saved') : ''}</span><div class="field ed-info"><span></span><span class="help">${t('ed.autosave')}</span></div></div></div>
      <div class="secs">
      ${sec('ed.secDoc', `
        <div class="grid2"><label class="field"><span>${t('ed.type')}</span><select data-k="type"><option value="invoice" ${inv.type === 'invoice' ? 'selected' : ''}>${t('ed.typeInvoice')}</option><option value="proforma" ${inv.type === 'proforma' ? 'selected' : ''}>${t('ed.typeProforma')}</option></select></label>
        <label class="field" data-num-field ${inv.autoNumber !== false ? 'hidden' : ''}><span><span>${t('ed.number')}${star}</span></span><input data-k="number" value="${inv.autoNumber !== false ? '' : esc(inv.number)}" maxlength="10" inputmode="numeric" pattern="[0-9]*" autocomplete="off"></label></div>
        <label class="check"><input type="checkbox" data-auto-num ${inv.autoNumber !== false ? 'checked' : ''}><span>${t('ed.autoNum')}</span></label>
        <div class="grid3"><label class="field"><span>${t('ed.docLang')}</span><select data-k="lang"><option value="en" ${inv.lang === 'en' ? 'selected' : ''}>English</option><option value="cs" ${inv.lang === 'cs' ? 'selected' : ''}>Čeština</option></select></label>
        <label class="field"><span>${t('ed.currency')}</span><select data-k="currency">${CURRENCIES.map((c) => `<option ${inv.currency === c ? 'selected' : ''}>${c}</option>`).join('')}</select></label>
        <label class="field"><span>${t('ed.accent')}</span><input type="color" data-k="accent" value="${esc(inv.accent)}"></label></div>`, true)}
      ${sec('ed.secSupplier', `
        <div class="quick"><button type="button" data-fill-profile>${t('ed.fillProfile')}</button></div>
        ${p('supplier.name', 'ed.name', { extra: 'autocomplete="organization"' })}
        <div class="grid2">${p('supplier.ico', 'ed.ico', { extra: 'inputmode="numeric" autocomplete="off"' })}${p('supplier.dic', 'ed.dic')}</div>
        ${p('supplier.street', 'ed.street')}
        <div class="grid-zip">${p('supplier.zip', 'ed.zip')}${p('supplier.city', 'ed.city')}</div><div class="grid2">${p('supplier.region', 'ed.region')}${p('supplier.country', 'ed.country')}</div>
        <div class="grid2">${p('supplier.email', 'ed.email', { type: 'email' })}${p('supplier.phone', 'ed.phone', { type: 'tel' })}</div>
        ${p('supplier.registry', 'ed.registry', { help: t('ed.registryHelp') })}
        <label class="field"><span>${t('ed.vat')}</span><select data-k="supplier.vat">${vatOpts}</select></label>
        <label class="check"><input type="checkbox" data-k="reverse" ${inv.reverse ? 'checked' : ''}><span>${t('ed.reverse')}</span></label>`)}
      ${sec('ed.secClient', `
        <div class="quick"><button type="button" data-pick-client aria-haspopup="dialog">${t('ed.pickClient')}</button><button type="button" data-save-client>${t('ed.saveClient')}</button></div>
        ${p('client.name', 'ed.name')}
        <div class="grid2">${p('client.ico', 'ed.ico', { extra: 'inputmode="numeric" autocomplete="off"' })}${p('client.dic', 'ed.dic')}</div>
        ${p('client.street', 'ed.street')}
        <div class="grid-zip">${p('client.zip', 'ed.zip')}${p('client.city', 'ed.city')}</div><div class="grid2">${p('client.region', 'ed.region')}${p('client.country', 'ed.country')}</div>
        ${p('client.email', 'ed.email', { type: 'email' })}`)}
      ${sec('ed.secDates', `
        <div class="grid2">${p('dates.issued', 'ed.issuedOn', { type: 'date' })}<div data-taxable>${p('dates.taxable', 'ed.taxable', { type: 'date' })}</div></div>
        ${p('dates.due', 'ed.dueOn', { type: 'date' })}
        <div class="quick" aria-label="${t('ed.dueIn')}"><button type="button" data-today>${t('ed.issuedOn')}: ${showDate(today())}</button>${[7, 14, 30].map((n) => `<button type="button" data-due="${n}">${t('ed.dueIn')} ${t('ed.days', { n })}</button>`).join('')}</div>`)}
      ${sec('ed.secPayment', `
        <label class="field"><span>${t('ed.method')}</span><select data-k="payment.method">${['transfer', 'cash', 'card'].map((m) => `<option value="${m}" ${inv.payment.method === m ? 'selected' : ''}>${t('ed.' + m)}</option>`).join('')}</select></label>
        <div data-bank class="sec-in" style="padding:0">
          ${p('payment.account', 'ed.account', { help: t('ed.accountHelp') })}
          <div class="grid2">${p('payment.iban', 'ed.iban')}${p('payment.swift', 'ed.swift')}</div>
          <label class="check"><input type="checkbox" data-k="payment.qr" ${inv.payment.qr ? 'checked' : ''}><span>${t('ed.qr')}</span></label>
        </div>
        <div class="grid2">${p('payment.vs', 'ed.vs', { extra: 'inputmode="numeric"' })}${p('payment.ks', 'ed.ks', { extra: 'inputmode="numeric"' })}</div>`)}
      ${sec('ed.secItems', `<div class="items" data-items></div><div class="quick"><button type="button" data-add-item>${icon('plus')} ${t('ed.addItem')}</button></div><dl class="sum" data-sum></dl>`)}
      ${sec('ed.secNotes', `<label class="field"><span>${t('ed.note')}</span><textarea data-k="note">${esc(inv.note)}</textarea></label>${fileField('logo', t('ed.logo'), inv.logo)}${fileField('signature', t('ed.signature'), inv.signature)}`)}
      ${sec('ed.secCheck', `<div data-check></div>`)}
      </div>
      <div class="quick" style="margin-top:18px"><button type="button" data-save-tpl>${icon('bookmark')} ${t('ed.saveTpl')}</button></div>
    </div>
    <div class="stage" data-stage aria-label="${t('ed.preview')}">
      <div class="stage-bar">
        <h2>${t('ed.preview')}</h2>
        <label class="sr" for="ed-tpl">${t('ed.design')}</label>
        <div class="sb-group"><select id="ed-tpl" data-chip data-k="template" aria-label="${t('ed.design')}">${TEMPLATES.map((tp) => `<option value="${tp.id}" ${inv.template === tp.id ? 'selected' : ''}>${tp.name}</option>`).join('')}</select></div>
        <div class="sb-group"><button class="sb-btn" type="button" data-bd-btn aria-haspopup="dialog" aria-expanded="false"><span class="sb-swatch" data-bd-sw></span><span class="sb-label">${t('ed.backdrop')}</span></button></div>
        <div class="sb-group" role="group" aria-label="${t('ed.zoom')}"><button class="sb-btn icon-only" type="button" data-zoom="-" aria-label="−">${icon('minus')}</button><button class="sb-btn sb-zoom" type="button" data-zoom="fit" data-tip="${t('ed.fit')}"></button><button class="sb-btn icon-only" type="button" data-zoom="+" aria-label="+">${icon('plus')}</button></div>
        <span class="grow"></span>
        <div class="sb-group" data-status-group></div>
        <button class="btn btn--primary btn--sm" type="button" data-export>${icon('download')}<span>${t('ed.export')}</span><span class="ck-badge" data-ck-badge></span></button>
      </div>
      <div class="canvas" data-canvas data-lenis-prevent><div class="canvas-inner" data-sheet></div></div>
    </div>
  </div>`;
  function persisted() { return ed?.persisted; }
}
function edSet(path, value) {
  const keys = path.split('.');
  let o = ed.inv;
  for (let i = 0; i < keys.length - 1; i++) o = o[keys[i]];
  o[keys.at(-1)] = value;
}
function edChanged({ redrawItems = false } = {}) {
  delete ed.inv.demo; // once edited, it is the person's own
  ed.dirty = true;
  const st = $('[data-ed-status]');
  if (st) { st.textContent = t('ed.saving'); st.classList.add('is-saving'); }
  if (redrawItems) edSyncItems(); else edSum();
  edPreview();
  edCheck();
  $('[data-ed-title]').textContent = ed.inv.number || t('ed.untitled');
  clearTimeout(ed.timer);
  ed.timer = setTimeout(() => {
    flushSave();
    if (!ed.persisted) { ed.persisted = true; history.replaceState(null, '', base() + 'editor/' + ed.inv.id); current = 'editor/' + ed.inv.id; }
    if (st) { st.textContent = t('ed.saved'); st.classList.remove('is-saving'); }
    edStatus();
  }, 450);
}
let previewRaf = 0;
function edPreview() {
  cancelAnimationFrame(previewRaf);
  previewRaf = requestAnimationFrame(() => {
    const host = $('[data-sheet]');
    if (!host || !ed) return;
    host.innerHTML = renderInvoice(ed.inv);
  });
}
function edBind() {
  const root = $('.ed');
  const d = data();
  root.addEventListener('input', (e) => {
    const el = e.target.closest('[data-k]');
    if (!el || !ed) return;
    const k = el.dataset.k;
    const v = el.type === 'checkbox' ? el.checked : el.value;
    if (k.startsWith('items.')) return;
    edSet(k, v);
    if (k === 'supplier.vat' || k === 'reverse') { edToggleVat(); edChanged({ redrawItems: true }); return; }
    if (k === 'payment.method') edToggleBank();
    if (k === 'template' && !ed.accentTouched) { ed.inv.accent = sampleInvoice(v).accent; $('[data-k="accent"]').value = ed.inv.accent; }
    if (k === 'accent') ed.accentTouched = true;
    edChanged();
  });
  root.addEventListener('change', (e) => { if (e.target.matches('select[data-k], input[type="checkbox"][data-k], input[type="color"]')) e.target.dispatchEvent(new Event('input', { bubbles: true })); });
  // sections open and close with a height transition
  root.addEventListener('click', (e) => {
    const sb = e.target.closest('[data-sec-btn]');
    if (sb) { const s = sb.closest('.sec'); const open = s.classList.toggle('is-closed') === false; sb.setAttribute('aria-expanded', String(open)); return; }
    if (e.target.closest('[data-today]')) { edSetDate('dates.issued', today()); if (ed.inv.supplier.vat === 'payer') edSetDate('dates.taxable', today()); edChanged(); return; }
    const due = e.target.closest('[data-due]');
    if (due) { if (!ed.inv.dates.issued) edSetDate('dates.issued', today()); edSetDate('dates.due', addDays(ed.inv.dates.issued, +due.dataset.due)); edChanged(); return; }
    if (e.target.closest('[data-fill-profile]')) { edFillProfile(); return; }
    if (e.target.closest('[data-pick-client]')) { edPickClient(); return; }
    if (e.target.closest('[data-save-client]')) { edSaveClient(); return; }
    if (e.target.closest('[data-add-item]')) { ed.inv.items.push({ desc: '', qty: '', unit: '', price: '', vat: 21 }); edChanged({ redrawItems: true }); setTimeout(() => $$('[data-item] [data-f="desc"]').at(-1)?.focus(), 30); return; }
    const rm = e.target.closest('[data-rm-item]');
    if (rm) {
      const i = +rm.closest('[data-item]').dataset.item;
      const row = rm.closest('[data-item]');
      row.classList.add('out');
      setTimeout(() => { ed.inv.items.splice(i, 1); if (!ed.inv.items.length) ed.inv.items.push({ desc: '', qty: '', unit: '', price: '', vat: 21 }); edChanged({ redrawItems: true }); }, reduceMotion() ? 0 : 260);
      return;
    }
    const z = e.target.closest('[data-zoom]');
    if (z) { const steps = [0.4, 0.5, 0.6, 0.75, 0.9, 1, 1.25, 1.5]; const cur = ed.z || 0.6; ed.zoom = z.dataset.zoom === 'fit' ? 'fit' : steps[Math.max(0, Math.min(steps.length - 1, steps.findIndex((s) => s >= cur - 0.001) + (z.dataset.zoom === '+' ? 1 : -1)))]; edFit(); return; }
    if (e.target.closest('[data-bd-btn]')) { edBackdropPop(e.target.closest('[data-bd-btn]')); return; }
    if (e.target.closest('[data-export]')) { edExport(); return; }
    if (e.target.closest('[data-save-tpl]')) { promptDialog(t('ed.tplName'), TEMPLATES.find((x) => x.id === ed.inv.template)?.name).then((n) => n && savePreset({ template: ed.inv.template, accent: ed.inv.accent, backdrop: ed.inv.backdrop, lang: ed.inv.lang, currency: ed.inv.currency }, n)); return; }
    const tab = e.target.closest('[data-tab-btn]');
    if (tab) { const v = tab.dataset.tabBtn; $('.ed').dataset.tab = v; $('.ed-tabs .segc').dataset.mode = v === 'form' ? 'signin' : 'signup'; $$('[data-tab-btn]').forEach((b) => b.setAttribute('aria-selected', String(b === tab))); if (v === 'preview') requestAnimationFrame(edFit); return; }
    const sbtn = e.target.closest('[data-status-btn]');
    if (sbtn) { ed.inv.status = sbtn.dataset.statusBtn; if (ed.inv.status === 'paid') ed.inv.paidAt = today(); edChanged(); edStatus(); }
  });
  // items have their own inputs
  root.addEventListener('input', (e) => {
    const f = e.target.closest('[data-item] [data-f]');
    if (!f) return;
    const i = +f.closest('[data-item]').dataset.item;
    ed.inv.items[i][f.dataset.f] = f.dataset.f === 'vat' ? +f.value : f.value;
    edChanged();
    const line = f.closest('[data-item]').querySelector('[data-line]');
    if (line) line.textContent = money(num(ed.inv.items[i].qty) * num(ed.inv.items[i].price), ed.inv.currency, lang);
  });
  const files = { logo: ed.inv.logo, signature: ed.inv.signature };
  bindFiles($('.ed-form'), files, () => { ed.inv.logo = files.logo; ed.inv.signature = files.signature; edChanged(); });
  edToggleVat();
  edToggleBank();
  edStatus();
  // invoice number: generated from the profile format, or typed by hand (digits, at most 10)
  const numEl = $('[data-k="number"]');
  const autoNum = () => nextNumber(d.profile.numbering, data().invoices.filter((x) => x.id !== ed.inv.id).map((x) => x.number));
  const applyAuto = (on, typed) => {
    ed.inv.autoNumber = on;
    $('[data-num-field]').hidden = on;
    if (on) { const n = autoNum(); edSet('number', n); numEl.value = ''; }
    else { numEl.value = typed ?? ''; edSet('number', numEl.value); numEl.focus(); }
    if (on || !ed.inv.payment.vs) { edSet('payment.vs', (ed.inv.number || '').replace(/\D/g, '').slice(0, 10)); const vs = $('[data-k="payment.vs"]'); if (vs) vs.value = ed.inv.payment.vs; }
    edChanged();
  };
  if (ed.inv.autoNumber !== false && !ed.inv.number) applyAuto(true);
  $('[data-auto-num]').addEventListener('change', (e) => applyAuto(e.target.checked, e.target.checked ? undefined : ''));
  numEl.addEventListener('input', () => { const v = numEl.value.replace(/\D/g, '').slice(0, 10); if (v !== numEl.value) { numEl.value = v; edSet('number', v); } });
}
function edSetDate(k, v) { edSet(k, v); const el = $(`[data-k="${k}"]`); if (el) el.value = v; }
// the star at DIČ shows only for those who have to state it
const needDic = (el, vat) => el.closest('.field').classList.toggle('no-req', vat !== 'payer' && vat !== 'identified');
function edToggleVat() {
  const payer = ed.inv.supplier.vat === 'payer';
  $('[data-taxable]').hidden = !payer;
  needDic($('[data-k="supplier.dic"]'), ed.inv.supplier.vat);
  const cd = $('[data-k="client.dic"]'); cd.closest('.field').classList.toggle('no-req', !ed.inv.reverse);
}
function edToggleBank() { $('[data-bank]').hidden = ed.inv.payment.method !== 'transfer'; }
function edSyncItems() {
  const box = $('[data-items]');
  if (!box) return;
  const payer = ed.inv.supplier.vat === 'payer' && !ed.inv.reverse;
  box.innerHTML = ed.inv.items.map((it, i) => `<div class="item ${payer ? '' : 'no-vat'}" data-item="${i}">
    <label class="field"><span><span>${t('ed.desc')}${star}</span></span><input data-f="desc" value="${esc(it.desc)}"></label>
    <button class="icon-btn" type="button" data-rm-item aria-label="${t('ed.removeItem')}">${icon('trash')}</button>
    <label class="field"><span><span>${t('ed.qty')}${star}</span></span><input data-f="qty" inputmode="decimal" value="${esc(it.qty)}"></label>
    <label class="field"><span>${t('ed.unit')}</span><input data-f="unit" value="${esc(it.unit)}" maxlength="8"></label>
    <label class="field" ${payer ? '' : 'style="grid-column:1/-1"'}><span><span>${t('ed.price')}${star}</span></span><input data-f="price" inputmode="decimal" value="${esc(it.price)}"></label>
    ${payer ? `<label class="field"><span>${t('ed.vatRate')}</span><select data-f="vat">${VAT_RATES.map((r) => `<option value="${r}" ${num(it.vat) === r ? 'selected' : ''}>${r} %</option>`).join('')}</select></label>` : ''}
    <p class="line"><span>${t('ed.lineTotal')}</span><b data-line>${money(num(it.qty) * num(it.price), ed.inv.currency, lang)}</b></p></div>`).join('');
  edSum();
}
function edSum() {
  const s = totals(ed.inv), m = (n) => money(n, ed.inv.currency, lang);
  $('[data-sum]').innerHTML = `<div><dt>${t('ed.subtotal')}</dt><dd>${m(s.base)}</dd></div>${s.summary.map((r) => `<div><dt>${t('ed.vatTotal')} ${r.rate} %</dt><dd>${m(r.tax)}</dd></div>`).join('')}<div class="grand"><dt>${t('ed.total')}</dt><dd>${m(s.total)}</dd></div>`;
}
function edSummaries(r) {
  const i = ed.inv, s = i.supplier, c = i.client, p = i.payment, T = totals(i);
  const has = (v) => String(v ?? '').trim() !== '';
  const items = i.items.filter((x) => has(x.desc) && num(x.qty) * num(x.price) !== 0);
  const rows = {
    'ed.secDoc': [[t(i.type === 'proforma' ? 'ed.typeProforma' : 'ed.typeInvoice'), i.number || '', i.lang.toUpperCase(), i.currency].filter(Boolean).join(' · '), has(i.number)],
    'ed.secSupplier': [[s.name, s.ico && 'IČO ' + s.ico].filter(has).join(' · '), has(s.name) && has(s.street) && has(s.city) && has(s.registry)],
    'ed.secClient': [[c.name, c.city].filter(has).join(' · '), has(c.name)],
    'ed.secDates': [[showDate(i.dates.issued), i.dates.due && '→ ' + showDate(i.dates.due)].filter(has).join(' '), has(i.dates.issued) && has(i.dates.due)],
    'ed.secPayment': [p.method === 'transfer' ? [t('ed.transfer'), p.account || p.iban].filter(has).join(' · ') : t('ed.' + p.method), p.method !== 'transfer' || has(p.account) || has(p.iban)],
    'ed.secItems': [items.length ? t('ed.itemsN', { n: items.length, t: money(T.total, i.currency, lang) }) : '', items.length > 0],
    'ed.secNotes': [i.note ? i.note.slice(0, 60) : '', has(i.note) || has(i.logo)],
    'ed.secCheck': [r.missing ? (r.missing === 1 ? t('ed.checkMissing1') : t('ed.checkMissing', { n: r.missing })) : t('ed.checkOk'), r.missing === 0],
  };
  for (const [k, [text, ok]] of Object.entries(rows)) {
    const sec = $(`[data-sec="${k}"]`);
    if (!sec) continue;
    $('[data-sec-sum]', sec).textContent = text || t('ed.sumEmpty');
    $('[data-sec-ic]', sec).classList.toggle('ok', !!ok);
  }
}
function edCheck() {
  const r = legalCheck(ed.inv);
  edSummaries(r);
  const box = $('[data-check]');
  const sum = r.missing === 0 ? `<p class="ck-sum">${t('ed.checkOk')}</p>` : `<p class="ck-sum bad">${r.missing === 1 ? t('ed.checkMissing1') : t('ed.checkMissing', { n: r.missing })}</p>`;
  box.innerHTML = sum + `<div class="checks">${r.list.map((c) => `<div class="ck ${c.ok ? 'ok' : c.level === 'required' ? 'bad' : 'warn'}">${icon(c.ok ? 'check' : 'alert')}<span>${t('chk.' + c.key)}</span><small>${t(c.level === 'required' ? 'ed.required' : 'ed.recommended')}</small></div>`).join('')}</div>`;
  const badge = $('[data-ck-badge]');
  badge.textContent = r.missing ? String(r.missing) : '';
  badge.hidden = !r.missing;
  ed.missing = r.missing;
}
function edStatus() {
  const g = $('[data-status-group]');
  if (!g) return;
  const s = ed.inv.status || 'draft';
  if (!ed.persisted) { g.hidden = true; return; }
  g.hidden = false;
  g.innerHTML = s === 'draft' ? `<button class="sb-btn" type="button" data-status-btn="issued" aria-label="${t('ed.issue')}" data-tip="${t('ed.issue')}">${icon('check')}<span>${t('ed.issue')}</span></button>`
    : s === 'issued' ? `<span class="sb-btn" style="cursor:default">${pill(ed.inv)}</span><button class="sb-btn" type="button" data-status-btn="paid">${t('ed.paid')}</button>`
      : `<span class="sb-btn" style="cursor:default">${pill(ed.inv)}</span>`;
}
function edFit() {
  if (!ed) return;
  const canvas = $('[data-canvas]'), inner = $('[data-sheet]');
  if (!canvas || !inner) return;
  let z = ed.zoom;
  if (z === 'fit') {
    const w = canvas.clientWidth - 48, h = canvas.clientHeight - 58;
    z = Math.max(0.25, Math.min(1.25, Math.min(w / 794, h > 200 ? h / 1123 : 9)));
    if (isMobile()) z = Math.max(0.3, Math.min(1, w / 794));
  }
  ed.z = z;
  inner.style.setProperty('--z', z.toFixed(3));
  $('[data-zoom="fit"]').textContent = `${Math.round(z * 100)} %`;
}
function edApplyBackdrop() {
  const b = backdropById(ed.inv.backdrop);
  const ink = bestInk(b.stops);
  const st = $('[data-stage]');
  st.style.setProperty('--bd', b.bg);
  st.style.setProperty('--ink-b', ink.ink);
  $('[data-bd-sw]').style.background = b.bg;
  $('[data-bd-btn]').title = `${b.name} · ${t('ed.contrast', { ratio: ink.ratio.toFixed(1), level: ink.level })}`;
}
function edBackdropPop(btn) {
  if (ed.pop) { closePop(); return; }
  const pop = document.createElement('div');
  pop.className = 'bd-pop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('aria-label', t('ed.backdrop'));
  const draw = () => {
    const cur = backdropById(ed.inv.backdrop);
    const ink = bestInk(cur.stops);
    pop.innerHTML = `<p>${t('ed.backdrop')}</p><div class="bd-list">${BACKDROPS.map((b) => `<button type="button" class="bd-opt" style="background:${b.bg}" data-bd="${b.id}" aria-pressed="${b.id === cur.id}" aria-label="${b.name}" data-tip="${b.name}"></button>`).join('')}</div>
      <p class="bd-name"><b>${cur.name}</b><span>${t('ed.contrast', { ratio: ink.ratio.toFixed(1), level: ink.level })}</span></p>`;
  };
  draw();
  const stage = $('[data-stage]');
  stage.append(pop);
  const r = btn.getBoundingClientRect(), s = stage.getBoundingClientRect();
  pop.style.left = `${Math.max(8, Math.min(r.left - s.left, s.width - pop.offsetWidth - 8))}px`;
  pop.style.top = `${r.bottom - s.top + 8}px`;
  btn.setAttribute('aria-expanded', 'true');
  ed.pop = pop;
  pop.addEventListener('click', (e) => {
    const o = e.target.closest('[data-bd]');
    if (!o) return;
    ed.inv.backdrop = o.dataset.bd;
    store.update((dd) => { dd.settings.backdrop = o.dataset.bd; });
    edApplyBackdrop();
    draw();
    pop.querySelector(`[data-bd="${o.dataset.bd}"]`).focus();
    if (ed.persisted) edChanged();
  });
  const onDoc = (e) => { if (!e.target.closest('.bd-pop, [data-bd-btn]')) closePop(); };
  const onKey = (e) => { if (e.key === 'Escape') { closePop(); btn.focus(); } };
  setTimeout(() => document.addEventListener('click', onDoc), 0);
  document.addEventListener('keydown', onKey);
  pop.querySelector('[aria-pressed="true"]').focus();
  function closePop() {
    const p = ed?.pop; if (!p) return;
    ed.pop = null;
    btn.setAttribute('aria-expanded', 'false');
    document.removeEventListener('click', onDoc);
    document.removeEventListener('keydown', onKey);
    p.classList.add('out');
    setTimeout(() => p.remove(), 180);
  }
}
function edFillProfile() {
  const P = data().profile;
  Object.assign(ed.inv.supplier, P.supplier);
  for (const k of ['account', 'iban', 'swift']) if (P.payment[k]) ed.inv.payment[k] = P.payment[k];
  if (P.logo) ed.inv.logo = P.logo;
  if (P.signature) ed.inv.signature = P.signature;
  for (const [k, v] of Object.entries(ed.inv.supplier)) { const el = $(`[data-k="supplier.${k}"]`); if (el) el.value = v; }
  syncPhones($('.ed-form'));
  syncRegistry($('.ed-form'));
  enhanceSelects($('.ed-form'));
  enhanceFields($('.ed-form'));
  syncSelects($('.ed-form'));
  for (const k of ['account', 'iban', 'swift']) { const el = $(`[data-k="payment.${k}"]`); if (el) el.value = ed.inv.payment[k]; }
  edToggleVat();
  edChanged({ redrawItems: true });
}
// clients get their colours in the order they were added, so neighbours never look the same
const CLIENT_COLORS = ['#e8612a', '#3f72f0', '#1f9d5b', '#8566ee', '#d3193c', '#0f8b9d', '#b8790a', '#c23a7e'];
const clientColor = (c) => CLIENT_COLORS[Math.max(0, data().clients.findIndex((x) => x.id === c.id)) % CLIENT_COLORS.length];
function edPickClient() {
  const cl = [...data().clients].sort((a, b) => a.name.localeCompare(b.name, lang));
  const d = document.createElement('dialog');
  d.className = 'dlg dlg-pick';
  d.setAttribute('aria-labelledby', 'pick-h');
  const head = `<div class="dlg-head"><h2 id="pick-h">${t('ed.pickTitle')}</h2><button class="icon-btn" type="button" data-x aria-label="${t('c.close')}">${icon('x')}</button></div>`;
  d.innerHTML = cl.length ? `<div class="dlg-card">${head}
    ${cl.length > 6 ? `<label class="search pick-find">${icon('search')}<span class="sr">${t('ed.pickSearch')}</span><input type="text" autocomplete="off" placeholder="${t('ed.pickSearch')}"></label>` : ''}
    <ul class="pick">${cl.map((c, i) => `<li style="--i:${Math.min(i, 10)}"><span class="pick-c" style="background:${clientColor(c)}" aria-hidden="true">${esc(initials(c.name))}</span><span class="pick-t"><b>${esc(c.name)}</b><span>${esc(c.email) || t('ed.pickNoMail')}</span></span><button class="btn btn--quiet btn--sm" type="button" data-pick="${esc(c.id)}" aria-label="${t('ed.pickBtn')}: ${esc(c.name)}">${c.id === ed.inv.clientId ? icon('check') : ''}<span>${t(c.id === ed.inv.clientId ? 'ed.picked' : 'ed.pickBtn')}</span></button></li>`).join('')}</ul>
    <p class="pick-none" hidden>${t('ed.pickNone')}</p></div>`
    : `<div class="dlg-card">${head}<div class="pick-empty"><span class="pick-ic">${icon('clients')}</span><b>${t('ed.noClients')}</b><p>${t('ed.pickEmpty')}</p><a class="btn btn--primary" href="clients" data-route>${icon('plus')}<span>${t('ed.pickCreate')}</span></a></div></div>`;
  const close = openDialog(d);
  const rows = $$('.pick li', d), flat = (x) => x.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const find = $('.pick-find input', d);
  find?.addEventListener('input', () => {
    const q = flat(find.value.trim());
    rows.forEach((r) => { r.hidden = !flat($('.pick-t', r).textContent).includes(q); });
    $('.pick-none', d).hidden = rows.some((r) => !r.hidden);
  });
  (find || $('[data-pick], .pick-empty a', d)).focus({ preventScroll: true });
  d.addEventListener('click', (e) => {
    if (e.target.closest('a[data-route]')) { close(); return; }
    // the whole row picks the client, the button is there to say so
    const b = e.target.closest('.pick li')?.querySelector('[data-pick]');
    const c = b && cl.find((x) => x.id === b.dataset.pick);
    if (!c || !ed) return;
    ed.inv.client = pickClientFields(c);
    ed.inv.clientId = c.id;
    for (const [k, v] of Object.entries(ed.inv.client)) { const el = $(`[data-k="client.${k}"]`); if (el) el.value = v; }
    edChanged();
    close();
  });
}
function edSaveClient() {
  const c = ed.inv.client;
  if (!c.name.trim()) { $('[data-k="client.name"]').focus(); return; }
  const existing = data().clients.find((x) => x.id === ed.inv.clientId);
  clientDialog({ ...(existing || { template: ed.inv.template, dueDays: '', notes: '' }), ...c, id: existing?.id || '' }, (saved) => { ed.inv.clientId = saved.id; edChanged(); });
}
async function edExport() {
  if (ed.missing && !(await confirmDialog(t('ed.exportAnyway'), { ok: t('ed.export') }))) return;
  flushSave();
  const root = $('[data-print-root]');
  root.innerHTML = renderInvoice(ed.inv);
  const title = document.title;
  const L = ed.inv.lang === 'cs' ? 'Faktura' : 'Invoice';
  document.title = `${L} ${ed.inv.number || ''}`.trim() + (ed.inv.client.name ? ` ${ed.inv.client.name}` : '');
  await document.fonts?.ready;
  const done = () => { document.title = title; root.innerHTML = ''; removeEventListener('afterprint', done); };
  addEventListener('afterprint', done);
  print();
}

// ---------- not found ----------
function drawNotFound() {
  view().innerHTML = `<div class="view"><div class="empty"><h1 style="font:400 40px/1 var(--fd);letter-spacing:-.035em">${t('c.notFound')}</h1><a class="btn btn--light btn--sm" href="./" data-route>${t('app.overview')}</a></div></div>`;
}

// expose for tests
window.__invoiceit = { STR, store };
boot();
