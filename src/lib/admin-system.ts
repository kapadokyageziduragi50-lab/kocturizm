"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { all, one, run } from "./db";
import { runBackup } from "./backup";

export async function backupNow() {
  const a = await requirePerm("yedek");
  const r = runBackup(true);
  audit(a.username, "yedek.al", r.file);
  revalidatePath("/yonetim/sistem");
  redirect("/yonetim/sistem?yedeklendi=1");
}

/**
 * KVKK silme/anonimleştirme talebi: telefon numarasına bağlı kişisel verileri siler; finansal kayıt (tutar, tarih, tur) muhasebe için kalır.
 * Hareketi henüz gerçekleşmemiş aktif rezervasyonu olan müşteri anonimleştirilemez.
 */
export async function anonymizeCustomer(formData: FormData) {
  const a = await requirePerm("yedek");
  const phone = String(formData.get("phone") ?? "");
  const back = (q: string) => redirect(`/yonetim/musteriler/${phone}?${q}`);
  if (!/^90\d{10}$/.test(phone)) redirect("/yonetim/musteriler");
  if (formData.get("onay") !== "ANONIMLESTIR") return back("hata=" + encodeURIComponent("Onay için ANONIMLESTIR yazın."));
  const today = new Date().toISOString().slice(0, 10);
  const active = one<{ n: number }>("SELECT COUNT(*) AS n FROM reservations WHERE phone = ? AND status != 'iptal' AND departure >= ?", phone, today)?.n ?? 0;
  if (active > 0) return back("hata=" + encodeURIComponent("Hareketi henüz gerçekleşmemiş aktif rezervasyon var; önce iptal edin veya tamamlanmasını bekleyin."));
  const rows = all<{ id: number; email: string; user_id: number | null }>("SELECT id, email, user_id FROM reservations WHERE phone = ?", phone);
  const emails = [...new Set(rows.map((r) => r.email))].filter(Boolean); // e-postasız rezervasyonlar başka kayıtları silmesin
  for (const r of rows) run("UPDATE reservations SET name = 'Anonim', phone = ?, email = 'anonim@silindi.invalid', id_no_enc = NULL, lead_tc_enc = NULL, id_type = NULL, passengers = NULL, note = NULL, cancel_reason = NULL, anonymized = 1, user_id = NULL WHERE id = ?", `anon${r.id}`, r.id);
  for (const e of emails) {
    run("DELETE FROM subscribers WHERE email = ?", e);
    run("DELETE FROM messages WHERE email = ?", e);
    run("DELETE FROM users WHERE email = ?", e);
  }
  audit(a.username, "kvkk.anonimlestir", `${rows.length} rezervasyon`, "kişisel veriler silindi");
  revalidatePath("/yonetim", "layout"); revalidatePath("/admin/yolcular");
  redirect("/yonetim/musteriler?anonim=1");
}
