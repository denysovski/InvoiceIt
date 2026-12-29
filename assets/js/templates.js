// The five invoice designs. Each one turns an invoice object into one A4 sheet (794 × 1123 px, which is
// 210 × 297 mm at 96 dpi). Styles live in assets/css/invoice.css under the sheet's template class.
import qrcode from './vendor/qrcode.mjs?v=54';
import { blankInvoice, totals, money, plainNumber, fmtDate, groupIban, czIban, spayd, esc, num } from './invoice.js?v=54';

export const TEMPLATES = [
  { id: 'studio', name: 'Studio', tone: 'dark' },
  { id: 'paper', name: 'Paper', tone: 'light' },
  { id: 'midsheet', name: 'Mid sheet', tone: 'dark' },
  { id: 'services', name: 'Services', tone: 'dark' },
  { id: 'wave', name: 'Wave', tone: 'dark' },
];

// Words printed on the invoice itself, in the invoice's own language (which can differ from the app's).
export const DOC = {
  en: {
    invoice: 'Invoice', taxInvoice: 'Invoice', proforma: 'Proforma invoice', from: 'From', to: 'Bill to', supplier: 'Supplier', client: 'Client',
    number: 'Invoice no.', issued: 'Issued', taxable: 'Date of taxable supply', due: 'Due', terms: 'Terms', description: 'Description', services: 'Services',
    qty: 'Qty', price: 'Price', unitPrice: 'Unit price', amount: 'Amount', total: 'Total', subtotal: 'Subtotal', vat: 'VAT', base: 'Base', toPay: 'Total due',
    payment: 'Payment', account: 'Account', iban: 'IBAN', swift: 'SWIFT', vs: 'Variable symbol', ks: 'Constant symbol', method: 'Method',
    transfer: 'Bank transfer', cash: 'Cash', card: 'Card', ico: 'Company ID', dic: 'VAT ID', nonPayer: 'Not a VAT payer.',
    reverse: 'Reverse charge: VAT to be accounted for by the customer (daň odvede zákazník).', note: 'Notes', scan: 'Scan to pay',
    days: (n) => `${n} days`, issuedBy: 'Issued by', page: 'Page',
  },
  cs: {
    invoice: 'Faktura', taxInvoice: 'Faktura – daňový doklad', proforma: 'Proforma faktura', from: 'Dodavatel', to: 'Odběratel', supplier: 'Dodavatel', client: 'Odběratel',
    number: 'Číslo faktury', issued: 'Vystaveno', taxable: 'Datum uskutečnění plnění', due: 'Splatnost', terms: 'Podmínky', description: 'Popis', services: 'Služby',
    qty: 'Množ.', price: 'Cena', unitPrice: 'Cena za jedn.', amount: 'Částka', total: 'Celkem', subtotal: 'Mezisoučet', vat: 'DPH', base: 'Základ', toPay: 'K úhradě',
    payment: 'Platba', account: 'Číslo účtu', iban: 'IBAN', swift: 'SWIFT', vs: 'Variabilní symbol', ks: 'Konstantní symbol', method: 'Způsob úhrady',
    transfer: 'Převodem', cash: 'Hotově', card: 'Kartou', ico: 'IČO', dic: 'DIČ', nonPayer: 'Nejsem plátce DPH.',
    reverse: 'Daň odvede zákazník (přenesení daňové povinnosti).', note: 'Poznámka', scan: 'QR Platba',
    days: (n) => `${n} dní`, issuedBy: 'Vystavil', page: 'Strana',
  },
};

// The SVG of a QR code, drawn as one path so it stays sharp in print.
export function qrSvg(text, cls = '') {
  if (!text) return '';
  const q = qrcode(0, 'M');
  q.addData(text);
  q.make();
  const n = q.getModuleCount();
  let d = '';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) d += `M${c} ${r}h1v1h-1z`;
  return `<svg class="${cls}" viewBox="-2 -2 ${n + 4} ${n + 4}" role="img" aria-label="QR Platba" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${n + 4}" height="${n + 4}" fill="#fff"/><path d="${d}" fill="#111"/></svg>`;
}

