// A quiet field of orange hexagons on a canvas. Those near the pointer light up and fade out again behind it.
// It draws only while something changes, and once more when the size does.
const R = 26, REACH = 190; // size of one hexagon and how far the light reaches, in px
export function hexField(host) {
  if (!host) return;
  const cv = document.createElement('canvas');
  cv.className = 'hexes';
  cv.setAttribute('aria-hidden', 'true');
  host.prepend(cv);
  const c = cv.getContext('2d');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const w = Math.sqrt(3) * R, h = 1.5 * R;
  let cells = [], W = 0, H = 0, still = null, mx = -1e4, my = -1e4, raf = 0;
  const shape = (k, r) => { const p = new Path2D(); for (let i = 0; i < 6; i++) { const a = (Math.PI / 3) * i + Math.PI / 6; p[i ? 'lineTo' : 'moveTo'](k.x + r * Math.cos(a), k.y + r * Math.sin(a)); } p.closePath(); return p; };
  const draw = () => {
    c.clearRect(0, 0, W, H);
    c.lineWidth = 1;
    c.strokeStyle = 'rgba(232, 97, 42, .13)';
    c.stroke(still);
    for (const k of cells) {
      if (k.v < 0.01) continue;
      c.fillStyle = `rgba(232, 97, 42, ${(k.v * 0.2).toFixed(3)})`;
      c.fill(k.p);
      c.strokeStyle = `rgba(255, 150, 95, ${(k.v * 0.95).toFixed(3)})`;
      c.lineWidth = 1 + k.v * 0.6;
      c.stroke(k.p);
    }
  };
  const step = () => {
    let busy = false;
    for (const k of cells) {
      const d = Math.hypot(k.x - mx, k.y - my), to = d < REACH ? (1 - d / REACH) ** 1.6 : 0;
      // quick to light up, slow to fade
      k.v += (to - k.v) * (calm ? 1 : to > k.v ? 0.2 : 0.045);
      if (Math.abs(to - k.v) > 0.004) busy = true; else k.v = to;
    }
    draw();
    raf = busy ? requestAnimationFrame(step) : 0;
  };
  const wake = () => { if (!raf) raf = requestAnimationFrame(step); };
  const size = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = host.clientWidth; H = host.clientHeight;
    if (!W || !H) return;
    cv.width = W * dpr; cv.height = H * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    cells = []; still = new Path2D();
    for (let j = 0, y = 0; y < H + R; j++, y += h) for (let x = j % 2 ? w / 2 : 0; x < W + w; x += w) { const k = { x, y, v: 0 }; k.p = shape(k, R - 2.5); still.addPath(k.p); cells.push(k); }
    draw();
  };
  new ResizeObserver(size).observe(host);
  const at = (e) => { const b = host.getBoundingClientRect(); mx = e.clientX - b.left; my = e.clientY - b.top; wake(); };
  host.addEventListener('pointermove', at, { passive: true });
  host.addEventListener('pointerdown', at, { passive: true });
  const off = () => { mx = my = -1e4; wake(); };
  host.addEventListener('pointerleave', off);
  host.addEventListener('pointerup', (e) => { if (e.pointerType !== 'mouse') off(); });
}
