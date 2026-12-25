// Landing page: language, header, menu, FAQ, the dashboard showcase, the phone, the tour and GSAP motion.
import { applyI18n, getLang, setLang, t } from './i18n.js';
import { TEMPLATES, sampleInvoice, qrSvg } from './templates.js';
import { spayd } from './invoice.js';
import { $, $$, sheetFrame, smoothScroll, reduceMotion, withLoader } from './ui.js';
import { grainBackground } from './grain-bg.js';
import { footer } from './footer.js';
import { hexField } from './hex-bg.js';
import { fillSlide, playFill, linkFill } from './fill-slide.js';

let lang = getLang();
const G = window.gsap;
const motion = !!G && !reduceMotion();
if (motion) { document.documentElement.classList.add('js-motion'); G.registerPlugin(window.ScrollTrigger, window.SplitText); }

const ic = (n, c = 'icon') => `<svg class="${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
const cs = () => lang === 'cs';

function drawVisuals() {
  const designs = $('[data-art-designs]');
  designs?.replaceChildren(...['paper', 'studio', 'wave'].map((id) => sheetFrame(sampleInvoice(id, lang))));
  const check = $('[data-art-check]');
  if (check) {
    const rows = cs()
      ? [['IČO 12345679', 'Platné', 1], ['Zápis v rejstříku', '§ 435', 1], ['DIČ odběratele', 'Platné', 1], ['Datum splatnosti', 'Doporučené', 0]]
      : [['IČO 12345679', 'Valid', 1], ['Register entry', '§ 435', 1], ['Client VAT ID', 'Valid', 1], ['Due date', 'Recommended', 0]];
    check.innerHTML = `<div class="ckcard"><div class="ckbar"><i></i></div>${rows.map(([a, b, ok]) => `<div class="ckrow ${ok ? '' : 'bad'}">${ic(ok ? 'check' : 'alert')}<span>${a}</span><small>${b}</small></div>`).join('')}</div>`;
  }
  const qr = $('[data-art-qr]');
  if (qr) {
    const inv = sampleInvoice('studio', lang);
    qr.innerHTML = `<div class="qrbox">${qrSvg(spayd(inv))}<span>${cs() ? 'QR platba · 138 000 Kč' : 'QR Platba · CZK 138,000'}</span></div>`;
  }
  drawDash();
  drawSlides();
}

// ---- the dashboard: the app's overview rebuilt in HTML (1536 x 960), so every part can be hovered ----
// The numbers are a made-up studio, and they add up: 367 600 paid + 284 700 owed = 652 300 invoiced.
const BARS = [[62, 62], [88, 60], [71, 71], [118, 56], [124, 43.3], [146, 32]]; // thousands: invoiced, of that paid
const czk = (n, dec = 0) => new Intl.NumberFormat(cs() ? 'cs-CZ' : 'en-GB', { style: 'currency', currency: 'CZK', minimumFractionDigits: dec, maximumFractionDigits: dec }).format(n);
function drawDash() {
  const host = $('[data-dash]');
  if (!host) return;
  const c = cs();
  const T = (en, czText) => (c ? czText : en);
  const months = T('July August September October November December', 'Červenec Srpen Září Říjen Listopad Prosinec').split(' ');
  const nav = [[null, T('Work', 'Práce')], ['overview', T('Overview', 'Přehled'), 1], ['invoices', T('Invoices', 'Faktury'), 0, 1], ['clients', T('Clients', 'Klienti')], [null, 'Design'], ['editor', 'Editor'], ['library', T('Templates', 'Šablony')], ['bookmark', T('My Templates', 'Moje šablony')], [null, T('Account', 'Účet')], ['user', T('My profile', 'Můj profil')], ['settings', T('Settings', 'Nastavení')]];
  const pick = (title, when, v, foot, spark = '') => `<div class="dm-card dm-kpi"><div class="dm-k">${title}<span class="dm-pick">${when}${ic('chev')}</span></div><div class="dm-v">${v}</div><div class="dm-f">${foot}</div>${spark}</div>`;
  const spark = (id, d) => `<svg class="dm-spark" viewBox="0 0 250 40" preserveAspectRatio="none"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8612a" stop-opacity=".45"/><stop offset="1" stop-color="#e8612a" stop-opacity="0"/></linearGradient></defs><path d="${d}V40H0Z" fill="url(#${id})"/><path d="${d}" fill="none" stroke="#e8612a" stroke-width="2"/></svg>`;
  const st = { paid: T('Paid', 'Zaplacená'), issued: T('Issued', 'Vystavená'), overdue: T('Overdue', 'Po splatnosti'), draft: T('Draft', 'Koncept') };
  const pill = (k) => `<span class="dm-pill ${k}">${st[k]}</span>`;
  const stats = [['paid', '#6fdc95', 9, 367600], ['issued', '#7b9bff', 5, 223500], ['overdue', '#ff6b5a', 1, 61200], ['draft', '#2a2a2e', 2, 48000]];
  const rows = [['2026017', 'FD', 'Fernhill Digital', T('20 Dec 2026', '20. 12. 2026'), T('3 Jan 2027', '3. 1. 2027'), 26000, 'draft'], ['2026016', 'AO', 'Atelier Ostrov', T('8 Dec 2026', '8. 12. 2026'), T('22 Dec 2026', '22. 12. 2026'), 32000, 'paid'], ['2026015', 'NS', 'Northbeam s.r.o.', T('1 Dec 2026', '1. 12. 2026'), T('15 Dec 2026', '15. 12. 2026'), 61200, 'overdue']];
  const all = T('All invoices', 'Všechny faktury');
  host.innerHTML = `<div class="dm">
    <div class="dm-top"><span class="dm-panel">${ic('panel')}</span><span class="logo">${$('.nav .logo-mark').outerHTML.replace(/id="lm"/, 'id="lmd"').replace('url(#lm)', 'url(#lmd)')}<span>InvoiceIt</span></span>
      <span class="dm-search">${ic('search')}${T('Search invoices and clients', 'Hledat faktury a klienty')}<kbd>/</kbd></span><span class="dm-new">${ic('plus')}${T('New invoice', 'Nová faktura')}</span></div>
    <div class="dm-side">${nav.map(([i, l, on, n]) => (i ? `<a class="${on ? 'on' : ''}">${ic(i)}${l}${n ? `<em>${n}</em>` : ''}</a>` : `<p>${l}</p>`)).join('')}
      <a class="dm-me"><span class="dm-av">DS</span><span>Daniel Svoboda<small>daniel@halvar.studio</small></span>${ic('dots')}</a></div>
    <div class="dm-main">
      <div class="dm-h"><h3>${T('Hello, Daniel.', 'Dobrý den, Daniel.')}</h3><p>${t('ov.lead', {}, lang)}</p></div>
      <div class="dm-row dm-kpis">
        <div class="dm-card dm-kpi dm-owe"><div class="dm-k"><i>${ic('invoices')}</i>${T('Clients owe you', 'Klienti vám dluží')}<svg class="dm-pie" viewBox="0 0 48 48"><path fill="#ffc4a3" d="M24 24L24 1A23 23 0 0 1 45.87 31.11Z"/><path fill="#8a3410" d="M24 24L45.87 31.11A23 23 0 0 1 37.52 42.61Z"/><path fill="#e8612a" d="M24 24L37.52 42.61A23 23 0 1 1 24 1Z"/></svg></div><div class="dm-v">${czk(284700)}</div><div class="dm-cells">${'<b class="on"></b>'.repeat(12)}${'<b></b>'.repeat(8)}</div><div class="dm-f">${T('5 unpaid · 1 overdue · 60 % paid', 'Neuhrazené: 5 · po splatnosti: 1')}</div></div>
        ${pick(T('Received', 'Přijato'), T('This month', 'Tento měsíc'), czk(98000), `<span class="up">+18 %</span>${T('vs last month', 'oproti minulému měsíci')}`, spark('ds1', 'M0 34C30 34 40 24 70 25S115 30 140 20 190 22 210 10 240 6 250 4'))}
        ${pick(T('Invoiced', 'Vyfakturováno'), T('This year', 'Letos'), czk(652300), T('15 invoices issued', 'Vystavené faktury: 15'), spark('ds2', 'M0 36C40 35 60 28 90 27S140 22 165 16 215 10 250 5'))}
        ${pick(T('Clients pay in', 'Klienti platí za'), T('All time', 'Celkem'), T('9 days', '9 dní'), T('from 9 paid invoices', 'z 9 zaplacených faktur'))}
      </div>
      <div class="dm-row dm-mid">
        <div class="dm-card"><h4>${T('Invoiced by month', 'Vyfakturováno po měsících')}<span class="dm-range"><span class="on">${T('6 months', '6 měsíců')}</span><span>${T('12 months', '12 měsíců')}</span></span></h4>
          <div class="dm-chart">${[150, 100, 50, 0].map((v) => `<hr style="top:${100 - v / 1.5}%"><small style="top:${100 - v / 1.5}%">${v ? `${v}${T('k', ' tis.')}` : 0}</small>`).join('')}
            <div class="dm-bars">${BARS.map(([a, b], k) => `<span><b style="height:${(a / 1.5).toFixed(1)}%" data-tip="${months[k]} · ${czk(a * 1000)}"><i style="height:${Math.round((b / a) * 100)}%"></i></b></span>`).join('')}</div></div>
          <div class="dm-axis">${months.map((m) => `<span>${m}</span>`).join('')}</div>
          <div class="dm-leg">${ic('info')}</div></div>
        <div class="dm-card"><h4>${T('By status', 'Podle stavu')}<u>${all}</u></h4>
          <div class="dm-seg">${stats.map(([, col, n]) => `<b style="flex:${n};background:${col}"></b>`).join('')}</div>
          ${stats.map(([k, col, n, v]) => `<div class="dm-stat"><span><i style="background:${col}"></i>${st[k]}</span><small>${n}</small><b>${czk(v)}</b></div>`).join('')}</div>
      </div>
      <div class="dm-row dm-bot">
        <div class="dm-card"><h4>${T('Recent invoices', 'Poslední faktury')}<u>${all}</u></h4>
          <div class="dm-tr dm-th"><span>${T('Number', 'Číslo')}</span><span>${T('Client', 'Klient')}</span><span>${T('Issued', 'Vystaveno')}</span><span>${T('Due', 'Splatnost')}</span><span>${T('Status', 'Stav')}</span><span class="a">${T('Total', 'Celkem')}</span></div>
          ${rows.map(([n, ini, cl, d1, d2, a, k]) => `<div class="dm-tr"><span class="n">${n}</span><span class="c"><i>${ini}</i>${cl}</span><span>${d1}</span><span>${d2}</span>${pill(k)}<span class="a">${czk(a)}</span>${ic('dots')}</div>`).join('')}</div>
        <div class="dm-card"><h4>${T('Needs attention', 'Vyžaduje pozornost')}<u>${all}</u></h4>
          <div class="dm-alert"><span>Northbeam s.r.o. · 2026015</span><b>${czk(61200)}</b><span class="late">${ic('clock')}${T('7 days overdue', '7 dní po splatnosti')}</span>${pill('overdue')}</div></div>
      </div>
    </div></div>`;
  fitDash();
  drawCallouts();
}
function fitDash() {
  const f = $('[data-dash-frame]');
  if (f) f.style.setProperty('--ds', f.clientWidth / 1536);
}
// callouts: cards in the space beside the flattened dashboard, each tied by a thin line to the edge of its own part.
// [the part, the side of it the line meets, how far down that side (0 to 1), side of the card, y % of the card centre, i18n key]
const CALLOUTS = [['.dm-owe', 'l', 0.5, 'l', 12, 'l.c2'], ['.dm-side a:nth-of-type(5)', 'i', 0.5, 'l', 43, 'l.c1'], ['.dm-mid .dm-card', 'l', 0.42, 'l', 74, 'l.c3'], ['.dm-mid .dm-card:nth-child(2)', 'r', 0.5, 'r', 34, 'l.c4'], ['.dm-bot .dm-card:nth-child(2)', 'r', 0.5, 'r', 70, 'l.c5']];
const CARD_W = 212, GAP = 26, END_ZOOM = 0.76;
// Cards, lines and dots are built once; a language change only swaps the words.
function drawCallouts() {
  const host = $('[data-callouts]');
  if (!host) return;
  if (!host.querySelector('.co')) {
    $('[data-co-lines]').innerHTML = CALLOUTS.map(() => '<path pathLength="1" stroke-dashoffset="1"/><circle class="end" r="3"/><circle class="tip" r="3.5"/>').join('');
    CALLOUTS.forEach((_, i) => host.insertAdjacentHTML('beforeend', `<div class="co co-${i + 1}"><b></b><span></span></div>`));
  }
  $$('.co', host).forEach((c, i) => { const k = CALLOUTS[i][5]; c.querySelector('b').textContent = t(k + 't', {}, lang); c.lastChild.textContent = t(k + 'd', {}, lang); });
  const list = $('[data-show-list]');
  if (list) list.innerHTML = CALLOUTS.map(([, , , , , k], i) => `<li class="co-${i + 1}"><b>${t(k + 't', {}, lang)}</b><span>${t(k + 'd', {}, lang)}</span></li>`).join('');
  layoutCallouts();
}
// Places everything for the flat, settled dashboard. The geometry is worked out (not measured from the
// moving frame), so it runs only on start, resize and a language change, never while scrolling.
function layoutCallouts() {
  const host = $('[data-callouts]'), frame = $('[data-dash-frame]');
  if (!host || !frame || !frame.offsetWidth) return;
  const W = frame.offsetWidth, H = frame.offsetHeight;
  const fw = W * END_ZOOM, fh = H * END_ZOOM, fx = W * 0.5 * (1 - END_ZOOM), fy = H * 0.4 * (1 - END_ZOOM);
  const cards = $$('.co', host), paths = $$('[data-co-lines] path'), ends = $$('[data-co-lines] .end'), tips = $$('[data-co-lines] .tip');
  const dm = $('[data-dash]', frame);
  // where a part sits inside the dashboard, in its own 1536 x 960 pixels, so no transform can disturb it
  const spot = (sel, edge, at) => {
    const el = $(sel, dm);
    let x = 0, y = 0;
    for (let n = el; n && n !== dm; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return [((x + (edge === 'r' ? el.offsetWidth : edge === 'i' ? 6 : 0)) / 1536) * 100, ((y + el.offsetHeight * at) / 960) * 100];
  };
  CALLOUTS.forEach(([sel, edge, at, side, cy], i) => {
    const [x, y] = spot(sel, edge, at);
    const c = cards[i];
    c.style.width = `${CARD_W}px`;
    const h = c.offsetHeight;
    const left = side === 'l' ? fx - GAP - CARD_W : fx + fw + GAP;
    const top = fy + (fh * cy) / 100 - h / 2;
    c.style.left = `${left}px`; c.style.top = `${top}px`;
    const px = fx + (fw * x) / 100, py = fy + (fh * y) / 100;
    const sx = side === 'l' ? left + CARD_W : left, sy = top + h / 2, mx = (sx + px) / 2;
    paths[i].setAttribute('d', `M${sx.toFixed(1)},${sy.toFixed(1)} C${mx.toFixed(1)},${sy.toFixed(1)} ${mx.toFixed(1)},${py.toFixed(1)} ${px.toFixed(1)},${py.toFixed(1)}`);
    ends[i].setAttribute('cx', sx.toFixed(1)); ends[i].setAttribute('cy', sy.toFixed(1));
    tips[i].setAttribute('cx', px.toFixed(1)); tips[i].setAttribute('cy', py.toFixed(1));
  });
}
function dashHover() {
  const host = $('[data-dash]');
  if (!host) return;
  const tip = document.createElement('div');
  tip.className = 'dm-tip';
  $('[data-dash-frame]').append(tip);
  host.addEventListener('pointerover', (e) => {
    const el = e.target.closest('.dm-bars b');
    if (!el) { tip.classList.remove('on'); return; }
    const f = $('[data-dash-frame]').getBoundingClientRect(), r = el.getBoundingClientRect();
    tip.textContent = el.dataset.tip;
    tip.style.left = `${r.left - f.left + r.width / 2}px`;
    tip.style.top = `${r.top - f.top}px`;
    tip.classList.add('on');
  });
  host.addEventListener('pointerleave', () => tip.classList.remove('on'));
}
function showcase() {
  const stage = $('[data-show-stage]');
  if (!stage) return;
  addEventListener('resize', fitDash);
  let rz = 0;
  addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(layoutCallouts, 120); });
  const small = matchMedia('(max-width: 900px)').matches;
  if (!motion || small) {
    stage.style.setProperty('--tilt', small ? 0.35 : 0);
    if (!small) { stage.style.setProperty('--zoom', END_ZOOM); $('[data-callouts]')?.classList.add('on'); }
    return;
  }
  // Scrubbed with the scroll, so scrolling back up plays it in reverse: the lines retract, the cards fade,
  // then the dashboard tilts away again. Only transforms, opacity and stroke offsets move.
  const cards = $$('.co'), paths = $$('[data-co-lines] path');
  const ends = $$('[data-co-lines] .end'), tips = $$('[data-co-lines] .tip');
  const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-show-pin]', start: 'top top', end: '+=420%', pin: true, scrub: 1.4 } });
  // 1 the dashboard straightens, 2 one after another: a card fades in, its line grows to the dashboard, the dot lights up
  tl.fromTo(stage, { '--tilt': 1, '--zoom': 0.9 }, { '--tilt': 0, '--zoom': END_ZOOM, ease: 'power2.inOut', duration: 0.24 });
  cards.forEach((c, i) => {
    const at = 0.25 + i * 0.13;
    tl.fromTo(c, { autoAlpha: 0, y: 26, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, ease: 'sine.out', duration: 0.12 }, at)
      .fromTo(ends[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.02 }, at + 0.07)
      .fromTo(paths[i], { attr: { 'stroke-dashoffset': 1 } }, { attr: { 'stroke-dashoffset': 0 }, duration: 0.1 }, at + 0.08)
      .fromTo(tips[i], { autoAlpha: 0, scale: 0.2, transformOrigin: '50% 50%' }, { autoAlpha: 1, scale: 1, duration: 0.03 }, at + 0.17);
  });
  tl.to({}, { duration: 0.1 });
}