function prep(inv) {
  const L = DOC[inv.lang] || DOC.en;
  const t = totals(inv);
  const s = inv.supplier, c = inv.client, p = inv.payment;
  const m = (n) => money(n, inv.currency, inv.lang);
  const has = (v) => String(v ?? '').trim() !== '';
  const party = (x) => {
    const lines = [];
    if (has(x.street)) lines.push(esc(x.street));
    // the state belongs in the address line only in the US, Canada and Australia: Austin, Texas 78701
    const city = has(x.region) && /^(us|usa|united states.*|spojené státy.*|canada|kanada|australia|austrálie)$/i.test(String(x.country).trim()) ? `${[x.city, x.region].filter(has).join(', ')} ${x.zip}`.trim() : [x.zip, x.city].filter(has).join(' ');
    if (city) lines.push(esc(city));
    if (has(x.country)) lines.push(esc(x.country));
    if (has(x.ico)) lines.push(`${L.ico}: ${esc(x.ico)}`);
    if (has(x.dic)) lines.push(`${L.dic}: ${esc(x.dic)}`);
    if (has(x.email)) lines.push(esc(x.email));
    if (has(x.phone)) lines.push(esc(x.phone));
    return lines;
  };
  const title = inv.type === 'proforma' ? L.proforma : (s.vat === 'payer' ? L.taxInvoice : L.invoice);
  const iban = has(p.iban) ? groupIban(p.iban) : groupIban(czIban(p.account));
  const payLines = [];
  payLines.push([L.method, L[p.method] || L.transfer]);
  if (p.method === 'transfer') {
    payLines.push([L.account, esc(p.account)]);
    if (iban) payLines.push([L.iban, esc(iban)]);
    if (has(p.swift)) payLines.push([L.swift, esc(p.swift)]);
  }
  payLines.push([L.vs, esc(p.vs)]);
  if (has(p.ks)) payLines.push([L.ks, esc(p.ks)]);
  const legal = [];
  if (inv.reverse) legal.push(L.reverse);
  else if (s.vat !== 'payer') legal.push(L.nonPayer);
  if (has(s.registry)) legal.push(esc(s.registry));
  const rows = t.rows.filter((r, i) => has(r.desc) || num(r.qty) || num(r.price) || i === 0);
  const qr = p.qr && p.method === 'transfer' ? qrSvg(spayd(inv), 'inv-qr') : '';
  const dueDays = inv.dates.issued && inv.dates.due ? Math.round((new Date(inv.dates.due) - new Date(inv.dates.issued)) / 864e5) : null;
  return {
    L, t, s, c, p, m, has, title, qr, legal, rows,
    sName: esc(s.name), cName: esc(c.name), num: esc(inv.number),
    sLines: party(s), cLines: party(c), payLines,
    issued: fmtDate(inv.dates.issued, inv.lang), due: fmtDate(inv.dates.due, inv.lang),
    taxable: s.vat === 'payer' ? fmtDate(inv.dates.taxable || inv.dates.issued, inv.lang) : '',
    terms: dueDays != null && dueDays >= 0 ? L.days(dueDays) : '',
    note: esc(inv.note).replace(/\n/g, '<br>'),
    qty: (r) => (has(r.qty) ? plainNumber(num(r.qty), inv.lang) + (has(r.unit) ? ' ' + esc(r.unit) : '') : ''),
    price: (r) => (has(r.price) ? m(num(r.price)) : ''),
    amount: (r) => (has(r.qty) || has(r.price) ? m(r.base) : ''),
    logo: inv.logo ? `<img class="inv-logo" src="${esc(inv.logo)}" alt="">` : '',
    sign: inv.signature ? `<img class="inv-sign" src="${esc(inv.signature)}" alt="">` : '',
  };
}

