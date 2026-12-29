// Our own number arrows, calendar, colour picker and tooltips. The browser's versions are never shown.
// The original <input> keeps the value and sends the same events, so forms and listeners work as before.
import { esc } from './invoice.js?v=54';
import { layerOf } from './ui.js?v=54';
import { showDate, parseDate, datePattern, todayIn, monthName } from './dates.js?v=54';

const ic = (id) => `<svg class="icon" aria-hidden="true"><use href="#i-${id}"/></svg>`;
const isCs = () => document.documentElement.lang === 'cs';
const W = (en, cs) => (isCs() ? cs : en);
const locale = () => (isCs() ? 'cs-CZ' : 'en-GB');
const fire = (el) => { el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
const VALUE = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');
// scripts may set input.value at any time; the visible part follows
const follow = (input, sync) => Object.defineProperty(input, 'value', { configurable: true, get() { return VALUE.get.call(this); }, set(v) { VALUE.set.call(this, v); sync(); } });

// ---- One popover at a time, kept inside the window ----
let open = null;
export function closeField(refocus = false) {
  if (!open) return;
  const { pop, anchor, off } = open;
  open = null;
  off.abort();
  anchor.setAttribute('aria-expanded', 'false');
  pop.classList.add('out');
  setTimeout(() => pop.remove(), 130);
  if (refocus) anchor.focus();
}
function openField(anchor, field, pop) {
  closeField();
  const off = new AbortController(), on = { signal: off.signal };
  pop.className += ' fpop';
  pop.setAttribute('role', 'dialog');
  pop.setAttribute('data-lenis-prevent', '');
  layerOf(anchor).append(pop);
  const place = () => {
    const r = field.getBoundingClientRect(), h = pop.offsetHeight, w = pop.offsetWidth;
    const up = innerHeight - r.bottom - 14 < h && r.top - 14 > innerHeight - r.bottom - 14;
    pop.classList.toggle('up', up);
    pop.style.left = `${Math.max(8, Math.min(r.left, innerWidth - w - 8))}px`;
    pop.style.top = `${Math.max(8, Math.min(up ? r.top - h - 6 : r.bottom + 6, innerHeight - h - 8))}px`;
    return r;
  };
  place();
  anchor.setAttribute('aria-expanded', 'true');
  addEventListener('resize', () => closeField(), on);
  addEventListener('scroll', (e) => { if (pop.contains(e.target)) return; const r = place(); if (r.bottom < 0 || r.top > innerHeight) closeField(); }, { ...on, capture: true, passive: true });
  document.addEventListener('pointerdown', (e) => { if (!pop.contains(e.target) && !anchor.contains(e.target)) closeField(); }, on);
  pop.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeField(true); }
    if (e.key === 'Tab') {
      const f = [...pop.querySelectorAll('button:not([tabindex="-1"]), input, [tabindex="0"]')], a = document.activeElement;
      if (e.shiftKey ? a === f[0] : a === f.at(-1)) { e.preventDefault(); (e.shiftKey ? f.at(-1) : f[0]).focus(); }
    }
  }, on);
  open = { pop, anchor, off, place };
}

