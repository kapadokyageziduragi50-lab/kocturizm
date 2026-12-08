"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { all, run } from "./db";
import { sendBulletinMail } from "./mail";

/** Tüm abonelere e-posta gönderir (tokeni olmayan eski abonelere token atanır). */
export async function sendBulletin(formData: FormData) {
  const a = await requirePerm("mesaj");
  const back = (q: string) => redirect(`/yonetim/aboneler?${q}`);
  const subject = String(formData.get("subject") ?? "").trim().slice(0, 120), body = String(formData.get("body") ?? "").trim().slice(0, 5000);
  if (subject.length < 3 || body.length < 10) return back("hata=" + encodeURIComponent("Konu ve en az 10 karakterlik bir mesaj yazın."));
  if (formData.get("onay") !== "on") return back("hata=" + encodeURIComponent("Gönderim onay kutusunu işaretleyin."));
  for (const s of all<{ id: number }>("SELECT id FROM subscribers WHERE token IS NULL")) run("UPDATE subscribers SET token = ? WHERE id = ?", crypto.randomBytes(16).toString("hex"), s.id);
  const subs = all<{ email: string; token: string }>("SELECT email, token FROM subscribers ORDER BY id LIMIT 2000");
  if (!subs.length) return back("hata=" + encodeURIComponent("Abone yok."));
  const r = await sendBulletinMail(subject, body, subs);
  audit(a.username, "bulten.gonder", subject.slice(0, 60), `gönderilen ${r.sent}, başarısız ${r.failed}`);
  revalidatePath("/yonetim/aboneler");
  if (r.error) return back("hata=" + encodeURIComponent(r.error));
  back(`gonderildi=${r.sent}&basarisiz=${r.failed}`);
}
