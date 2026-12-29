// The "Fill" step of the tour: three pieces of the real form, joined by lines to the invoice they fill.
// Each piece plays its part when the slide comes in: the client is picked, the items are typed, the payment is set.
import { sampleInvoice } from './templates.js?v=54';
import { totals, money } from './invoice.js?v=54';
import { sheetFrame, reduceMotion } from './ui.js?v=54';

const ic = (n) => `<svg class="icon" aria-hidden="true"><use href="#i-${n}"/></svg>`;
export function fillSlide(el, lang) {
  if (!el) return;
  const T = (en, cs) => (lang === 'cs' ? cs : en), inv = sampleInvoice('paper', lang), sum = money(totals(inv).total, inv.currency, lang);
  const field = (label, value, ok) => `<span class="fl-f"><small>${label}</small><span><i>${value}</i>${ok ? ic('check') : ''}</span></span>`;
  const head = (icon, title) => `<p class="fl-h"><i>${ic(icon)}</i>${title}</p>`;
  el.innerHTML = `<svg class="fl-lines">${'<path pathLength="1"/><circle r="4"/><circle r="4"/>'.repeat(3)}</svg>
    <div class="fl-c fl-1">${head('clients', T('Client', 'Klient'))}<span class="fl-pick"><b>FD</b><span>Fernhill Digital s.r.o.<small>${T('Saved client', 'Uložený klient')}</small></span>${ic('chev')}</span><div class="fl-2col">${field('IČO', inv.client.ico, 1)}${field(T('City', 'Město'), inv.client.city, 1)}</div></div>
    <div class="fl-c fl-2">${head('list', T('Items', 'Položky'))}${inv.items.slice(0, 2).map((x) => `<span class="fl-row"><i>${x.desc}</i><b>${money(x.qty * x.price, inv.currency, lang)}</b></span>`).join('')}</div>
    <div class="fl-c fl-3">${head('bank', T('Payment', 'Platba'))}<div class="fl-2col">${field(T('Due in', 'Splatnost'), T('14 days', '14 dní'))}<span class="fl-f"><small>QR Platba</small><span class="fl-sw"><u></u></span></span></div></div>
    <div class="fl-doc"></div>
    <span class="fl-done">${ic('check')}<span>${T('Ready to send', 'Připraveno k odeslání')}<small>${sum}</small></span></span>`;
  el.querySelector('.fl-doc').append(sheetFrame(inv));
  requestAnimationFrame(() => linkFill(el));
}
// lines leave a card on its right side and meet the invoice on its left, each at its own height
export function linkFill(el) {
  if (!el?.offsetWidth) return;
  const box = (q) => { const e = el.querySelector(q); return { x: e.offsetLeft, y: e.offsetTop - (q === '.fl-2' ? e.offsetHeight / 2 : 0), w: e.offsetWidth, h: e.offsetHeight }; };
  const doc = box('.fl-doc'), paths = el.querySelectorAll('.fl-lines path'), dots = el.querySelectorAll('.fl-lines circle');
  [0.16, 0.5, 0.8].forEach((at, i) => {
    const c = box(`.fl-${i + 1}`), x1 = c.x + c.w, y1 = c.y + c.h / 2, x2 = doc.x, y2 = doc.y + doc.h * at, m = (x1 + x2) / 2;
    paths[i].setAttribute('d', `M${x1},${y1}C${m},${y1} ${m},${y2} ${x2},${y2}`);
    [[x1, y1], [x2, y2]].forEach(([x, y], k) => { dots[i * 2 + k].setAttribute('cx', x); dots[i * 2 + k].setAttribute('cy', y); });
  });
}
export function playFill(el, on) {
  if (!el) return;
  el.classList.remove('play');
  if (!on) return;
  linkFill(el);
  if (reduceMotion()) { el.classList.add('play'); return; }
  void el.offsetWidth;
  el.classList.add('play');
}
