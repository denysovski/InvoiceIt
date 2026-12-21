// Landing page: language, header, menu, FAQ, the dashboard showcase, the phone, the tour and GSAP motion.
import { applyI18n, getLang, setLang, t } from './i18n.js';
import { TEMPLATES, sampleInvoice, qrSvg } from './templates.js';
import { spayd } from './invoice.js';
import { $, $$, sheetFrame, smoothScroll, reduceMotion } from './ui.js';
import { grainBackground } from './grain-bg.js';
import { footer } from './footer.js';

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
      ? [['IČO 12345679', 'platné', 1], ['Zápis v rejstříku', '§ 435', 1], ['DIČ odběratele', 'platné', 1], ['Datum splatnosti', 'doporučené', 0]]
      : [['IČO 12345679', 'valid', 1], ['Register entry', '§ 435', 1], ['Client VAT ID', 'valid', 1], ['Due date', 'recommended', 0]];
    check.innerHTML = `<div class="ckcard"><div class="ckbar"><i></i></div>${rows.map(([a, b, ok]) => `<div class="ckrow ${ok ? '' : 'bad'}">${ic(ok ? 'check' : 'alert')}<span>${a}</span><small>${b}</small></div>`).join('')}</div>`;
  }
  const qr = $('[data-art-qr]');
  if (qr) {
    const inv = sampleInvoice('studio', lang);
    qr.innerHTML = `<div class="qrbox">${qrSvg(spayd(inv))}<span>${cs() ? 'QR platba · 138 000 Kč' : 'QR Platba · CZK 138,000'}</span></div>
      <div class="notif"><i>${ic('check')}</i><div><b>${cs() ? 'Zaplaceno' : 'Paid'}</b>${cs() ? 'Faktura 2026047' : 'Invoice 2026047'}</div></div>`;
  }
  drawDash();
  drawSlides();
}

