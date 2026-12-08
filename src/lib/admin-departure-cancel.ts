"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { all, run, type ReservationRow } from "./db";
import { sendDepartureCancelMail } from "./mail";
import { syncReservation } from "./sheets";

/** Asgari katılımcı sağlanamayan hareketi iptal eder: rezervasyonlar iptal, ödenenler tam iade kaydı, müşterilere e-posta, tarih satışa kapanır. */
export async function cancelDeparture(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const slug = String(formData.get("slug") ?? "").slice(0, 120), date = String(formData.get("date") ?? "");
  const back = (q: string) => redirect(`/yonetim/operasyon?${q}`);
  if (!/^[a-z0-9-]+$/.test(slug) || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return back("hata=" + encodeURIComponent("Geçersiz hareket."));
  if (formData.get("onay") !== "on") return back("hata=" + encodeURIComponent("Hareket iptali için onay kutusunu işaretleyin."));
  const rows = all<ReservationRow>("SELECT * FROM reservations WHERE tour_slug = ? AND departure = ? AND status != 'iptal'", slug, date);
  for (const r of rows) {
    const paid = r.payment_status === "odendi";
    run("UPDATE reservations SET status = 'iptal', cancel_requested_at = NULL, refund_amount = ?, payment_status = ? WHERE id = ?", paid ? r.total : 0, paid ? "iade" : r.payment_status, r.id);
  }
  run("INSERT INTO departure_overrides (tour_slug, date, capacity, closed, extra) VALUES (?, ?, NULL, 1, 0) ON CONFLICT(tour_slug, date) DO UPDATE SET closed = 1", slug, date);
  audit(a.username, "hareket.iptal", `${slug} ${date}`, `${rows.length} rezervasyon`);
  after(async () => {
    for (const r of rows) {
      await sendDepartureCancelMail({ code: r.code, name: r.name, email: r.email, tour_title: r.tour_title, departure: r.departure, refund: r.payment_status === "odendi" ? r.total : 0, currency: r.currency });
      await syncReservation(r.code);
    }
  });
  revalidatePath("/", "layout");
  redirect(`/yonetim/operasyon?iptal=${rows.length}`);
}
