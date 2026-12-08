"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { one, run, type ReservationRow } from "./db";
import { notifyAdmin } from "./mail";

/** Müşteri yorumu: yalnızca hareket tarihi geçmiş, iptal edilmemiş rezervasyon sahibi, kod başına bir kez. */
export async function submitReview(formData: FormData) {
  const code = String(formData.get("code") ?? "").trim().toUpperCase().slice(0, 20);
  const back = (q: string) => redirect(`/rezervasyon/${code}?${q}#yorum`);
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
  if (!r) return redirect("/");
  const today = new Date().toISOString().slice(0, 10);
  if (r.status === "iptal" || r.anonymized || r.departure >= today) return back("yorum=hata&m=" + encodeURIComponent("Yorum, tur tamamlandıktan sonra yazılabilir."));
  if (one("SELECT id FROM reviews WHERE code = ?", code)) return back("yorum=hata&m=" + encodeURIComponent("Bu rezervasyon için zaten yorum gönderdiniz."));
  const rating = Number(formData.get("rating")), body = String(formData.get("body") ?? "").replace(/\r/g, "").trim().slice(0, 800);
  if (!(rating >= 1 && rating <= 5) || !Number.isInteger(rating)) return back("yorum=hata&m=" + encodeURIComponent("Puan seçin."));
  if (body.length < 10) return back("yorum=hata&m=" + encodeURIComponent("Yorum en az 10 karakter olmalı."));
  const parts = r.name.trim().split(/\s+/);
  const shown = parts.length > 1 ? `${parts[0]} ${parts[parts.length - 1][0]}.` : parts[0];
  run("INSERT INTO reviews (tour_slug, code, name, rating, body, status) VALUES (?,?,?,?,?, 'bekliyor')", r.tour_slug, code, shown, rating, body);
  after(() => notifyAdmin("Yeni yorum onay bekliyor", `${r.tour_title}\n${shown} — ${rating}/5\n\n${body}`));
  back("yorum=ok");
}

/** Yönetici: yayınla / reddet / sil. */
export async function moderateReview(formData: FormData) {
  const a = await requirePerm("icerik");
  const id = Number(formData.get("id")), act = String(formData.get("act"));
  const row = one<{ tour_slug: string }>("SELECT tour_slug FROM reviews WHERE id = ?", id);
  if (!row) return redirect("/yonetim/yorumlar");
  if (act === "sil") run("DELETE FROM reviews WHERE id = ?", id);
  else run("UPDATE reviews SET status = ? WHERE id = ?", act === "yayinla" ? "yayinda" : "red", id);
  audit(a.username, "yorum." + act, String(id), row.tour_slug);
  revalidatePath("/turlar/" + row.tour_slug);
  redirect("/yonetim/yorumlar?kaydedildi=1");
}