// ---- the dashboard: a still copy of the app built in HTML, so every part can be hovered ----
const BARS = [[62, 48], [74, 70], [55, 40], [88, 80], [70, 52], [96, 64]];
function drawDash() {
  const host = $('[data-dash]');
  if (!host) return;
  const c = cs();
  const months = c ? ['čvc', 'srp', 'zář', 'říj', 'lis', 'pro'] : ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const nav = [[null, c ? 'Práce' : 'Work'], ['overview', c ? 'Přehled' : 'Overview', 1], ['invoices', c ? 'Faktury' : 'Invoices'], ['clients', c ? 'Klienti' : 'Clients'], [null, 'Design'], ['editor', 'Editor'], ['library', c ? 'Šablony' : 'Templates'], ['bookmark', c ? 'Moje šablony' : 'My Templates'], [null, c ? 'Účet' : 'Account'], ['user', c ? 'Můj profil' : 'My profile'], ['settings', c ? 'Nastavení' : 'Settings']];
  const kpi = (icn, k, v, f, extra = '', acc = false) => `<div class="dm-card dm-hov ${acc ? 'dm-acc' : ''}" data-tip="${k}"><div class="dm-k"><i>${ic(icn)}</i>${k}</div><div class="dm-v">${v}</div>${extra}<div class="dm-f">${f}</div></div>`;
  const spark = (pts) => `<svg class="dm-spark" viewBox="0 0 100 26" preserveAspectRatio="none"><polyline fill="none" stroke="#ff8552" stroke-width="1.6" points="${pts}"/></svg>`;
  const rows = [['2026051', 'Fernhill Digital', '98 000 Kč', c ? 'Zaplaceno' : 'Paid', '#9fe0b4', 'rgba(110,210,140,.12)'], ['2026052', 'Atelier Ostrov', '42 500 Kč', c ? 'Vystaveno' : 'Issued', '#ffc8ae', 'rgba(255,133,82,.14)'], ['2026053', 'Northbeam s.r.o.', '61 200 Kč', c ? 'Po splatnosti' : 'Overdue', '#ffb4a8', 'rgba(255,107,90,.14)']];
  host.innerHTML = `<div class="dm">
    <div class="dm-top"><span class="logo">${$('.nav .logo-mark').outerHTML.replace(/id="lm"/, 'id="lmd"').replace('url(#lm)', 'url(#lmd)')}<span>InvoiceIt</span></span>
      <span class="dm-search">${ic('search')}${c ? 'Hledat faktury a klienty' : 'Search invoices and clients'}</span><span class="dm-new">${ic('plus')}${c ? 'Nová faktura' : 'New invoice'}</span></div>
    <div class="dm-side">${nav.map(([i, l, on]) => (i ? `<a class="dm-hov ${on ? 'on' : ''}">${ic(i)}${l}</a>` : `<p>${l}</p>`)).join('')}
      <a class="dm-hov dm-me"><span class="dm-av">DS</span>Daniel Svoboda</a></div>
    <div class="dm-main">
      <div class="dm-h"><h3>${c ? 'Přehled' : 'Overview'}</h3></div>
      <div class="dm-row dm-kpis" data-part="kpi">
        ${kpi('bank', c ? 'Neuhrazeno' : 'Outstanding', '103 700 Kč', c ? '2 faktury · 1 po splatnosti' : '2 invoices · 1 overdue', `<div class="dm-cells">${'<b class="on"></b>'.repeat(9)}${'<b></b>'.repeat(5)}</div>`, true)}
        ${kpi('check', c ? 'Zaplaceno v prosinci' : 'Paid in December', '98 000 Kč', c ? '+18 % proti listopadu' : '+18% vs November', spark('0,22 18,18 34,20 52,12 70,14 86,6 100,4'))}
        ${kpi('invoices', c ? 'Faktur letos' : 'Invoices this year', '53', c ? '4,4 měsíčně' : '4.4 a month', spark('0,20 16,16 34,18 50,10 68,12 84,8 100,6'))}
        ${kpi('clock', c ? 'Průměrná úhrada' : 'Average payment', c ? '9 dní' : '9 days', c ? 'Splatnost 14 dní' : 'Due in 14 days', spark('0,6 18,10 34,8 52,14 70,12 86,16 100,18'))}
      </div>
      <div class="dm-row dm-mid">
        <div class="dm-card dm-hov" data-part="chart"><h4>${c ? 'Vyfakturováno po měsících' : 'Invoiced by month'}<small>${c ? '6 měsíců' : '6 months'}</small></h4>
          <div class="dm-bars">${BARS.map(([a, b], k) => `<b style="height:${a}%" data-tip="${months[k]} · ${(a * 1.4).toFixed(0)} 000 Kč"><i style="height:${Math.round((b / a) * 100)}%"></i></b>`).join('')}</div>
          <div class="dm-axis">${months.map((m) => `<span>${m}</span>`).join('')}</div></div>
        <div class="dm-card dm-hov" data-part="status"><h4>${c ? 'Podle stavu' : 'By status'}<small>${c ? 'letos' : 'this year'}</small></h4>
          <div class="dm-seg"><b style="flex:38;background:#ff8552"></b><b style="flex:8;background:#ffc8ae"></b><b style="flex:3;background:#ff6b5a"></b><b style="flex:4;background:#4a4a50"></b></div>
          ${[['#ff8552', c ? 'Zaplacené' : 'Paid', '38'], ['#ffc8ae', c ? 'Vystavené' : 'Issued', '8'], ['#ff6b5a', c ? 'Po splatnosti' : 'Overdue', '3'], ['#4a4a50', c ? 'Koncepty' : 'Drafts', '4']].map(([col, l, n]) => `<div class="dm-stat"><i style="background:${col}"></i>${l}<span>${n}</span></div>`).join('')}</div>
      </div>
      <div class="dm-row dm-bot">
        <div class="dm-card dm-hov" data-part="table"><h4>${c ? 'Poslední faktury' : 'Recent invoices'}<small>${c ? 'Vše' : 'All'}</small></h4>
          ${rows.map(([n, cl, a, st, col, bg]) => `<div class="dm-tr dm-hov"><span class="n">${n}</span><span>${cl}</span><span>${a}</span><span class="dm-pill" style="color:${col};background:${bg}">${st}</span></div>`).join('')}</div>
        <div class="dm-card dm-hov" data-part="attention"><h4>${c ? 'Vyžaduje pozornost' : 'Needs attention'}</h4>
          <div class="dm-alert"><b>Northbeam s.r.o.</b><span class="r">${c ? '6 dní po splatnosti' : '6 days late'}</span><small>61 200 Kč · 2026053</small></div>
          <div class="dm-alert"><b>Atelier Ostrov</b><span class="r" style="background:rgba(255,133,82,.14);color:#ffc8ae">${c ? 'za 3 dny' : 'due in 3 days'}</span><small style="color:#a2a19d">42 500 Kč · 2026052</small></div></div>
      </div>
    </div></div>`;
  fitDash();
  drawCallouts();
}
function fitDash() {
  const f = $('[data-dash-frame]');
  if (f) f.style.setProperty('--ds', f.clientWidth / 1280);
}
// callouts: glass cards in the space beside the flattened dashboard, each tied to its part by a thin line.
// [x %, y % of the point on the dashboard, side of the card, y % of the card centre, i18n key]
const CALLOUTS = [[21, 25, 'l', 16, 'l.c2'], [8, 46, 'l', 48, 'l.c1'], [30, 62, 'l', 80, 'l.c3'], [86, 42, 'r', 28, 'l.c4'], [90, 86, 'r', 70, 'l.c5']];
const CARD_W = 200, GAP = 26, END_ZOOM = 0.76;
// Cards, lines and dots are built once; a language change only swaps the words.
function drawCallouts() {
  const host = $('[data-callouts]');
  if (!host) return;
  if (!host.querySelector('.co')) {
    $('[data-co-lines]').innerHTML = CALLOUTS.map(() => '<path pathLength="1"/><circle class="end" r="3"/><circle class="tip" r="3.5"/>').join('');
    CALLOUTS.forEach(() => host.insertAdjacentHTML('beforeend', '<div class="co"><b></b><span></span></div>'));
  }
  $$('.co', host).forEach((c, i) => { const k = CALLOUTS[i][4]; c.firstChild.textContent = t(k + 't', {}, lang); c.lastChild.textContent = t(k + 'd', {}, lang); });
  const list = $('[data-show-list]');
  if (list) list.innerHTML = CALLOUTS.map(([, , , , k]) => `<li><b>${t(k + 't', {}, lang)}</b><span>${t(k + 'd', {}, lang)}</span></li>`).join('');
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
  CALLOUTS.forEach(([x, y, side, cy], i) => {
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
  const cards = $$('.co'), paths = $$('[data-co-lines] path'), dots = $$('[data-co-lines] circle');
  const tl = G.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '[data-show-pin]', start: 'top top', end: '+=170%', pin: true, scrub: 0.5 } });
  tl.fromTo(stage, { '--tilt': 1, '--zoom': 0.9 }, { '--tilt': 0, '--zoom': END_ZOOM, ease: 'power2.inOut', duration: 0.45 })
    .fromTo(cards, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, ease: 'power2.out', duration: 0.12 }, 0.5)
    .fromTo(paths, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'power1.inOut', duration: 0.18 }, 0.56)
    .fromTo(dots, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05 }, 0.7)
    .to({}, { duration: 0.25 });
}

