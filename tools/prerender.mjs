// Writes the English text into every [data-i18n] element of the static pages, so the HTML reads well
// before any script runs (search engines, link previews, no-JS). Run: node tools/prerender.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { STR } from '../assets/js/i18n.js';

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const files = ['index.html', '404.html', 'privacy/index.html', 'terms/index.html', 'memberships/index.html', 'app/index.html'];
let n = 0;
for (const f of files) {
  const src = readFileSync(f, 'utf8');
  const out = src.replace(/(<([a-z0-9]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>)([^<]*)(<\/\2>)/g, (m, open, tag, key, inner, close) => {
    const v = STR.en[key];
    if (typeof v !== 'string') { console.warn(`${f}: missing key ${key}`); return m; }
    n++;
    return open + esc(v) + close;
  });
  writeFileSync(f, out);
}
console.log(`prerendered ${n} strings`);
