// Puts the version of the page on every script it loads, so a browser never mixes a new file with an old one from its cache.
// Run on the built site only: node tools/stamp.mjs _site
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
const root = process.argv[2], v = readFileSync(join(root, 'app/index.html'), 'utf8').match(/app\.js\?v=(\d+)/)[1];
let n = 0;
const edit = (f, re) => { const s = readFileSync(f, 'utf8'), o = s.replace(re, (m, a, b) => { n++; return `${a}?v=${v}${b}`; }); if (o !== s) writeFileSync(f, o); };
for (const f of readdirSync(join(root, 'assets/js'))) if (f.endsWith('.js')) edit(join(root, 'assets/js', f), /((?:from|import)\s*\(?\s*['"]\.\/[\w/-]+\.m?js)(['"])/g);
for (const f of ['index.html', ...readdirSync(root, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name + '/index.html')]) { try { edit(join(root, f), /(rel="modulepreload" href="[\w./-]+\.m?js)(")/g); } catch { /* a folder without a page */ } }
console.log(`stamped ${n} links with v=${v}`);