const kv = (pairs, cls = 'inv-kv') => `<dl class="${cls}">${pairs.map(([k, v]) => `<div><dt>${k}</dt><dd>${v || ''}</dd></div>`).join('')}</dl>`;
const br = (v) => (v ? `[${v}]` : '');
const lines = (arr) => arr.map((l) => `<span>${l}</span>`).join('');

function totalsBlock(d, cls = 'inv-totals') {
  const { L, t, m } = d;
  const rows = [[L.subtotal, m(t.base)]];
  for (const s of t.summary) rows.push([`${L.vat} ${s.rate} %`, m(s.tax)]);
  return `<dl class="${cls}">${rows.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}<div class="inv-grand"><dt>${L.toPay}</dt><dd>${m(t.total)}</dd></div></dl>`;
}

function vatTable(d) {
  const { L, t, m } = d;
  if (!t.summary.length) return '';
  return `<table class="inv-vat"><thead><tr><th>${L.vat}</th><th>${L.base}</th><th>${L.vat}</th></tr></thead><tbody>${t.summary.map((s) => `<tr><td>${s.rate} %</td><td>${m(s.base)}</td><td>${m(s.tax)}</td></tr>`).join('')}</tbody></table>`;
}

function itemsTable(d, head = true, vatCol = d.t.payer) {
  const { L, rows } = d;
  return `<table class="inv-items">${head ? `<thead><tr><th class="d">${L.description}</th><th>${L.qty}</th><th>${L.unitPrice}</th>${vatCol ? `<th>${L.vat}</th>` : ''}<th>${L.amount}</th></tr></thead>` : ''}<tbody>${rows.map((r) => `<tr><td class="d">${esc(r.desc)}</td><td>${d.qty(r)}</td><td>${d.price(r)}</td>${vatCol ? `<td>${d.has(r.desc) || num(r.price) ? `${num(r.vat)} %` : ''}</td>` : ''}<td>${d.amount(r)}</td></tr>`).join('')}</tbody></table>`;
}

const dates = (d) => [[d.L.issued, d.issued], ...(d.taxable ? [[d.L.taxable, d.taxable]] : []), [d.L.due, d.due]];