// ---- the phone: floats, and lies down further the more you scroll past it ----
function phone() {
  const stage = $('[data-phone-stage]'), ph = $('[data-phone]');
  if (!stage) return;
  $('.ph-layers', ph).innerHTML = Array.from({ length: 29 }, (_, i) => `<i style="transform:translateZ(${((i - 14) / 2).toFixed(1)}px)"></i>`).join('');
  const pose = (p) => {
    ph.style.setProperty('--rx', `${(12 + p * 46).toFixed(2)}deg`);
    ph.style.setProperty('--ry', `${(-14 + p * 6).toFixed(2)}deg`);
    ph.style.setProperty('--rz', `${(6 - p * 16).toFixed(2)}deg`);
  };
  if (!motion) { pose(0.3); return; }
  pose(0);
  window.ScrollTrigger.create({ trigger: stage, start: 'top 85%', end: 'bottom 15%', scrub: 0.8, onUpdate: (s) => pose(s.progress) });
}

// ---- tour: Design, Fill, Send move on their own; the timer never waits for the pointer ----
let tab = 0, wrapping = false;
const PALETTES = { paper: ['#efeeeb', '#151515', '#e8401c'], midsheet: ['#0f0f10', '#f4f3f1', '#ff7a45'], wave: ['#000000', '#1d1d1f', '#3b6dff', '#ff5a4a'] };
// ways an invoice PDF can reach a client: a plain icon and the name shown on hover
const WAYS = [['mail', 'E-mail'], ['inbox', 'Outlook'], ['sms', 'SMS'], ['call', 'WhatsApp'], ['pdf', 'PDF'], ['forum', 'Messenger'], ['camera', 'Instagram'], ['like', 'Facebook'], ['chat', 'WeChat'], ['code', 'GitHub'], ['tag', 'Slack']];
function drawSlides() {
  const track = $('[data-track]');
  if (!track) return;
  const send = `<div class="send" aria-hidden="true"><div class="send-from">${ic('share')}</div><div class="send-way">${WAYS.map(([w, n], k) => `<span style="--k:${k}"><i>${ic(w)}</i><b>${n}</b></span>`).join('')}</div></div>`;
  const sheets = '<div class="sl-sheets"></div>';
  track.innerHTML = [sheets, '<div class="fl" aria-hidden="true"></div>', send, sheets].map((h, i) => `<div class="slide" ${i === 3 ? 'aria-hidden="true"' : ''}>${h}</div>`).join('');
  fillSlide($('.fl', track), lang);
  $$('.sl-sheets', track).forEach((row) => row.replaceChildren(...['paper', 'midsheet', 'wave'].map((id) => {
    const el = document.createElement('div');
    el.className = 'tpl';
    el.innerHTML = `<span class="tpl-name">${TEMPLATES.find((x) => x.id === id).name}</span><div class="tpl-info"><p>${t(`l.tpl.${id}`, {}, lang)}</p><span class="tpl-pal">${PALETTES[id].map((c) => `<i style="background:${c}"></i>`).join('')}</span></div>`;
    el.prepend(sheetFrame(sampleInvoice(id, lang)));
    return el;
  })));
  const row = [1, 2, 3].map((n) => `<span>${t(`l.t${n}`, {}, lang)}</span>`).join('');
  $('[data-ti]').innerHTML = `<div class="ti-row">${row}</div><div class="ti-fill"><div class="ti-row">${row}</div></div>`;
  goTab(tab, false);
}
// puts the bubble on the chosen tab; the labels inside move the opposite way and stay in place on screen
function layoutTab(animate) {
  const ind = $('[data-ti]'), btns = $$('[data-tab]'), b = btns[tab];
  if (!ind || !b?.offsetWidth) return;
  const parts = [ind, ...$$('.ti-row', ind)];
  if (!animate) parts.forEach((e) => { e.style.transition = 'none'; });
  ind.style.transform = `translateX(${b.offsetLeft}px)`;
  ind.style.width = `${b.offsetWidth}px`;
  $$('.ti-row', ind).forEach((r) => {
    r.style.transform = `translateX(${-b.offsetLeft}px)`;
    [...r.children].forEach((sp, k) => { sp.style.left = `${btns[k].offsetLeft}px`; sp.style.width = `${btns[k].offsetWidth}px`; });
  });
  if (!animate) { void ind.offsetWidth; parts.forEach((e) => { e.style.transition = ''; }); }
}
// starts the timer from zero; the orange that was there fades out while the bubble travels
function startTimer() {
  const fill = $('.ti-fill.run') || $('.ti-fill');
  if (!fill) return;
  const ghost = fill.cloneNode(true);
  ghost.className = 'ti-fill ghost';
  ghost.style.clipPath = getComputedStyle(fill).clipPath;
  fill.classList.remove('run');
  fill.before(ghost);
  void ghost.offsetWidth;
  ghost.style.opacity = '0';
  setTimeout(() => ghost.remove(), 520);
  fill.classList.add('run');
}
let textT = 0;
function setTabText(text, animate) {
  const el = $('[data-tab-text]');
  clearTimeout(textT);
  if (!animate || reduceMotion()) { el.textContent = text; el.classList.remove('out', 'pre'); return; }
  el.classList.add('out');
  textT = setTimeout(() => {
    el.textContent = text;
    el.classList.remove('out'); el.classList.add('pre');
    void el.offsetWidth;
    el.classList.remove('pre');
  }, 280);
}
function goTab(i, animate = true) {
  const track = $('[data-track]');
  const wrap = i === 0 && tab === 2 && animate && !reduceMotion();
  tab = i;
  $$('[data-tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  setTabText(t(`l.t${i + 1}d`, {}, lang), animate);
  startTimer();
  layoutTab(animate);
  track.style.transition = animate ? '' : 'none';
  // the slide coming in plays its entrance; the copy at the end stands in for the first one
  $$('.slide', track).forEach((sl, k) => sl.classList.toggle('is-on', k === i || (wrap && k === 3)));
  playFill($('.fl', track), i === 1);
  wrapping = wrap;
  track.style.transform = `translateX(${wrap ? -300 : -i * 100}%)`;
}
function tour() {
  const el = $('[data-tour]');
  if (!el) return;
  const list = $('.tab-list', el), track = $('[data-track]', el);
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) goTab(+b.dataset.tab); });
  list.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const n = (tab + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
    goTab(n); $(`[data-tab="${n}"]`).focus();
  });
  // after the copy of the first slide has come in, jump back to the real one without anyone seeing
  track.addEventListener('transitionend', (e) => {
    if (e.target !== track || !wrapping) return;
    wrapping = false;
    track.style.transition = 'none';
    track.style.transform = 'translateX(0)';
  });
  // the orange fill is the timer: when it is full, the next slide comes in
  list.addEventListener('animationend', (e) => { if (e.animationName === 'prog') goTab((tab + 1) % 3); });
  // the timer runs only while the section is on screen, and starts over from Design each time it is reached
  let seen = false;
  el.classList.add('paused');
  new IntersectionObserver(([en]) => {
    if (en.isIntersecting === seen) return;
    seen = en.isIntersecting;
    el.classList.toggle('paused', !seen);
    if (seen) { wrapping = false; goTab(0, false); }
  }, { threshold: 0.35 }).observe(el);
  addEventListener('resize', () => { layoutTab(false); linkFill($('.fl', track)); });
  document.fonts?.ready.then(() => layoutTab(false));
}

