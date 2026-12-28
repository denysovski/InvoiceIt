// The emails that ask for a payment. One form for all of them: what it is about, the invoice in lines, where to pay, by when,
// and what happens next. They differ in how much is said about "next". Plain text, because that is what a mail link can carry.
export const KINDS = ['formal', 'warning', 'final'];
export const DEADLINE = { formal: 10, warning: 7, final: 7 };
// the next step up from what this invoice has already had
export const nextKind = (sent) => KINDS[Math.min(sent, KINDS.length - 1)];

const TEXT = {
  en: {
    subject: { before: (v) => `Invoice ${v.n}: due on ${v.due}`, formal: (v) => `Payment reminder: invoice ${v.n}`, warning: (v) => `Payment warning: invoice ${v.n} is overdue`, final: (v) => `Final notice before legal action: invoice ${v.n}` },
    hello: 'Dear Sir or Madam,',
    open: {
      before: () => 'We would like to remind you that the following invoice is due soon.',
      formal: () => 'According to our records, the following invoice has not been paid.',
      warning: (v) => `The following invoice remains unpaid${v.last ? ` despite our reminder of ${v.last}` : ''}.`,
      final: (v) => `The following invoice remains unpaid${v.last ? ` despite our previous notice of ${v.last}` : ''}. This is our final request for payment.`,
    },
    rows: { n: 'Invoice', sum: 'Amount', due: 'Due date', late: 'Overdue', acc: 'Account', iban: 'IBAN', vs: 'Reference' },
    days: (n) => `${n} ${n === 1 ? 'day' : 'days'}`,
    ask: {
      before: () => 'If the payment is already on its way, no action is needed.',
      formal: (v) => `Please pay the amount by ${v.by}. If you have already done so, please disregard this message.`,
      warning: (v) => `Please pay the full amount by ${v.by}. After this date we may charge statutory default interest and suspend further work.`,
      final: (v) => `Please pay the full amount by ${v.by}. If the payment is not received, we will take legal action to recover the debt, including default interest and costs.`,
    },
    end: { before: 'Thank you for your cooperation.', formal: 'If anything about the invoice is unclear, please reply to this email.', warning: 'If something prevents you from paying, please contact us before that date.', final: 'You can still settle the matter by paying or by contacting us before that date.' },
    bye: 'Yours faithfully,',
  },
  cs: {
    subject: { before: (v) => `Faktura ${v.n}: splatnost ${v.due}`, formal: (v) => `Upomínka: faktura ${v.n}`, warning: (v) => `Upozornění na dluh: faktura ${v.n} je po splatnosti`, final: (v) => `Poslední výzva k úhradě před podáním žaloby: faktura ${v.n}` },
    hello: 'Vážení,',
    open: {
      before: () => 'dovolujeme si připomenout blížící se splatnost této faktury.',
      formal: () => 'podle naší evidence nebyla uhrazena tato faktura.',
      warning: (v) => `tato faktura zůstává neuhrazená${v.last ? ` i přes naši upomínku ze dne ${v.last}` : ''}.`,
      final: (v) => `tato faktura zůstává neuhrazená${v.last ? ` i přes naši předchozí upomínku ze dne ${v.last}` : ''}. Toto je poslední výzva k úhradě.`,
    },
    rows: { n: 'Faktura', sum: 'Částka', due: 'Splatnost', late: 'Po splatnosti', acc: 'Číslo účtu', iban: 'IBAN', vs: 'Variabilní symbol' },
    days: (n) => `${n} ${n === 1 ? 'den' : n < 5 ? 'dny' : 'dní'}`,
    ask: {
      before: () => 'Pokud je platba již na cestě, není třeba nic dělat.',
      formal: (v) => `Prosíme o úhradu do ${v.by}. Pokud jste již zaplatili, považujte tuto zprávu za bezpředmětnou.`,
      warning: (v) => `Žádáme o úhradu celé částky do ${v.by}. Po tomto datu můžeme účtovat zákonný úrok z prodlení a pozastavit další práce.`,
      final: (v) => `Vyzýváme vás k úhradě celé částky do ${v.by}. Pokud platbu neobdržíme, budeme ji vymáhat soudně včetně úroku z prodlení a nákladů řízení.`,
    },
    end: { before: 'Děkujeme za spolupráci.', formal: 'S dotazy k faktuře nám odpovězte na tento e-mail.', warning: 'Pokud vám v úhradě něco brání, ozvěte se nám před tímto datem.', final: 'Věc lze stále vyřešit úhradou nebo dohodou před tímto datem.' },
    bye: 'S pozdravem',
  },
};
// v: n, sum, due, late (days, 0 or less before the due date), by, last, acc, iban, vs, me, contact
export function reminder(kind, v, lang) {
  const T = TEXT[lang === 'cs' ? 'cs' : 'en'], k = v.late > 0 ? kind : 'before';
  const lines = (keys) => keys.filter((x) => x === 'late' ? v.late > 0 : v[x]).map((x) => `${T.rows[x]}: ${x === 'late' ? T.days(v.late) : v[x]}`).join('\n');
  const pay = lines([v.acc ? 'acc' : 'iban', 'vs']);
  return {
    subject: T.subject[k](v),
    body: [T.hello, T.open[k](v), lines(['n', 'sum', 'due', 'late']), pay, T.ask[k](v), T.end[k], [T.bye, v.me, v.contact].filter(Boolean).join('\n')].filter(Boolean).join('\n\n'),
  };
}