// ---- Numbers: two arrows, held down they keep counting ----
function stepper(input) {
  const wrap = document.createElement('span');
  wrap.className = 'numf';
  input.before(wrap);
  wrap.append(input);
  wrap.insertAdjacentHTML('beforeend', `<span class="numf-b"><button type="button" tabindex="-1" data-d="1" aria-label="${W('Increase', 'Zvýšit')}">${ic('chev')}</button><button type="button" tabindex="-1" data-d="-1" aria-label="${W('Decrease', 'Snížit')}">${ic('chev')}</button></span>`);
  const step = (d) => {
    const s = +input.step || 1, lo = input.min === '' ? -Infinity : +input.min, hi = input.max === '' ? Infinity : +input.max;
    const v = Math.min(hi, Math.max(lo, (+input.value || 0) + d * s));
    if (String(v) !== input.value) { input.value = v; fire(input); }
  };
  let timer = 0;
  const stop = () => clearTimeout(timer);
  wrap.querySelectorAll('button').forEach((b) => {
    b.addEventListener('pointerdown', (e) => {
      if (e.button) return;
      e.preventDefault();
      if (e.pointerType === 'mouse') input.focus({ preventScroll: true });
      step(+b.dataset.d);
      const again = (wait) => { timer = setTimeout(() => { if (!b.isConnected) return; step(+b.dataset.d); again(60); }, wait); };
      stop(); again(420);
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach((n) => b.addEventListener(n, stop));
    // screen readers press without a pointer
    b.addEventListener('click', (e) => { if (e.detail === 0) step(+b.dataset.d); });
  });
}

// ---- Dates: typed in the usual form, or picked in our calendar ----
const pad = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromIso = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; };
function dateField(input) {
  const wrap = document.createElement('span');
  wrap.className = 'datef';
  input.type = 'hidden';
  input.before(wrap);
  wrap.append(input);
  wrap.insertAdjacentHTML('beforeend', `<input type="text" class="datef-t" autocomplete="off" placeholder="${W(datePattern().toLowerCase(), datePattern().toLowerCase().replace(/y/g, 'r'))}"><button type="button" class="datef-b" aria-haspopup="dialog" aria-expanded="false" aria-label="${W('Open the calendar', 'Otevřít kalendář')}">${ic('calendar')}</button>`);
  const text = wrap.querySelector('.datef-t'), btn = wrap.querySelector('.datef-b');
  const sync = () => { text.value = showDate(input.value); text.removeAttribute('aria-invalid'); };
  follow(input, sync);
  sync();
  text.addEventListener('input', (e) => e.stopPropagation());
  text.addEventListener('change', (e) => {
    e.stopPropagation();
    const v = parseDate(text.value);
    if (text.value.trim() && !v) { text.setAttribute('aria-invalid', 'true'); return; }
    input.value = v; fire(input);
  });
  text.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); show(); } });
  btn.addEventListener('click', () => (open?.anchor === btn ? closeField(true) : show()));
  const show = () => {
    let cur = fromIso(input.value) || fromIso(todayIn());
    const pop = document.createElement('div');
    pop.className = 'cal';
    pop.setAttribute('aria-label', W('Calendar', 'Kalendář'));
    const pick = (v) => { input.value = v; fire(input); closeField(true); };
    const draw = (focus) => {
      const y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1, 12);
      const start = new Date(y, m, 1 - ((first.getDay() + 6) % 7), 12);
      const days = Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i, 12));
      const names = days.slice(0, 7).map((d) => d.toLocaleDateString(locale(), { weekday: 'short' }).slice(0, 2));
      const title = `${monthName(m)} ${y}`;
      pop.innerHTML = `<div class="cal-h"><button type="button" data-m="-1" aria-label="${W('Previous month', 'Předchozí měsíc')}">${ic('chev')}</button><b aria-live="polite">${esc(title)}</b><button type="button" data-m="1" aria-label="${W('Next month', 'Další měsíc')}">${ic('chev')}</button></div>
        <div class="cal-w" aria-hidden="true">${names.map((n) => `<span>${esc(n)}</span>`).join('')}</div>
        <div class="cal-g">${days.map((d) => { const v = iso(d); return `<button type="button" data-v="${v}" tabindex="${v === iso(cur) ? 0 : -1}" class="${d.getMonth() === m ? '' : 'off'}${v === todayIn() ? ' now' : ''}" aria-pressed="${v === input.value}" aria-label="${esc(d.toLocaleDateString(locale(), { day: 'numeric', month: 'long', year: 'numeric' }))}">${d.getDate()}</button>`; }).join('')}</div>
        <div class="cal-f"><button type="button" data-v="${todayIn()}">${W('Today', 'Dnes')}</button><button type="button" data-v="">${W('Clear', 'Vymazat')}</button></div>`;
      if (focus) pop.querySelector('.cal-g [tabindex="0"]').focus();
    };
    const months = (n) => { const last = new Date(cur.getFullYear(), cur.getMonth() + n + 1, 0).getDate(); cur = new Date(cur.getFullYear(), cur.getMonth() + n, Math.min(cur.getDate(), last), 12); };
    draw();
    pop.addEventListener('click', (e) => {
      const m = e.target.closest('[data-m]'), v = e.target.closest('[data-v]');
      if (m) { months(+m.dataset.m); draw(); pop.querySelector(`[data-m="${m.dataset.m}"]`).focus(); } else if (v) pick(v.dataset.v);
    });
    pop.addEventListener('keydown', (e) => {
      if (!e.target.closest('.cal-g')) return;
      const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
      if (by) cur = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + by, 12);
      else if (e.key === 'PageUp' || e.key === 'PageDown') months((e.key === 'PageUp' ? -1 : 1) * (e.shiftKey ? 12 : 1));
      else return;
      e.preventDefault(); draw(true);
    });
    openField(btn, wrap, pop);
    pop.querySelector('.cal-g [tabindex="0"]').focus({ preventScroll: true });
  };
}

