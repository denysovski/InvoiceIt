// Unit tests for the invoice logic and the translations. Run with `node --test tests/`.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  blankInvoice, totals, validIco, validDic, parseCzAccount, czIban, validIban, spayd, nextNumber,
  legalCheck, contrast, bestInk, money, round2,
} from '../assets/js/invoice.js';
import { STR } from '../assets/js/i18n.js';
import { BACKDROPS } from '../assets/js/backdrops.js';
import { TEMPLATES, sampleInvoice, renderInvoice } from '../assets/js/templates.js';

test('totals for a VAT payer: VAT per rate from the summed base', () => {
  const inv = blankInvoice({ supplier: { ...blankInvoice().supplier, vat: 'payer' }, items: [
    { desc: 'Logo', qty: 1, price: 10000, vat: 21 },
    { desc: 'Print', qty: '2', price: '1 500,50', vat: 12 },
    { desc: 'Hosting', qty: 3, price: 0.1, vat: 21 },
  ] });
  const t = totals(inv);
  assert.equal(t.base, 13001.3);
  assert.deepEqual(t.summary.map((s) => [s.rate, s.base, s.tax]), [[21, 10000.3, 2100.06], [12, 3001, 360.12]]);
  assert.equal(t.tax, 2460.18);
  assert.equal(t.total, 15461.48);
});

test('a non-payer and a reverse charge invoice carry no VAT', () => {
  const items = [{ desc: 'Website', qty: 1, price: 40000, vat: 21 }];
  assert.equal(totals(blankInvoice({ items })).total, 40000);
  const rc = blankInvoice({ items, reverse: true, supplier: { ...blankInvoice().supplier, vat: 'payer' } });
  assert.equal(totals(rc).tax, 0);
  assert.equal(totals(rc).summary.length, 0);
});

test('rounding stays at cents', () => {
  assert.equal(round2(0.1 + 0.2), 0.3);
  assert.equal(round2(1.005), 1.01);
});

test('IČO check digit', () => {
  assert.ok(validIco('27082440'));
  assert.ok(validIco('00006947'));
  assert.ok(!validIco('27082441'));
  assert.ok(!validIco('1234567'));
});

test('DIČ format', () => {
  assert.ok(validDic('CZ27082440'));
  assert.ok(validDic('cz 8501011234'));
  assert.ok(validDic('DE123456789'));
  assert.ok(!validDic('CZ123'));
  assert.ok(!validDic(''));
});

test('Czech account number and IBAN', () => {
  assert.deepEqual(parseCzAccount('19-2000145399/0800'), { prefix: '19', number: '2000145399', bank: '0800' });
  assert.equal(parseCzAccount('124/0100'), null);
  assert.equal(czIban('19-2000145399/0800'), 'CZ6508000000192000145399');
  assert.ok(validIban('CZ65 0800 0000 1920 0014 5399'));
  assert.ok(!validIban('CZ66 0800 0000 1920 0014 5399'));
});

test('QR Platba string', () => {
  const inv = blankInvoice({ number: '2026001', dates: { issued: '2026-12-01', taxable: '', due: '2026-12-15' },
    payment: { ...blankInvoice().payment, account: '19-2000145399/0800', vs: '2026001' },
    items: [{ desc: 'Design', qty: 1, price: 1234.5, vat: 21 }] });
  assert.equal(spayd(inv), 'SPD*1.0*ACC:CZ6508000000192000145399*AM:1234.50*CC:CZK*DT:20261215*X-VS:2026001*MSG:Invoice 2026001');
  assert.equal(spayd(blankInvoice()), '');
});

test('numbering continues the year', () => {
  const d = new Date('2026-12-20T10:00:00');
  assert.equal(nextNumber('{YYYY}NNN', [], d), '2026001');
  assert.equal(nextNumber('{YYYY}NNN', ['2026001', '2026007', '2025099'], d), '2026008');
  assert.equal(nextNumber('INV-{YY}{MM}-NN', ['INV-2612-04'], d), 'INV-2612-05');
});

test('legal check by VAT status', () => {
  const inv = blankInvoice();
  assert.ok(legalCheck(inv).missing > 0);
  const ok = blankInvoice({ number: '2026001', dates: { issued: '2026-12-01', taxable: '', due: '2026-12-15' },
    supplier: { ...blankInvoice().supplier, name: 'Studio', street: 'Street 1', city: 'Prague', ico: '27082440', registry: 'Trade register' },
    client: { ...blankInvoice().client, name: 'Client' },
    payment: { ...blankInvoice().payment, account: '19-2000145399/0800' },
    items: [{ desc: 'Design', qty: 1, price: 100, vat: 21 }] });
  assert.equal(legalCheck(ok).missing, 0);
  ok.supplier.vat = 'payer';
  assert.equal(legalCheck(ok).missing, 1, 'a payer needs a DIČ');
  ok.supplier.dic = 'CZ27082440';
  assert.equal(legalCheck(ok).missing, 0);
});

test('contrast ratio and the readable ink', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#ffffff', '#ffffff'), 1);
  assert.equal(bestInk('#0b0b0c').ink, '#f4f3f1');
  assert.equal(bestInk('#f4f3f1').ink, '#141415');
});

test('every editor backdrop keeps its labels readable (AA)', () => {
  assert.ok(BACKDROPS.length >= 10 && BACKDROPS.length <= 15);
  for (const b of BACKDROPS) {
    const r = bestInk(b.stops);
    assert.ok(r.ratio >= 4.5, `${b.id} reaches only ${r.ratio}:1`);
  }
});

test('money formats per language', () => {
  assert.match(money(1234.5, 'CZK', 'cs'), /1\s234,50\sKč/);
  assert.match(money(1234.5, 'EUR', 'en'), /€1,234\.50/);
});

test('English and Czech carry the same keys', () => {
  const en = Object.keys(STR.en).sort(), cs = Object.keys(STR.cs).sort();
  assert.deepEqual(en.filter((k) => !STR.cs[k]), [], 'missing in Czech');
  assert.deepEqual(cs.filter((k) => !STR.en[k]), [], 'missing in English');
});

test('every template renders the sample and an empty invoice', () => {
  assert.equal(TEMPLATES.length, 5);
  for (const t of TEMPLATES) {
    for (const lang of ['en', 'cs']) {
      const full = renderInvoice(sampleInvoice(t.id, lang));
      assert.ok(full.includes('inv-sheet'), t.id);
      assert.ok(!/undefined|NaN|\[object/.test(full), `${t.id} ${lang} prints a broken value`);
      const empty = renderInvoice(blankInvoice({ template: t.id, lang }));
      assert.ok(!/undefined|NaN|\[object/.test(empty), `${t.id} empty prints a broken value`);
    }
  }
});

test('the template escapes what the user typed', () => {
  const inv = blankInvoice({ supplier: { ...blankInvoice().supplier, name: '<img src=x onerror=alert(1)>' } });
  assert.ok(!renderInvoice(inv).includes('<img src=x'));
});

test('dates: every format is shown and read back', async () => {
  const { DATE_FORMATS, showDate, parseDate, todayIn } = await import('../assets/js/dates.js');
  for (const f of DATE_FORMATS) assert.equal(parseDate(showDate('2027-02-09', f), f), '2027-02-09', f);
  assert.equal(showDate('2027-02-09'), '09.02.2027');
  assert.equal(parseDate('31.2.2027'), '');
  assert.equal(todayIn('Asia/Tokyo', new Date('2026-12-31T16:00:00Z')), '2027-01-01');
  assert.equal(todayIn('America/New_York', new Date('2027-01-01T02:00:00Z')), '2026-12-31');
});
