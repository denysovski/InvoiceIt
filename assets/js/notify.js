// What happened, newest first: reminders that were sent, invoices that ran past their due date, payments and cancellations.
// It is read from the invoices each time, so it can never say something else than they do.
import { remindersOf } from './score.js?v=54';
export function history(invoices, today) {
  const out = [], add = (inv, type, at, extra = '') => { if (at && at <= today) out.push({ id: `${inv.id}:${type}:${at}`, type, at, inv, extra }); };
  const nextDay = (iso) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
  for (const inv of invoices) {
    if (!inv.status || inv.status === 'draft') continue;
    for (const r of remindersOf(inv)) add(inv, 'reminder', r.at, r.kind);
    if (inv.status === 'paid') add(inv, 'paid', inv.paidAt);
    if (inv.status === 'cancelled') add(inv, 'cancelled', inv.cancelledAt);
    if (inv.status === 'issued' && inv.dates?.due && inv.dates.due < today) add(inv, 'overdue', nextDay(inv.dates.due));
  }
  const rank = { overdue: 0, reminder: 1, cancelled: 2, paid: 3 };
  return out.sort((a, b) => b.at.localeCompare(a.at) || rank[a.type] - rank[b.type]);
}
// only what the person did not do themselves is news
export const unread = (list, seen) => list.filter((e) => e.type === 'overdue' && !seen.includes(e.id));