// ---- Colours: a field of shades, a hue bar, a hex value and a few ready colours ----
const SWATCHES = ['#e8612a', '#d92f2f', '#e0a11b', '#1f9d5b', '#1c7fd6', '#4a3fd1', '#c23a7e', '#111112'];
const hexOf = (h, s, v) => {
  const f = (n) => { const k = (n + h / 60) % 6; return Math.round(255 * (v - v * s * Math.max(0, Math.min(k, 4 - k, 1)))); };
  return `#${[f(5), f(3), f(1)].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
};
const hsvOf = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b), c = v - Math.min(r, g, b);
  const h = !c ? 0 : v === r ? ((g - b) / c) % 6 : v === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [(h * 60 + 360) % 360, v ? c / v : 0, v];
};
function colorField(input) {
  const wrap = document.createElement('span');
  wrap.className = 'colf';
  input.type = 'hidden';
  input.before(wrap);
  wrap.append(input);
  const label = wrap.closest('label')?.querySelector('span')?.textContent.trim() || '';
  wrap.insertAdjacentHTML('beforeend', `<button type="button" class="colf-b" aria-haspopup="dialog" aria-expanded="false"><i></i><span></span>${ic('chev')}</button>`);
  const btn = wrap.querySelector('button');
  const sync = () => { btn.children[0].style.background = input.value; btn.children[1].textContent = input.value.toUpperCase(); btn.setAttribute('aria-label', `${label} ${input.value}`); };
  follow(input, sync);
  sync();
  btn.addEventListener('click', () => {
    if (open?.anchor === btn) { closeField(true); return; }
    let [h, s, v] = hsvOf(input.value);
    const pop = document.createElement('div');
    pop.className = 'colp';
    pop.setAttribute('aria-label', label);
    pop.innerHTML = `<div class="colp-f" tabindex="0" role="slider" aria-label="${W('Shade', 'Odstín')}" aria-valuemin="0" aria-valuemax="100"><i></i></div><div class="colp-h" tabindex="0" role="slider" aria-label="${W('Hue', 'Barva')}" aria-valuemin="0" aria-valuemax="360"><i></i></div>
      <div class="colp-s">${SWATCHES.map((c) => `<button type="button" data-c="${c}" style="background:${c}" aria-label="${c}"></button>`).join('')}</div><input class="colp-x" type="text" maxlength="7" spellcheck="false" autocomplete="off" aria-label="Hex">`;
    const field = pop.querySelector('.colp-f'), hue = pop.querySelector('.colp-h'), hex = pop.querySelector('.colp-x');
    const paint = (keepText) => {
      const c = hexOf(h, s, v);
      field.style.setProperty('--hue', hexOf(h, 1, 1));
      field.firstChild.style.cssText = `left:${s * 100}%;top:${(1 - v) * 100}%;background:${c}`;
      hue.firstChild.style.cssText = `left:${(h / 360) * 100}%;background:${hexOf(h, 1, 1)}`;
      field.setAttribute('aria-valuenow', Math.round(v * 100)); field.setAttribute('aria-valuetext', c);
      hue.setAttribute('aria-valuenow', Math.round(h));
      pop.querySelectorAll('[data-c]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.c === c)));
      if (!keepText) hex.value = c.toUpperCase();
      return c;
    };
    const put = (keepText) => { const c = paint(keepText); if (c !== input.value) { input.value = c; fire(input); } };
    const drag = (el, fn) => {
      const at = (e) => { const r = el.getBoundingClientRect(); fn(Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))); put(); };
      el.addEventListener('pointerdown', (e) => { el.setPointerCapture(e.pointerId); at(e); });
      el.addEventListener('pointermove', (e) => { if (el.hasPointerCapture(e.pointerId)) at(e); });
    };
    const clamp = (x) => Math.min(1, Math.max(0, x));
    drag(field, (x, y) => { s = x; v = 1 - y; });
    drag(hue, (x) => { h = Math.min(359.9, x * 360); });
    field.addEventListener('keydown', (e) => { const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (!k) return; e.preventDefault(); s = clamp(s + k[0] * .02); v = clamp(v + k[1] * .02); put(); });
    hue.addEventListener('keydown', (e) => { const k = { ArrowLeft: -3, ArrowDown: -3, ArrowRight: 3, ArrowUp: 3 }[e.key]; if (!k) return; e.preventDefault(); h = (h + k + 360) % 360; put(); });
    pop.addEventListener('click', (e) => { const b = e.target.closest('[data-c]'); if (b) { [h, s, v] = hsvOf(b.dataset.c); put(); } });
    hex.addEventListener('input', () => { const m = /^#?([0-9a-f]{6})$/i.exec(hex.value.trim()); if (m) { [h, s, v] = hsvOf(`#${m[1]}`); put(true); } });
    hex.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); closeField(true); } });
    paint();
    openField(btn, wrap, pop);
    field.focus({ preventScroll: true });
  });
}

