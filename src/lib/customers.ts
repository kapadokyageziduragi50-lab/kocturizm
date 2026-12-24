import { all } from "./db";
import { netIncomeTry } from "./finance";

export interface Customer {
  phone: string; name: string; emails: string[]; reservations: number; active: number; passengers: number;
  paidTry: number; bookedTry: number; first: string; last: string; member: boolean;
}
type R = { code: string; name: string; phone: string; email: string; people: number; total: number; fx_rate: number; refund_amount: number; payment_status: string; status: string; created_at: string; user_id: number | null };

/** Müşteri = aynı telefon numarasıyla yapılmış rezervasyonların toplamı (rezervasyon başına tek "iletişim kişisi"). */
export function listCustomers(q = ""): Customer[] {
  const rows = all<R>("SELECT code, name, phone, email, people, total, fx_rate, refund_amount, payment_status, status, created_at, user_id FROM reservations WHERE anonymized = 0 ORDER BY id");
  const map = new Map<string, Customer>();
  for (const r of rows) {
    const c = map.get(r.phone) ?? { phone: r.phone, name: r.name, emails: [], reservations: 0, active: 0, passengers: 0, paidTry: 0, bookedTry: 0, first: r.created_at, last: r.created_at, member: false };
    c.name = r.name; c.last = r.created_at; c.reservations++;
    if (r.email && !c.emails.includes(r.email)) c.emails.push(r.email);
    if (r.status !== "iptal") { c.active++; c.passengers += r.people; c.bookedTry += r.total * r.fx_rate; }
    c.paidTry += netIncomeTry(r);
    if (r.user_id) c.member = true;
    map.set(r.phone, c);
  }
  const needle = q.trim().toLowerCase().replace(/\s/g, "");
  const list = [...map.values()].map((c) => ({ ...c, paidTry: Math.round(c.paidTry), bookedTry: Math.round(c.bookedTry) }));
  const out = needle ? list.filter((c) => `${c.name}${c.phone}${c.emails.join("")}`.toLowerCase().replace(/\s/g, "").includes(needle)) : list;
  return out.sort((a, b) => b.last.localeCompare(a.last));
}

export const memberOnlyUsers = () =>
  all<{ id: number; name: string; email: string; created_at: string }>("SELECT id, name, email, created_at FROM users WHERE id NOT IN (SELECT user_id FROM reservations WHERE user_id IS NOT NULL) ORDER BY id DESC");

/** Excel/CSV'de formül çalışmasını engeller */
export const csvCell = (v: string | number) => { const s = String(v); const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s; return `"${safe.replaceAll('"', '""')}"`; };

export const waLink = (phone: string) => `https://wa.me/${phone}`;
export const fmtPhone = (p: string) => p.replace(/^90(\d{3})(\d{3})(\d{2})(\d{2})$/, "0$1 $2 $3 $4");
