// A list that turns from a table into cards and back. The surface of a row grows into the card and its box, initials and name travel
// with it. Everything else would only cross the neighbours on the way, so it fades out at the start and fades in at its place. Nothing else on the page is touched, and the
// height of the list changes along the way, so the page never jumps.
import { reduceMotion } from './ui.js?v=54';
const EASE = 'cubic-bezier(.3, 0, .1, 1)', WALK = new Set(['box', 'av', 'name']), TIME = 560, NEAR = 260;
const seen = (r) => r.width > 0 && r.bottom > -NEAR && r.top < innerHeight + NEAR;
// where everything is on the screen right now, also in the middle of a move
function shot(box) {
  const items = new Map();
  for (const el of box.querySelectorAll('[data-id]')) {
    const r = el.getBoundingClientRect(), parts = new Map();
    if (!seen(r)) continue;
    for (const p of el.querySelectorAll('[data-m]')) { const q = p.getBoundingClientRect(); if (q.width) parts.set(p.dataset.m, { x: q.left, y: q.top, size: parseFloat(getComputedStyle(p).fontSize) * (p.offsetHeight ? q.height / p.offsetHeight : 1), w: q.width }); }
    items.set(el.dataset.id, { r, parts });
  }
  return items;
}
let stop = null;
export function morph(box, change) {
  if (reduceMotion() || !box.animate) { change(); return; }
  const layer0 = box.querySelector('.mf-layer'), was = shot(box), before = box.getBoundingClientRect(), h0 = before.height, more0 = box.querySelector('[data-more]')?.getBoundingClientRect();
  // surfaces in flight count as the old ones
  layer0?.querySelectorAll('[data-of]').forEach((s) => { const o = was.get(s.dataset.of); if (o) o.r = s.getBoundingClientRect(); });
  const ghost = box.cloneNode(true);
  stop?.();
  ghost.querySelectorAll('.mf-layer, .mf-ghost').forEach((x) => x.remove());
  change();
  const h1 = box.scrollHeight && box.getBoundingClientRect().height, now = box.getBoundingClientRect(), cards = !!box.querySelector('.inv-cards'), runs = [], add = (el, frames, o = {}) => { const a = el.animate(frames, { duration: TIME, easing: EASE, fill: 'backwards', ...o }); runs.push(a); return a; };
  box.classList.add('is-morphing', cards ? 'to-cards' : 'to-table');
  ghost.className = 'mf-ghost'; ghost.removeAttribute('data-list'); ghost.setAttribute('aria-hidden', 'true'); ghost.inert = true; ghost.style.height = `${h0}px`;
  const layer = document.createElement('div'); layer.className = 'mf-layer'; layer.setAttribute('aria-hidden', 'true');
  box.prepend(layer); box.append(ghost);
  add(ghost, [{ opacity: 1 }, { opacity: 0 }], { duration: 140, easing: 'ease-out', fill: 'both' });
  for (const el of box.querySelectorAll(':scope > :not(.mf-ghost) [data-id], :scope > [data-id]')) {
    const r = el.getBoundingClientRect(), old = was.get(el.dataset.id);
    if (!old && !seen(r)) continue;
    const from = old?.r || { left: r.left, top: r.top + 26, width: r.width, height: r.height }, at = (q) => ({ left: `${q.left - now.left}px`, top: `${q.top - now.top}px`, width: `${q.width}px`, height: `${q.height}px` });
    const s = document.createElement('i'); s.dataset.of = el.dataset.id; if (el.classList.contains('is-picked')) s.className = 'is-picked'; Object.assign(s.style, at(r)); layer.append(s);
    add(s, cards ? [{ ...at(from), opacity: 0 }, { opacity: 1, offset: 0.35 }, { ...at(r), opacity: 1 }] : [{ ...at(from), opacity: 1 }, { opacity: 1, offset: 0.4 }, { ...at(r), opacity: 0 }], { fill: 'both' });
    for (const p of el.querySelectorAll('[data-m]')) {
      const q = p.getBoundingClientRect(), o = old?.parts.get(p.dataset.m);
      if (!q.width) continue;
      if (!o || !WALK.has(p.dataset.m)) { add(p, [{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0' }], { delay: cards ? 250 : 330, duration: 360, easing: 'cubic-bezier(.2, .7, .2, 1)' }); continue; }
      const k = p.dataset.m === 'av' ? o.w / q.width : o.size / parseFloat(getComputedStyle(p).fontSize);
      p.style.transformOrigin = '0 0';
      add(p, [{ transform: `translate(${o.x - q.left}px, ${o.y - q.top}px) scale(${k})` }, { transform: 'none' }]);
    }
    for (const f of el.querySelectorAll('[data-f]')) add(f, [{ opacity: 0 }, { opacity: 1 }], { delay: 290, duration: 320, easing: 'ease-out' });
  }
  box.querySelectorAll(':scope > :not(.mf-ghost) thead, :scope > .pick-line').forEach((x) => add(x, [{ opacity: 0 }, { opacity: 1 }], { delay: 260, duration: 340, easing: 'ease-out' }));
  const more = box.querySelector(':scope > [data-more]');
  if (more && more0) add(more, [{ translate: `0 ${more0.top - more.getBoundingClientRect().top}px` }, { translate: '0 0' }]);
  if (h1 !== h0) add(box, [{ height: `${h0}px` }, { height: `${h1}px` }]);
  const mine = stop = () => { if (stop === mine) stop = null; clearTimeout(end); runs.forEach((a) => a.cancel()); layer.remove(); ghost.remove(); box.classList.remove('is-morphing', 'to-cards', 'to-table'); box.querySelectorAll('[data-m]').forEach((p) => { p.style.transformOrigin = ''; }); };
  const end = setTimeout(mine, TIME + 190);
}