export function enhanceFields(root = document) {
  root.querySelectorAll('input[type="number"], input[type="date"], input[type="color"]').forEach((i) => {
    if (i.dataset.own) return;
    i.dataset.own = '1';
    ({ number: stepper, date: dateField, color: colorField })[i.type](i);
  });
}

// ---- Suggestions under a text field, instead of the browser's <datalist> ----
const lists = new WeakMap();
export function suggest(input, items) {
  const fresh = !lists.has(input);
  lists.set(input, items);
  if (!fresh) return;
  input.autocomplete = 'off';
  let pop = null, cur = -1;
  const hide = () => { pop?.remove(); pop = null; cur = -1; input.removeAttribute('aria-activedescendant'); };
  const show = (all) => {
    hide();
    const q = all ? '' : input.value.trim().toLowerCase(), found = lists.get(input).filter((x) => x.toLowerCase().includes(q));
    if (found.length < 2 && (!found.length || found[0] === input.value)) return;
    pop = document.createElement('div');
    pop.className = 'sel-pop';
    pop.setAttribute('role', 'listbox');
    pop.setAttribute('data-lenis-prevent', '');
    pop.innerHTML = found.map((x) => `<div class="sel-opt" role="option" aria-selected="${x === input.value}"><span>${esc(x)}</span>${ic('check')}</div>`).join('');
    layerOf(input).append(pop);
    const r = input.getBoundingClientRect(), h = Math.min(260, pop.scrollHeight), up = innerHeight - r.bottom - 12 < h && r.top > innerHeight - r.bottom;
    pop.style.cssText = `left:${r.left}px;width:${Math.max(r.width, 200)}px;max-height:260px;${up ? `bottom:${innerHeight - r.top + 6}px` : `top:${r.bottom + 6}px`}`;
    pop.addEventListener('pointerdown', (e) => { e.preventDefault(); const o = e.target.closest('.sel-opt'); if (o) take(o); });
  };
  const take = (o) => { input.value = o.textContent; input.dataset.auto = '0'; fire(input); hide(); };
  input.addEventListener('focus', () => show(true));
  input.addEventListener('input', (e) => { if (e.isTrusted) show(); else pop?.querySelectorAll('.sel-opt').forEach((o) => o.setAttribute('aria-selected', String(o.textContent === input.value))); });
  input.addEventListener('blur', hide);
  addEventListener('scroll', (e) => { if (pop && !pop.contains(e.target)) hide(); }, { capture: true, passive: true });
  input.addEventListener('keydown', (e) => {
    if (!pop) return;
    const os = [...pop.children];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); cur = (cur + (e.key === 'ArrowDown' ? 1 : -1) + os.length) % os.length; os.forEach((o, i) => o.classList.toggle('on', i === cur)); os[cur].scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter' && cur >= 0) { e.preventDefault(); take(os[cur]); }
    else if (e.key === 'Escape') { e.stopPropagation(); hide(); }
  });
}

// ---- Tooltips: data-tip instead of the browser's title ----
export function tooltips() {
  const tip = document.createElement('div');
  tip.className = 'tt';
  tip.setAttribute('aria-hidden', 'true');
  let host = null, timer = 0;
  const hide = () => { clearTimeout(timer); host = null; tip.classList.remove('on'); };
  const show = (el) => {
    if (el === host) return;
    hide(); host = el;
    timer = setTimeout(() => {
      if (!el.isConnected) return;
      tip.textContent = el.dataset.tip;
      layerOf(el).append(tip);
      const r = el.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      tip.style.left = `${Math.max(8, Math.min(r.left + r.width / 2 - w / 2, innerWidth - w - 8))}px`;
      tip.style.top = `${r.top - h - 8 < 8 ? r.bottom + 8 : r.top - h - 8}px`;
      tip.classList.add('on');
    }, 350);
  };
  document.addEventListener('pointerover', (e) => { if (e.pointerType !== 'mouse') return; const el = e.target.closest?.('[data-tip]'); if (el) show(el); else hide(); });
  document.addEventListener('focusin', (e) => { const el = e.target.closest?.('[data-tip]'); if (el && e.target.matches(':focus-visible')) show(el); else hide(); });
  document.addEventListener('pointerdown', hide);
  addEventListener('scroll', hide, { capture: true, passive: true });
}