// ---- the cave around the phone: dark stones, coins and paper forms floating at different depths ----
function cave() {
  const host = $('[data-cave]');
  if (!host) return;
  // [kind, x %, y %, size px, depth 0 (near) .. 1 (far), rotation]
  const items = [
    ['rock', 6, 8, 120, 0.2, 10], ['coin', 22, 18, 62, 0.55, -18, '€'], ['rock', 86, 6, 150, 0.1, -20], ['form', 74, 26, 78, 0.6, 14],
    ['rock', -4, 52, 170, 0.05, 30], ['coin', 16, 70, 70, 0.35, 24, 'Kč'], ['rock', 92, 48, 110, 0.3, 50], ['coin', 84, 74, 56, 0.6, -12, '$'],
    ['form', 8, 36, 64, 0.75, -16], ['rock', 30, 92, 140, 0.15, -8], ['rock', 70, 96, 120, 0.25, 70], ['coin', 64, 8, 40, 0.85, 8, '£'], ['rock', 48, 2, 60, 0.9, 0],
  ];
  // rocks get an uneven outline from a seeded polygon, so each one is a different stone
  let seed = 7;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const stone = () => { const n = 11; return `polygon(${Array.from({ length: n }, (_, k) => { const a = (k / n) * Math.PI * 2, r = 38 + rnd() * 12; return `${(50 + Math.cos(a) * r).toFixed(1)}% ${(50 + Math.sin(a) * r).toFixed(1)}%`; }).join(',')})`; };
  host.innerHTML = items.map(([k, x, y, sz, z, r, sym], i) => `<span class="cv cv-${k}" style="--x:${x}%;--y:${y}%;--s:${sz}px;--z:${z};--r:${r}deg;--i:${i}${k === 'rock' ? `;clip-path:${stone()}` : ''}">${k === 'coin' ? `<b>${sym}</b>` : k === 'form' ? '<i></i><i></i><i></i>' : ''}</span>`).join('');
  if (!motion) return;
  // a little parallax: near things move more than far ones while the section scrolls by
  G.to($$('.cv', host), { y: (i, el) => -60 * (1 - +getComputedStyle(el).getPropertyValue('--z')), ease: 'none', scrollTrigger: { trigger: host, start: 'top bottom', end: 'bottom top', scrub: 0.6 } });
}

