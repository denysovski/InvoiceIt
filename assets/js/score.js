// How far a client can be trusted to pay, 0 to 100. Worked out from the invoices each time, never stored, so it can't go stale.
// Every closed or late invoice gives points; the score is their average. Each reminder that was needed takes a little more off.
//   paid by the due date 100 · up to 7 days late 70 · up to 30 days 50 · later 25
//   still unpaid: up to 14 days late 50 · up to 30 days 35 · up to 90 days 15 · longer 0
//   cancelled by the client 20 · each reminder after the due date -4, at most -28
export const REMINDER_COST = 4, REMINDER_MAX = 28;
const days = (from, to) => Math.round((new Date(`${to}T12:00:00`) - new Date(`${from}T12:00:00`)) / 864e5);
export const daysLate = (inv, today) => (inv.dates?.due ? days(inv.dates.due, today) : 0);
// what was sent about one invoice: [{ at, kind }]; older data only knew the last date
export const remindersOf = (inv) => inv.reminders || (inv.remindedAt ? [{ at: inv.remindedAt, kind: 'formal' }] : []);
const afterDue = (inv) => remindersOf(inv).filter((r) => !inv.dates?.due || r.at > inv.dates.due);

export function clientScore(invoices, today) {
  const s = { score: null, onTime: 0, late: 0, overdue: 0, cancelled: 0, reminders: 0, lastReminder: '' }, points = [];
  for (const inv of invoices) {
    if (!inv.status || inv.status === 'draft') continue;
    const sent = afterDue(inv);
    s.reminders += sent.length;
    for (const r of sent) if (r.at > s.lastReminder) s.lastReminder = r.at;
    if (inv.status === 'cancelled') { s.cancelled++; points.push(20); continue; }
    if (inv.status === 'paid') {
      const n = inv.paidAt && inv.dates?.due ? days(inv.dates.due, inv.paidAt) : 0;
      if (n <= 0) s.onTime++; else s.late++;
      points.push(n <= 0 ? 100 : n <= 7 ? 70 : n <= 30 ? 50 : 25);
      continue;
    }
    const n = daysLate(inv, today);
    if (n > 0) { s.overdue++; points.push(n <= 14 ? 50 : n <= 30 ? 35 : n <= 90 ? 15 : 0); }
  }
  if (points.length) s.score = Math.max(0, Math.round(points.reduce((a, b) => a + b, 0) / points.length - Math.min(REMINDER_MAX, s.reminders * REMINDER_COST)));
  s.counted = points.length;
  return s;
}
export const scoreLevel = (n) => (n == null ? 'none' : n >= 80 ? 'good' : n >= 50 ? 'fair' : 'poor');
