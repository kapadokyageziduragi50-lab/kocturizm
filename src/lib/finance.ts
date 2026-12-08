import { all } from "./db";
import { CURRENCIES, round2, type Currency } from "./pricing";

export interface MonthRow { month: number; income: number; expense: number; net: number }
export interface TourFin { slug: string; title: string; passengers: number; income: number; expense: number; net: number }
export interface Finance {
  year: number; months: MonthRow[]; income: number; expense: number; net: number; pending: number;
  tours: TourFin[]; byCurrency: Record<Currency, number>; refunds: number; years: number[];
}

type Res = { tour_slug: string; tour_title: string; people: number; total: number; currency: Currency; fx_rate: number; refund_amount: number; payment_status: string; status: string; when: string };

/** Bir rezervasyonun TL cinsinden net geliri: ödendiyse (total − iade); tam iade ise 0; ödenmemiş/iptal → 0. */
export function netIncomeTry(r: Pick<Res, "total" | "fx_rate" | "refund_amount" | "payment_status">) {
  if (r.payment_status === "odendi") return round2((r.total - r.refund_amount) * r.fx_rate);
  if (r.payment_status === "iade") return round2(Math.max(0, r.total - (r.refund_amount > 0 ? r.refund_amount : r.total)) * r.fx_rate);
  return 0;
}

/** Yıllık gelir/gider/kâr. Gelir: ödeme tarihine (yoksa kayıt tarihine) göre; gider: gider tarihine göre. Tüm tutarlar TL (satış/gider anındaki kurla). */
export function financeFor(year: number): Finance {
  const res = all<Res>("SELECT tour_slug, tour_title, people, total, currency, fx_rate, refund_amount, payment_status, status, COALESCE(paid_at, created_at) AS \"when\" FROM reservations");
  const exp = all<{ date: string; amount_try: number; tour_slug: string | null; currency: Currency }>("SELECT date, amount_try, tour_slug, currency FROM expenses");
  const months: MonthRow[] = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, income: 0, expense: 0, net: 0 }));
  const tours = new Map<string, TourFin>();
  const byCurrency: Record<Currency, number> = { TRY: 0, EUR: 0, USD: 0 };
  const yearsSet = new Set<number>([new Date().getFullYear()]);
  let pending = 0, refunds = 0;
  const t = (slug: string, title: string) => { if (!tours.has(slug)) tours.set(slug, { slug, title, passengers: 0, income: 0, expense: 0, net: 0 }); return tours.get(slug)!; };

  for (const r of res) {
    const y = Number(r.when.slice(0, 4)); yearsSet.add(y);
    const inc = netIncomeTry(r);
    if (y === year) {
      if (inc > 0) {
        const m = Number(r.when.slice(5, 7)) - 1;
        months[m].income += inc; byCurrency[r.currency] += (r.total - r.refund_amount);
        const f = t(r.tour_slug, r.tour_title); f.income += inc; f.passengers += r.people;
      }
      if (r.payment_status === "iade") refunds += round2((r.refund_amount > 0 ? r.refund_amount : r.total) * r.fx_rate);
      else if (r.payment_status === "odendi" && r.refund_amount > 0) refunds += round2(r.refund_amount * r.fx_rate);
      if (r.payment_status === "bekliyor" && r.status !== "iptal") pending += round2(r.total * r.fx_rate);
    }
  }
  for (const e of exp) {
    const y = Number(e.date.slice(0, 4)); yearsSet.add(y);
    if (y !== year) continue;
    months[Number(e.date.slice(5, 7)) - 1].expense += e.amount_try;
    if (e.tour_slug) { const f = tours.get(e.tour_slug) ?? t(e.tour_slug, e.tour_slug); f.expense += e.amount_try; }
  }
  for (const m of months) { m.income = round2(m.income); m.expense = round2(m.expense); m.net = round2(m.income - m.expense); }
  const list = [...tours.values()].map((f) => ({ ...f, income: round2(f.income), expense: round2(f.expense), net: round2(f.income - f.expense) })).sort((a, b) => b.net - a.net);
  const income = round2(months.reduce((a, m) => a + m.income, 0)), expense = round2(months.reduce((a, m) => a + m.expense, 0));
  return { year, months, income, expense, net: round2(income - expense), pending: round2(pending), tours: list, byCurrency, refunds: round2(refunds), years: [...yearsSet].sort((a, b) => b - a) };
}
export { CURRENCIES };
