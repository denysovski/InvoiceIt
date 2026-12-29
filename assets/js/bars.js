// Our own scrollbars, the same in every browser. They float over the content and take no width, so nothing moves
// when a page or a panel becomes long enough to scroll. The page keeps one; a panel shows its own while the pointer
// is over it or it is being scrolled.
const root = document.documentElement;
const page = () => document.scrollingElement || root;

function makeBar(axis) {
  const bar = document.createElement('div');
  bar.className = `bar-own bar-own--${axis}`;
  bar.setAttribute('aria-hidden', 'true');
  bar.append(document.createElement('i'));
  const y = axis === 'y';
  let el = null;
  const m = () => (y ? { size: el.clientHeight, full: el.scrollHeight, at: el.scrollTop } : { size: el.clientWidth, full: el.scrollWidth, at: el.scrollLeft });
  const draw = () => {
    if (!el || !el.isConnected) { el = null; bar.classList.remove('on'); return; }
    const { size, full, at } = m();
    if (full - size < 2) { bar.classList.remove('on'); return; }
    const isPage = el === page();
    const r = isPage ? { left: 0, top: 0, right: root.clientWidth, bottom: innerHeight } : el.getBoundingClientRect();
    // clear of rounded corners
    const inset = isPage ? 4 : Math.max(6, Math.min(26, parseFloat(getComputedStyle(el).borderTopRightRadius) || 0));
    const len = (y ? r.bottom - r.top : r.right - r.left) - inset * 2;
    const thumb = Math.max(32, (size / full) * len);
    bar.style.cssText = y ? `left:${r.right - 12}px;top:${r.top + inset}px;height:${len}px` : `left:${r.left + inset}px;top:${r.bottom - 12}px;width:${len}px`;
    const shift = (at / (full - size)) * (len - thumb);
    bar.firstChild.style.cssText = y ? `height:${thumb}px;transform:translateY(${shift}px)` : `width:${thumb}px;transform:translateX(${shift}px)`;
    bar.classList.add('on');
  };
  bar.addEventListener('pointerdown', (e) => {
    if (!el || e.button) return;
    e.preventDefault(); e.stopPropagation();
    const { size, full } = m(), box = bar.getBoundingClientRect(), th = bar.firstChild.getBoundingClientRect();
    const len = y ? box.height : box.width, thumb = y ? th.height : th.width, p0 = y ? box.top : box.left;
    const pos = (v) => (y ? v.clientY : v.clientX);
    const inThumb = pos(e) >= (y ? th.top : th.left) && pos(e) <= (y ? th.bottom : th.right);
    const grab = inThumb ? pos(e) - (y ? th.top : th.left) : thumb / 2;
    const go = (v) => { const to = ((pos(v) - p0 - grab) / (len - thumb)) * (full - size); el.scrollTo({ [y ? 'top' : 'left']: to, behavior: 'instant' }); };
    if (!inThumb) go(e);
    bar.classList.add('drag');
    bar.setPointerCapture(e.pointerId);
    bar.addEventListener('pointermove', go);
    const end = () => { bar.classList.remove('drag'); bar.removeEventListener('pointermove', go); };
    bar.addEventListener('pointerup', end, { once: true });
    bar.addEventListener('pointercancel', end, { once: true });
  });
  return { bar, draw, get el() { return el; }, set(next) { el = next; if (el) { const host = el.closest?.('dialog[open]') || document.body; if (bar.parentNode !== host) host.append(bar); } draw(); } };
}

export function ownScrollbars() {
  if (root.classList.contains('own-bars') || !matchMedia('(pointer: fine)').matches) return;
  root.classList.add('own-bars');
  const main = makeBar('y'), py = makeBar('y'), px = makeBar('x');
  main.bar.classList.add('bar-own--page');
  main.set(page());
  let raf = 0;
  const all = () => { raf ||= requestAnimationFrame(() => { raf = 0; main.draw(); py.draw(); px.draw(); }); };
  const scrollable = (n) => {
    for (let e = n; e && e !== document.body && e !== root; e = e.parentElement) {
      const dy = e.scrollHeight - e.clientHeight > 1, dx = e.scrollWidth - e.clientWidth > 1;
      if (!dy && !dx) continue;
      const s = getComputedStyle(e);
      if ((dy && /auto|scroll/.test(s.overflowY)) || (dx && /auto|scroll/.test(s.overflowX))) return e;
    }
    return null;
  };
  const show = (e) => { if (py.el !== e) { py.set(e); px.set(e); } else all(); };
  document.addEventListener('pointerover', (e) => { if (!e.target.closest?.('.bar-own') && !document.querySelector('.bar-own.drag')) show(scrollable(e.target)); }, { passive: true });
  addEventListener('scroll', (e) => { if (e.target instanceof Element && e.target !== root && scrollable(e.target) === e.target) show(e.target); all(); }, { capture: true, passive: true });
  addEventListener('resize', all);
  new ResizeObserver(all).observe(document.body);
  new MutationObserver(all).observe(document.body, { childList: true, subtree: true });
}
