"""Makes the still picture of the hero glow (first frame of assets/js/grain-bg.js) and writes it into assets/css/site.css.
Run it after changing the shader:  python3 tests/serve.py 8811 &  python3 tools/poster.py http://127.0.0.1:8811/"""
import base64, io, re, sys
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8811/'
SHOT = """async ([w, h]) => {
  const m = await import('./assets/js/grain-bg.js');
  const c = document.createElement('canvas');
  c.style.cssText = `position:fixed;left:0;top:0;width:${w * 2}px;height:${h * 2}px`;
  document.body.append(c);
  const get = c.getContext.bind(c);
  c.getContext = (t, o) => get(t, { ...o, preserveDrawingBuffer: true });
  m.grainBackground(c);
  while (!c.classList.contains('on')) await new Promise((r) => setTimeout(r, 5));
  return c.toDataURL('image/png');
}"""
css = open('assets/css/site.css').read()
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    for name, vw, size in (('wide', 1440, (840, 440)), ('tall', 390, (280, 420))):
        pg = b.new_page(viewport={'width': vw, 'height': 900}, reduced_motion='reduce')
        pg.goto(BASE)
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate(SHOT, list(size)).split(',')[1]))).convert('RGB')
        out = io.BytesIO(); im.filter(ImageFilter.MedianFilter(3)).save(out, 'WEBP', quality=62, method=6)
        data = base64.b64encode(out.getvalue()).decode()
        css, n = re.subn(r'(--glow-%s: url\()[^)]*\)' % name, lambda m: m[1] + 'data:image/webp;base64,' + data + ')', css)
        print(name, im.size, len(data), 'written' if n else 'missing in site.css')
        im.save(f'/tmp/poster-{name}.png')
    b.close()
open('assets/css/site.css', 'w').write(css)
