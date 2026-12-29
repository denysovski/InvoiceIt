// The wireframe of a section, made from the section itself: a plate for every card and a bar for every line of text, button and
// picture, exactly where the real one is. It holds the place the first time a section is opened, then the content comes in over it.
import { reduceMotion } from './ui.js?v=54';
const seen = new Set();
const PLATE = '.card, .cl-add, .empty, .tbl-wrap, .set-pane, fieldset', LEAF = 'svg, img, canvas, input, select, textarea, button, a.btn, .pill';
export function wires(view, key, hold = 380) {
  if (!view || seen.has(key) || reduceMotion()) return;
  seen.add(key);
  const o = view.getBoundingClientRect(), W = document.createElement('div'), near = (r) => r.width > 3 && r.height > 3 && r.top < innerHeight + 80 && r.bottom > 0;
  W.className = 'wires'; W.setAttribute('aria-hidden', 'true');
  const add = (r, cls, radius) => { const i = document.createElement('i'); if (cls) i.className = cls; i.style.cssText = `left:${r.left - o.left}px;top:${r.top - o.top}px;width:${r.width}px;height:${r.height}px;${radius ? `border-radius:${radius};` : ''}`; W.append(i); };
  view.querySelectorAll(PLATE).forEach((e) => { const r = e.getBoundingClientRect(); if (near(r) && !e.parentElement.closest(PLATE)) add(r, 'w-box', getComputedStyle(e).borderRadius); });
  let n = 0;
  const walk = document.createTreeWalker(view, NodeFilter.SHOW_ELEMENT, { acceptNode: (e) => (e.matches('.sr, [hidden], option, .cl-glass') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  for (let e = walk.nextNode(); e && n < 220; e = walk.nextNode()) {
    if (e.closest('button, a.btn, svg') !== null && !e.matches('button, a.btn, svg')) continue;
    if (e.parentElement.closest('button, a.btn, svg')) continue;
    if (e.matches(LEAF)) { const r = e.getBoundingClientRect(); if (near(r) && r.width < o.width) { add(r, e.matches('button, a.btn') ? 'w-btn' : '', e.matches('input, select, textarea') ? getComputedStyle(e).borderRadius : ''); n++; } continue; }
    // a line of text: as long as the words, a little lower than the line
    for (const t of e.childNodes) {
      if (t.nodeType !== 3 || !t.data.trim()) continue;
      const g = document.createRange(); g.selectNodeContents(t);
      for (const r of g.getClientRects()) if (near(r)) { const h = r.height * 0.58; add({ left: r.left, top: r.top + (r.height - h) / 2, width: r.width, height: h }); n++; }
    }
  }
  if (!n) return;
  view.append(W); view.classList.add('is-wired', 'no-in');
  setTimeout(() => {
    [...view.children].forEach((c, k) => c.style.setProperty('--k', k));
    view.classList.remove('is-wired'); view.classList.add('is-coming'); W.classList.add('out');
    setTimeout(() => { W.remove(); view.classList.remove('is-coming'); }, 900);
  }, hold);
}
