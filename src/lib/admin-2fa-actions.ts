"use server";

import { redirect } from "next/navigation";
import { audit } from "./audit";
import { getAdmin } from "./auth";
import { consumeTotp, getTotpSecret, setTotpSecret } from "./admin-2fa";
import { totpVerify } from "./totp";

const back = (q: string) => redirect(`/yonetim/hesap?${q}`);

/** Kurulum: sır üretilir ama doğrulama kodu girilene dek etkinleşmez (sır çerezde değil, formda taşınır ve sunucuda yeniden doğrulanır). */
export async function enableTotp(formData: FormData) {
  const a = await getAdmin();
  if (!a) return redirect("/yonetim");
  // Açık bir oturumla mevcut sır sessizce değiştirilemesin: önce güncel kodla kapatılmalı
  if (getTotpSecret(a.username)) return back("hata=" + encodeURIComponent("İki aşamalı doğrulama zaten açık; değiştirmek için önce kapatın."));
  const secret = String(formData.get("secret") ?? "").toUpperCase().replace(/[^A-Z2-7]/g, "").slice(0, 40), code = String(formData.get("code") ?? "");
  if (secret.length < 32 || !totpVerify(secret, code)) return back("hata=" + encodeURIComponent("Kod doğrulanamadı; uygulamadaki güncel 6 haneli kodu girin.") + "&kur=1");
  setTotpSecret(a.username, secret);
  audit(a.username, "2fa.ac");
  back("iki=acildi");
}

export async function disableTotp(formData: FormData) {
  const a = await getAdmin();
  if (!a) return redirect("/yonetim");
  const s = getTotpSecret(a.username);
  if (!s || !consumeTotp(a.username, s, String(formData.get("code") ?? ""))) return back("hata=" + encodeURIComponent("Kapatmak için yeni bir doğrulama kodu girin (az önce kullandığınız kod geçmez)."));
  setTotpSecret(a.username, null);
  audit(a.username, "2fa.kapat");
  back("iki=kapandi");
}