const RENDER = {
  studio: (d) => `
    <header class="st-head">
      <p class="st-name">${br(d.sName)}</p>
      <div class="st-meta">
        <p><span>${br(d.issued)}</span><span>${br(d.cName)}</span></p>
        <p><span>${br(d.num && '#' + d.num)}</span><span>${br(d.due && d.L.due + ': ' + d.due)}</span></p>
        <p class="st-doc">${d.title}</p>
      </div>
    </header>
    <section class="st-parties">
      <div><p class="inv-h">${d.L.from}</p><b>${d.sName}</b>${lines(d.sLines)}</div>
      <div><p class="inv-h">${d.L.to}</p><b>${d.cName}</b>${lines(d.cLines)}</div>
      <div>${kv(dates(d))}</div>
    </section>
    ${itemsTable(d)}
    <div class="inv-grow"></div>
    <div class="st-sum">${vatTable(d)}${totalsBlock(d)}</div>
    <section class="st-pay">
      <div><p class="st-big">${d.L.payment}</p>${kv(d.payLines, 'inv-kv st-up')}</div>
      <div class="st-qr">${d.qr}</div>
      <div class="st-terms">${d.note ? `<p class="inv-h">${d.L.note}</p><p>${d.note}</p>` : ''}${d.legal.map((l) => `<p>${l}</p>`).join('')}${d.sign}</div>
    </section>
    <footer class="st-foot"><span>${br(d.sName)}</span><span>${br(esc([d.s.zip, d.s.city].filter(Boolean).join(' ')))}</span><span>${br(d.s.ico ? d.L.ico + ' ' + esc(d.s.ico) : '')}</span><span>${br(esc(d.s.email))}</span></footer>`,

  paper: (d) => `
    <header class="pp-head"><p class="pp-title">${d.title}</p><p class="pp-num">${d.num}</p></header>
    <section class="pp-parties">
      <div><p class="inv-h">${d.L.from}</p><b>${d.sName}</b>${lines(d.sLines)}</div>
      <div><p class="inv-h">${d.L.to}</p><b>${d.cName}</b>${lines(d.cLines)}</div>
      <div>${d.logo}</div>
    </section>
    <section class="pp-parties pp-second">
      <div><p class="inv-h">${d.L.issued}</p>${kv(dates(d))}</div>
      <div><p class="inv-h">${d.L.payment}</p>${kv(d.payLines)}</div>
      <div class="pp-qr">${d.qr}</div>
    </section>
    <div class="inv-grow"></div>
    ${itemsTable(d)}
    <div class="pp-sum">${vatTable(d)}${totalsBlock(d)}</div>
    <footer class="pp-foot"><div class="pp-legal">${d.note ? `<p>${d.note}</p>` : ''}${d.legal.map((l) => `<p>${l}</p>`).join('')}</div>${d.sign}</footer>`,

  midsheet: (d) => `
    <header class="ms-head">
      <div>${d.logo || `<b>${d.sName}</b>`}</div>
      <div><p class="inv-h">${d.L.from}</p><b>${d.sName}</b>${lines(d.sLines)}</div>
      <div><p class="inv-h">${d.L.to}</p><b>${d.cName}</b>${lines(d.cLines)}${kv([[d.L.number, d.num], ...dates(d), [d.L.terms, d.terms]], 'inv-kv ms-meta')}</div>
    </header>
    <div class="inv-grow"></div>
    <p class="ms-title${d.title.length > 12 ? ' is-long' : ''}">${d.title} ${d.num}</p>
    ${itemsTable(d, false)}
    <div class="ms-sum">${vatTable(d)}${totalsBlock(d)}</div>
    <div class="inv-grow"></div>
    <footer class="ms-foot">
      <div>${kv(d.payLines)}</div>
      <div class="ms-legal">${d.note ? `<p>${d.note}</p>` : ''}${d.legal.map((l) => `<p>${l}</p>`).join('')}</div>
      <div class="ms-qr">${d.qr}</div>
    </footer>`,

  services: (d) => `
    <div class="inv-grow"></div>
    <header class="sv-head">
      <p class="sv-title">${br(d.sName)} ${d.title}</p>
      <div class="sv-meta"><p><span>${br(d.issued)}</span><span>${br(d.cName)}</span></p><p>${d.due ? `[${d.L.due}] ${d.due}` : ''}</p></div>
    </header>
    <section class="sv-parties">
      <div><p class="inv-h">${d.L.from}</p>${lines(d.sLines)}</div>
      <div><p class="inv-h">${d.L.to}</p>${lines(d.cLines)}</div>
    </section>
    <p class="sv-big">${d.L.services}</p>
    ${itemsTable(d, false)}
    <div class="sv-sum">${vatTable(d)}${totalsBlock(d)}</div>
    <p class="sv-num">${d.num ? '#' + d.num : ''}</p>
    <footer class="sv-foot">
      <div><p class="inv-h">${d.L.payment}</p>${kv(d.payLines)}</div>
      <div><p class="inv-h">${d.L.terms}</p>${d.legal.map((l) => `<p>${l}</p>`).join('')}</div>
      <div>${d.note ? `<p>${d.note}</p>` : ''}<div class="sv-qr">${d.qr}</div></div>
    </footer>`,

  wave: (d) => `
    <div class="wv-card">
      <div class="wv-arc" aria-hidden="true"></div>
      <div class="wv-body">
        <div class="wv-top"><p class="wv-brand">${d.logo || d.sName}</p><p class="wv-no">${d.num}</p></div>
        <p class="wv-title${d.title.length > 12 ? ' is-long' : ''}">${d.title}</p>
        <section class="wv-parties">
          <div><p class="inv-h">${d.L.from}</p><b>${d.sName}</b>${lines(d.sLines)}</div>
          <div><p class="inv-h">${d.L.to}</p><b>${d.cName}</b>${lines(d.cLines)}</div>
          <div>${kv(dates(d))}</div>
        </section>
        ${itemsTable(d)}
        <div class="wv-sum">${vatTable(d)}${totalsBlock(d)}</div>
        <section class="wv-pay"><div>${kv(d.payLines)}</div><div class="wv-legal">${d.note ? `<p>${d.note}</p>` : ''}${d.legal.map((l) => `<p>${l}</p>`).join('')}</div><div class="wv-qr">${d.qr}</div></section>
      </div>
    </div>
    <p class="wv-mark">${d.sName}</p>`,
};