// ---- the phone: turns with the scroll and leans towards the pointer ----
function phone() {
  const stage = $('[data-phone-stage]'), ph = $('[data-phone]');
  if (!stage) return;
  $('.ph-layers', ph).innerHTML = Array.from({ length: 29 }, (_, i) => `<i style="transform:translateZ(${((i - 14) / 2).toFixed(1)}px)"></i>`).join('');
  if (!motion) { ph.style.setProperty('--ry', '-18deg'); return; }
  let sr = -34, px = 0, py = 0, cx = 0, cy = 0, run = false;
  const st = window.ScrollTrigger.create({ trigger: stage, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { sr = -38 + s.progress * 58; kick(); } });
  const loop = () => {
    cx += (px - cx) * 0.1; cy += (py - cy) * 0.1;
    ph.style.setProperty('--ry', `${(sr + cx * 14).toFixed(2)}deg`);
    ph.style.setProperty('--rx', `${(6 - cy * 10).toFixed(2)}deg`);
    if (Math.abs(px - cx) + Math.abs(py - cy) > 0.002) requestAnimationFrame(loop); else run = false;
  };
  const kick = () => { if (!run) { run = true; requestAnimationFrame(loop); } };
  stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); px = (e.clientX - r.left) / r.width - 0.5; py = (e.clientY - r.top) / r.height - 0.5; kick(); });
  stage.addEventListener('pointerleave', () => { px = 0; py = 0; kick(); });
  sr = -38 + st.progress * 58; kick();
}

