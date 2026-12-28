// Builds the icon sprite from Google's Material Symbols (Rounded, weight 400, filled, Apache-2.0)
// and puts the same drawings into the pages that carry their own copy.
// The arrow is InvoiceIt's own shape. Usage: node tools/icons.mjs <path to @material-symbols/svg-400>
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
const root = process.argv[2] || '/tmp/npmv/node_modules/@material-symbols/svg-400';
const map = {
  overview: 'widgets', cards: 'grid_view', library: 'auto_awesome_mosaic', editor: 'edit_square', invoices: 'request_quote', clients: 'group', bookmark: 'bookmarks',
  user: 'person', panel: 'side_navigation', menu: 'menu', plus: 'add', x: 'close', check: 'check', alert: 'error', dots: 'more_horiz',
  download: 'download', copy: 'content_copy', trash: 'delete', search: 'search', chev: 'keyboard_arrow_down', calendar: 'calendar_month', upload: 'upload', shuffle: 'shuffle', image: 'image', palette: 'palette',
  minus: 'remove', logout: 'logout', home: 'home', eye: 'visibility', up: 'trending_up', down: 'trending_down', clock: 'schedule',
  bank: 'account_balance', list: 'list', shield: 'verified_user', send: 'send', mail: 'mail', qr: 'qr_code_2', bolt: 'bolt', info: 'info', settings: 'settings', globe: 'language', chat: 'chat', cloud: 'cloud_upload', link: 'link', share: 'share', print: 'print', pdf: 'picture_as_pdf', form: 'contract', forum: 'forum', drive: 'add_to_drive', inbox: 'inbox', sms: 'sms', call: 'call', camera: 'photo_camera', like: 'thumb_up', tag: 'tag', code: 'code', pin: 'location_on', history: 'history', bell: 'notifications', cancel: 'cancel', id: 'id_card', rows: 'table_rows', storage: 'database', plan: 'workspace_premium',
};
let out = '<svg width="0" height="0" style="position:absolute" aria-hidden="true">\n';
out += '  <symbol id="i-arrow" viewBox="0 0 24 24"><path d="M4.4 3.2c-1-.45-1.95.66-1.33 1.55L7.75 12l-4.68 7.25c-.62.9.33 2 1.33 1.55l16.2-7.6c.95-.45.95-1.95 0-2.4z"/></symbol>\n';
out += '  <symbol id="i-back" viewBox="0 0 24 24"><path transform="rotate(180 12 12)" d="M4.4 3.2c-1-.45-1.95.66-1.33 1.55L7.75 12l-4.68 7.25c-.62.9.33 2 1.33 1.55l16.2-7.6c.95-.45.95-1.95 0-2.4z"/></symbol>\n';
for (const [id, name] of Object.entries(map)) {
  const full = `${root}/rounded/${name}-fill.svg`, svg = readFileSync(existsSync(full) ? full : `${root}/rounded/${name}.svg`, 'utf8');
  const d = [...svg.matchAll(/<path d="([^"]+)"/g)].map((m) => `<path d="${m[1]}"/>`).join('');
  out += `  <symbol id="i-${id}" viewBox="0 -960 960 960">${d}</symbol>\n`;
}
out += '</svg>';
writeFileSync('assets/icons/sprite.html', out);
console.log('icons:', Object.keys(map).length + 2);

const made = Object.fromEntries([...out.matchAll(/ {2}<symbol id="(i-[a-z]+)"[^\n]*\n/g)].map((m) => [m[1], m[0]]));
for (const page of ['app/index.html', 'index.html']) {
  let html = readFileSync(page, 'utf8').replace(/ {2}<symbol id="(i-[a-z]+)"[^\n]*\n/g, (m, id) => made[id] || m);
  if (page.startsWith('app/')) for (const [id, line] of Object.entries(made)) if (!html.includes(`id="${id}"`)) html = html.replace('  <symbol id="i-pin"', `${line}  <symbol id="i-pin"`);
  writeFileSync(page, html);
}