export function renderInvoice(inv) {
  const full = blankInvoice({ ...inv });
  for (const k of ['supplier', 'client', 'dates', 'payment']) full[k] = { ...blankInvoice()[k], ...(inv[k] || {}) };
  if (!Array.isArray(full.items) || !full.items.length) full.items = blankInvoice().items;
  const id = RENDER[full.template] ? full.template : 'studio';
  const d = prep(full);
  const accent = /^#[0-9a-f]{3,8}$/i.test(full.accent) ? full.accent : '#ff7a45';
  return `<article class="inv-sheet inv-${id}${d.t.payer ? ' is-payer' : ''}" style="--acc:${accent}" lang="${full.lang === 'cs' ? 'cs' : 'en'}">${RENDER[id](d)}</article>`;
}

// Sample content for the library previews. Names, numbers and bank details are invented; the account
// number passes the check digit so the QR code shows how a real one looks.
export function sampleInvoice(template, lang = 'en') {
  const cs = lang === 'cs';
  const accents = { studio: '#ff7a45', paper: '#e8401c', midsheet: '#ff7a45', services: '#ff8b76', wave: '#3b6dff' };
  return blankInvoice({
    template, lang, accent: accents[template] || '#ff7a45', number: '2026047', currency: 'CZK',
    supplier: { name: 'Halvar Studio', ico: '12345679', dic: '', street: cs ? 'Dlouhá 14' : '14 Dlouhá', city: cs ? 'Praha 1' : 'Prague 1', zip: '110 00', country: cs ? 'Česká republika' : 'Czech Republic', email: 'hello@halvar.studio', phone: '', web: '', registry: cs ? 'Fyzická osoba zapsaná v živnostenském rejstříku.' : 'Sole trader registered in the Trade Register.', vat: 'non' },
    client: { name: 'Fernhill Digital s.r.o.', ico: '27082440', dic: 'CZ27082440', street: cs ? 'Údolní 8' : '8 Údolní', city: 'Brno', zip: '602 00', country: '', email: '' },
    dates: { issued: '2026-12-01', taxable: '', due: '2026-12-15' },
    payment: { method: 'transfer', account: '19-2000145399/0800', bank: '', iban: '', swift: '', vs: '2026047', ks: '', qr: true },
    items: cs
      ? [{ desc: 'Vizuální identita', qty: 1, unit: '', price: 38000, vat: 21 }, { desc: 'Návrh webu, 6 stránek', qty: 1, unit: '', price: 52000, vat: 21 }, { desc: 'Frontend vývoj', qty: 40, unit: 'h', price: 1200, vat: 21 }]
      : [{ desc: 'Visual identity', qty: 1, unit: '', price: 38000, vat: 21 }, { desc: 'Website design, 6 pages', qty: 1, unit: '', price: 52000, vat: 21 }, { desc: 'Frontend development', qty: 40, unit: 'h', price: 1200, vat: 21 }],
    note: cs ? 'Děkujeme za spolupráci.' : 'Thank you for the work together.',
  });
}