// ---- motion ----
let split = null;
function heroMotion(first) {
  if (!motion) return;
  const h = $('[data-split]');
  split?.revert();
  split = new window.SplitText(h, { type: 'words', wordsClass: 'w' });
  if (first) {
    G.from(split.words, { yPercent: 60, opacity: 0, filter: 'blur(8px)', duration: 1.1, ease: 'expo.out', stagger: 0.06, delay: 0.1 });
    G.from('[data-fade], .pill, .kicker', { y: 16, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.08, delay: 0.35 });
    G.from('[data-show-stage]', { y: 120, opacity: 0, duration: 1.6, ease: 'expo.out', delay: 0.45, clearProps: 'transform' });
  }
}
function scrollMotion() {
  if (!motion) { $$('[data-rise]').forEach((e) => (e.style.opacity = 1)); return; }
  G.set('[data-rise]', { opacity: 0, y: 28 });
  window.ScrollTrigger.batch('[data-rise]', { start: 'top 88%', once: true, onEnter: (els) => G.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out', stagger: 0.07, overwrite: true }) });
}

// language: the page fades out, the words change, and it fades back in (no jump)
function applyLanguage(l, first) {
  lang = l;
  setLang(l);
  split?.revert();
  applyI18n(document, l);
  document.title = t('meta.title', {}, l);
  $('meta[name="description"]')?.setAttribute('content', t('meta.desc', {}, l));
  drawVisuals();
  heroMotion(first);
}
function setLanguage(l) {
  // the loader covers the page first; the new language appears only behind it
  withLoader(l, () => {
    const y = scrollY;
    applyLanguage(l);
    window.ScrollTrigger?.refresh();
    if (Math.abs(scrollY - y) > 1) scrollTo(0, y);
  });
}

// header: hides on the first pixel down, comes back on the first pixel up
function header(lenis) {
  const nav = $('[data-nav]');
  let lastY = scrollY;
  const onScroll = (y) => {
    nav.classList.toggle('is-solid', y > 8);
    if (!$('[data-mnav]:not([hidden])')) {
      if (y <= 8) nav.classList.remove('is-hidden');
      else if (y > lastY + 0.5) nav.classList.add('is-hidden');
      else if (y < lastY - 0.5) nav.classList.remove('is-hidden');
    }
    lastY = y;
  };
  if (lenis) lenis.on('scroll', ({ scroll }) => { onScroll(scroll); window.ScrollTrigger?.update(); });
  else addEventListener('scroll', () => onScroll(scrollY), { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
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

// nothing on the page starts a drag or a text selection by accident
$$('a, img').forEach((el) => el.setAttribute('draggable', 'false'));
document.addEventListener('dragstart', (e) => { if (e.target.closest?.('a, img, button')) e.preventDefault(); });

const lenis = smoothScroll();
if (lenis && motion) { G.ticker.lagSmoothing(0); }
$$('[data-grain]').forEach((c) => grainBackground(c));
applyLanguage(lang, true);
header(lenis);
mobileMenu(lenis);
faq();
tour();
hexField($('.tour-view'));
dashHover();
showcase();
phone();
scrollMotion();
footer(() => lang);
$$('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => b.dataset.langBtn !== lang && setLanguage(b.dataset.langBtn)));