// ---- tour: Design, Fill, Send move on their own, right to left; pause on hover ----
let tab = 0, wrapping = false;
function drawSlides() {
  const track = $('[data-track]');
  if (!track) return;
  const sheets = '<div class="sl-sheets"></div>';
  // Fill: the editor on a laptop, turned to the side
  const fill = `<div class="lap" aria-hidden="true"><div class="lap-lid"><div class="lap-screen"><img src="assets/img/shot-editor.jpg" width="1680" height="1050" alt="" decoding="async" loading="lazy" draggable="false"></div></div><div class="lap-base"><i></i></div></div>`;
  // Send: the invoice goes out along a line of ways to deliver it, fading into the distance
  const ways = ['mail', 'inbox', 'chat', 'pdf', 'cloud', 'forum', 'link', 'drive', 'share', 'print', 'qr'];
  const send = `<div class="send" aria-hidden="true"><div class="send-doc">${ic('form')}</div><div class="send-way">${ways.map((w, k) => `<span style="--k:${k}">${ic(w)}</span>`).join('')}</div></div>`;
  const slides = [sheets, fill, send];
  track.innerHTML = [...slides, slides[0]].map((h, i) => `<div class="slide" ${i === 3 ? 'aria-hidden="true"' : ''}>${h}</div>`).join('');
  $$('.sl-sheets', track).forEach((row) => row.replaceChildren(...['paper', 'midsheet', 'wave'].map((id) => sheetFrame(sampleInvoice(id, lang)))));
  goTab(tab, false);
}
function goTab(i, animate = true) {
  const track = $('[data-track]');
  const wrap = i === 0 && tab === 2 && animate;
  tab = i;
  $$('[data-tab]').forEach((b, k) => { b.setAttribute('aria-selected', String(k === i)); b.tabIndex = k === i ? 0 : -1; });
  const text = $('[data-tab-text]');
  text.textContent = t(`l.t${i + 1}d`, {}, lang);
  track.style.transition = animate ? '' : 'none';
  if (wrap) {
    // slide on to the copy of the first slide, then jump back without anyone seeing
    wrapping = true;
    track.style.transform = 'translateX(-300%)';
    track.addEventListener('transitionend', () => { track.style.transition = 'none'; track.style.transform = 'translateX(0)'; wrapping = false; }, { once: true });
  } else {
    track.style.transform = `translateX(${-i * 100}%)`;
  }
}
function tour() {
  const el = $('[data-tour]');
  if (!el) return;
  const list = $('.tab-list', el);
  list.addEventListener('click', (e) => { const b = e.target.closest('[data-tab]'); if (b) goTab(+b.dataset.tab); });
  list.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return;
    const n = (tab + (e.key === 'ArrowRight' ? 1 : 2)) % 3;
    goTab(n); $(`[data-tab="${n}"]`).focus();
  });
  // each tab's progress bar is the timer: when it fills, the next slide comes in
  list.addEventListener('animationend', (e) => { if (e.animationName === 'prog' && !wrapping) goTab((tab + 1) % 3); });
  const hold = new Set();
  const sync = () => el.classList.toggle('paused', hold.size > 0);
  el.addEventListener('pointerenter', () => { hold.add('hover'); sync(); });
  el.addEventListener('pointerleave', () => { hold.delete('hover'); sync(); });
  el.addEventListener('focusin', () => { hold.add('focus'); sync(); });
  el.addEventListener('focusout', () => { hold.delete('focus'); sync(); });
  if (reduceMotion()) { hold.add('motion'); sync(); }
  new IntersectionObserver(([en]) => { en.isIntersecting ? hold.delete('view') : hold.add('view'); sync(); }, { threshold: 0.35 }).observe(el);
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
  if (reduceMotion()) { applyLanguage(l); return; }
  const root = document.documentElement;
  // the blur transition is only switched on while the language changes, so it never fights GSAP
  root.classList.add('lang-anim');
  requestAnimationFrame(() => root.classList.add('lang-swap'));
  setTimeout(() => {
    const y = scrollY;
    applyLanguage(l);
    window.ScrollTrigger?.refresh();
    if (Math.abs(scrollY - y) > 1) scrollTo(0, y);
    requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('lang-swap')));
    setTimeout(() => root.classList.remove('lang-anim'), 700);
  }, 300);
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
dashHover();
showcase();
cave();
phone();
scrollMotion();
footer(() => lang);
$$('[data-lang-btn]').forEach((b) => b.addEventListener('click', () => b.dataset.langBtn !== lang && setLanguage(b.dataset.langBtn)));
