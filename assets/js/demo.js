// Random test data: fictional clients and invoices with numbers that pass every check. Everything made here carries
// `demo: true`, so the next shuffle or "remove" touches only test data, never what the person entered.
import { blankInvoice, nextNumber, addDays } from './invoice.js?v=54';
import { sampleInvoice, TEMPLATES } from './templates.js?v=54';
import { uid } from './store.js?v=54';

const R = Math.random;
const pick = (a) => a[Math.floor(R() * a.length)];
const int = (a, b) => a + Math.floor(R() * (b - a + 1));
const shuffle = (a) => { const x = [...a]; for (let i = x.length - 1; i > 0; i--) { const j = int(0, i); [x[i], x[j]] = [x[j], x[i]]; } return x; };
// a Czech company number with the right check digit
export function randomIco() {
  const d = Array.from({ length: 7 }, (_, i) => (i ? int(0, 9) : int(1, 9)));
  const r = d.reduce((s, n, i) => s + n * (8 - i), 0) % 11;
  return d.join('') + ((11 - r) % 10);
}
const NAMES = ['Lumen', 'Kavka', 'Northbeam', 'Orbita', 'Modrava', 'Pixelwood', 'Sova', 'Fjord', 'Tesla & syn', 'Vltavín', 'Hexa', 'Brusinka', 'Atrium', 'Meridian', 'Papír a tuš', 'Rozhled'];
const KINDS = [' s.r.o.', ' a.s.', ' Studio', ' Digital s.r.o.', ' Coffee s.r.o.'];
const PLACES = [['Údolní', 'Brno', '602 00', 'Jihomoravský kraj', 'Česká republika'], ['Vinohradská', 'Praha 2', '120 00', 'Hlavní město Praha', 'Česká republika'], ['Masarykovo náměstí', 'Jihlava', '586 01', 'Kraj Vysočina', 'Česká republika'], ['Horní náměstí', 'Olomouc', '779 00', 'Olomoucký kraj', 'Česká republika'], ['Americká', 'Plzeň', '301 00', 'Plzeňský kraj', 'Česká republika'], ['Nádražní', 'Ostrava', '702 00', 'Moravskoslezský kraj', 'Česká republika']];
const JOBS = [['Webová stránka', 'Website', 18000, 64000], ['Vizuální identita', 'Brand identity', 15000, 48000], ['Vývoj aplikace', 'App development', 24000, 90000], ['Správa webu', 'Website care', 2500, 9000], ['UX audit', 'UX audit', 8000, 22000], ['Návrh rozhraní', 'Interface design', 12000, 38000], ['Ilustrace', 'Illustrations', 3000, 12000], ['Animace pro web', 'Web animation', 6000, 18000]];

export function randomData(d, today) {
  const P = d.profile, cs = P.lang === 'cs', cur = P.currency || 'CZK';
  const rate = { CZK: 1, EUR: 1 / 25, USD: 1 / 22, GBP: 1 / 29, PLN: 1 / 6, INR: 4, HUF: 16, JPY: 7 }[cur] || 1 / 20;
  const supplier = P.supplier.ico || P.supplier.street ? { ...P.supplier } : { ...P.supplier, name: P.supplier.name || 'Halvar Studio', ico: randomIco(), street: 'Dlouhá 14', city: 'Praha 1', zip: '110 00', region: 'Hlavní město Praha', country: 'Česká republika', registry: 'Fyzická osoba zapsaná v živnostenském rejstříku.' };
  const clients = shuffle(NAMES).slice(0, int(6, 9)).map((n) => {
    const p = pick(PLACES), ico = randomIco(), vat = R() < .7;
    return { id: uid(), demo: true, name: n + pick(KINDS), ico, dic: vat ? `CZ${ico}` : '', street: `${p[0]} ${int(1, 90)}`, city: p[1], zip: p[2], region: p[3], country: p[4], email: `faktury${int(1, 99)}@example.com`, phone: `+420 ${int(601, 779)} ${int(100, 999)} ${int(100, 999)}`, template: pick(TEMPLATES).id, dueDays: pick(['7', '14', '30']), notes: '' };
  });
  // every client has a habit: most pay on time, some are slow, one or two are trouble
  const habit = new Map(clients.map((c, i) => [c.id, i === 0 ? 'bad' : i < 3 ? 'slow' : 'good']));
  // two to four invoices a month over the last fourteen months, oldest first so the numbers follow the dates
  const dates = [];
  for (let back = 13; back >= 0; back--) for (let k = int(2, 4); k > 0; k--) dates.push(addDays(today, -(back * 30 + int(0, 29))));
  dates.sort();
  const used = d.invoices.filter((i) => !i.demo).map((i) => i.number);
  const vatPayer = supplier.vat === 'payer';
  const invoices = dates.map((issued) => {
    const c = pick(clients), due = addDays(issued, +c.dueDays);
    const number = nextNumber(P.numbering, used, new Date(`${issued}T12:00:00`)); used.push(number);
    // what is long past due has been paid; only the last weeks still have late ones
    const status = due < today ? (R() < (due < addDays(today, -45) ? .985 : .5) ? (habit.get(c.id) === 'bad' && R() < .2 ? 'cancelled' : 'paid') : 'issued') : R() < .25 ? 'paid' : R() < .75 ? 'issued' : 'draft';
    const h = habit.get(c.id), paid = h === 'good' ? addDays(issued, int(2, +c.dueDays)) : addDays(due, h === 'slow' ? int(-4, 12) : int(5, 45));
    const reminders = status === 'issued' && due < addDays(today, -12) ? Array.from({ length: h === 'good' ? 1 : 2 }, (_, k) => ({ at: addDays(due, 5 + k * 6), kind: k ? 'warning' : 'formal' })) : undefined;
    const items = shuffle(JOBS).slice(0, int(1, 3)).map(([a, b, lo, hi]) => ({ desc: cs ? a : b, qty: 1, unit: '', price: Math.max(1, Math.round((int(lo, hi) * rate) / 10) * 10), vat: vatPayer ? 21 : 0 }));
    return blankInvoice({ id: uid(), demo: true, number, autoNumber: true, lang: P.lang || 'en', currency: cur, template: c.template, accent: sampleInvoice(c.template).accent, status, clientId: c.id, backdrop: 'coal',
      supplier: { ...supplier }, client: { name: c.name, ico: c.ico, dic: c.dic, street: c.street, city: c.city, zip: c.zip, region: c.region, country: c.country, email: c.email },
      dates: { issued, taxable: vatPayer ? issued : '', due },
      payment: { method: 'transfer', account: P.payment.account || '2001345608/0100', bank: '', iban: '', swift: '', vs: number.replace(/\D/g, '').slice(0, 10), ks: '', qr: true },
      items, note: '', reminders, cancelledAt: status === 'cancelled' ? addDays(issued, 5) : undefined, paidAt: status === 'paid' ? (paid < today ? paid : today) : undefined, created: `${issued}T09:00:00.000Z`, updated: `${issued}T09:00:00.000Z` });
  });
  return { clients, invoices };
}
