import { one, run, type ReservationRow } from "./db";
import { sameAmount, type CheckoutResult } from "./iyzico";

export type PaymentOutcome = { ok: true; code: string; already: boolean } | { ok: false; code: string | null; message: string };

/**
 * iyzico'dan dönen sonucu doğrulayıp rezervasyona işler. Tutar, para birimi ve sepet numarası
 * rezervasyonla birebir eşleşmezse ödeme kabul edilmez. Tekrar çağrılması güvenlidir (idempotent).
 */
export function applyPaymentResult(token: string, res: CheckoutResult): PaymentOutcome {
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE payment_token = ?", token);
  if (!r) return { ok: false, code: null, message: "Ödeme oturumu bulunamadı." };
  if (r.payment_status === "odendi") return { ok: true, code: r.code, already: true };
  if (r.status === "iptal") return { ok: false, code: r.code, message: "Rezervasyon iptal edilmiş." };
  if (res.status !== "success" || res.paymentStatus !== "SUCCESS")
    return { ok: false, code: r.code, message: res.errorMessage || "Ödeme tamamlanamadı. Kartınızdan çekim yapılmadı." };
  if (res.basketId !== r.code || res.currency !== r.currency || !sameAmount(res.paidPrice, r.total))
    return { ok: false, code: r.code, message: "Ödeme bilgileri rezervasyonla eşleşmedi; lütfen bizimle iletişime geçin." };
  run("UPDATE reservations SET payment_status = 'odendi', status = 'onaylandi', payment_id = ?, paid_at = CURRENT_TIMESTAMP, installment = ? WHERE id = ?",
    String(res.paymentId ?? ""), Number(res.installment) || 1, r.id);
  return { ok: true, code: r.code, already: false };
}
