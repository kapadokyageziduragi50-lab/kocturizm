"use server";

import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { audit } from "./audit";
import { requirePerm } from "./auth";
import { decideCancellation } from "./cancel-requests";
import { sendCancelDecisionMail } from "./mail";
import { notifyCustomerSms } from "./notifications";
import { syncReservation } from "./sheets";

const CODE = /^NK[0-9A-F]{14}$/;

/** İptal talebine karşılık: onayla (iade tutarıyla) veya reddet (açıklamayla). Müşteriye e-posta + (tanımlıysa) SMS gider. */
export async function decideCancelRequest(formData: FormData) {
  const a = await requirePerm("rezervasyon.yaz");
  const code = String(formData.get("code") ?? ""), decision = formData.get("decision") === "reddet" ? "reddet" : "onayla";
  const back = (q: string) => redirect(`/yonetim/iptal-talepleri?${q}`);
  if (!CODE.test(code)) return back("hata=" + encodeURIComponent("Geçersiz rezervasyon kodu."));
  const refund = Number(String(formData.get("refund") ?? "0").replace(",", ".")) || 0;
  const res = decideCancellation(code, decision, { refund, message: String(formData.get("message") ?? ""), actor: a.username });
  if (!res.ok) return back("hata=" + encodeURIComponent(res.error));
  audit(a.username, decision === "reddet" ? "iptal-talebi.reddet" : "iptal-talebi.onayla", code, decision === "onayla" ? `iade ${res.refund}` : undefined);
  after(async () => {
    await syncReservation(code);
    if (formData.get("bildir") !== "0") { await sendCancelDecisionMail(res.email, code, res.text); await notifyCustomerSms(res.phone, res.text, "iptal", code); }
  });
  revalidatePath("/yonetim", "layout");
  back(`sonuc=${decision}&kod=${code}`);
}
