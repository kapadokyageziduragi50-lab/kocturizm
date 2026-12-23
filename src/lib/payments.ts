import { audit } from "./audit";
import { db, one, run, type ReservationRow } from "./db";
import { sameAmount, type CheckoutResult } from "./iyzico";
import { holdExpired, seatsLeft } from "./seats";
import { getTourBySlug } from "./tour-store";

export type PaymentOutcome =
  | { ok: true; code: string; already: boolean; /** Para alındı ama yönetimin bakması gerekiyor */ alert?: string }
  | { ok: false; code: string | null; message: string; alert?: string; review?: boolean };

/** Başlatılan her ödeme oturumu saklanır: yeni deneme öncekinin anahtarını silmez, geç gelen ödeme de eşleşir. */
export function recordAttempt(code: string, token: string) {
  run("INSERT OR IGNORE INTO payment_attempts (token, code) VALUES (?, ?)", token, code);
}

export function reservationByToken(token: string): ReservationRow | undefined {
  return one<ReservationRow>("SELECT r.* FROM payment_attempts p JOIN reservations r ON r.code = p.code WHERE p.token = ?", token)
    ?? one<ReservationRow>("SELECT * FROM reservations WHERE payment_token = ?", token);
}

export const underReview = (code: string) => !!one("SELECT 1 FROM payment_attempts WHERE code = ? AND status = 'inceleme'", code);

/** Ödeme süresi dolup koltuğu boşa çıkan rezervasyon için hâlâ yer var mı? */
export function seatsStillAvailable(r: ReservationRow): boolean {
  if (!holdExpired(r.code)) return true; // koltuk zaten bu rezervasyona ayrılmış
  const tour = getTourBySlug(r.tour_slug);
  return !!tour && tour.departures.includes(r.departure) && seatsLeft(tour, r.departure) >= r.people;
}

/** Yönetimin bakması gereken ödeme durumu: rezervasyon notuna ve işlem kaydına yazılır (kişisel veri yok). */
function flag(r: ReservationRow, text: string) {
  run("UPDATE reservations SET note = substr(trim(COALESCE(note, '') || char(10) || ?), 1, 1000) WHERE id = ?", `ÖDEME UYARISI: ${text}`, r.id);
  audit("iyzico", "odeme.uyari", r.code, text);
  return `${r.code}: ${text}`;
}

/**
 * iyzico'dan dönen sonucu doğrulayıp rezervasyona işler. Tutar, para birimi ve sepet numarası
 * rezervasyonla birebir eşleşmezse ödeme kabul edilmez. Tekrar çağrılması güvenlidir (idempotent).
 */
export function applyPaymentResult(token: string, res: CheckoutResult): PaymentOutcome {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const out = apply(token, res);
    d.exec("COMMIT");
    return out;
  } catch (e) { d.exec("ROLLBACK"); throw e; }
}

function apply(token: string, res: CheckoutResult): PaymentOutcome {
  const r = reservationByToken(token);
  if (!r) return { ok: false, code: null, message: "Ödeme oturumu bulunamadı." };
  const success = res.status === "success" && res.paymentStatus === "SUCCESS";
  const paymentId = String(res.paymentId ?? "");
  const setAttempt = (status: string) => run("UPDATE payment_attempts SET status = ? WHERE token = ?", status, token);

  if (r.payment_status === "odendi") {
    // Aynı ödemenin tekrarı sorun değil; BAŞKA bir ödeme no'su ikinci kez çekim demektir
    const twice = success && !!paymentId && paymentId !== r.payment_id && !one("SELECT 1 FROM payment_attempts WHERE token = ? AND status = 'mukerrer'", token);
    if (twice) setAttempt("mukerrer");
    return { ok: true, code: r.code, already: true, ...(twice ? { alert: flag(r, `İkinci kez ödeme alındı (işlem no ${paymentId}); iyzico panelinden iade edin.`) } : {}) };
  }
  if (!success) return { ok: false, code: r.code, message: res.errorMessage || "Ödeme tamamlanamadı. Kartınızdan çekim yapılmadı." };
  if (res.basketId !== r.code || res.currency !== r.currency || !sameAmount(res.paidPrice, r.total))
    return { ok: false, code: r.code, message: "Ödeme bilgileri rezervasyonla eşleşmedi; lütfen bizimle iletişime geçin.", alert: flag(r, `Tutar/para birimi/sepet eşleşmedi (işlem no ${paymentId}); iyzico panelini kontrol edin.`) };
  if (r.status === "iptal")
    return { ok: false, code: r.code, message: "Rezervasyon iptal edilmiş; ödemeniz için sizinle iletişime geçilecektir.", alert: flag(r, `İptal edilmiş rezervasyona ödeme alındı (işlem no ${paymentId}); iade edin.`) };

  // iyzico risk sonucu: 1 onaylı, 0 incelemede, -1 reddedildi (alan yoksa kontrol uygulanmaz)
  const fraud = res.fraudStatus === undefined ? 1 : Number(res.fraudStatus);
  if (fraud === -1) return { ok: false, code: r.code, message: "Ödemeniz güvenlik kontrolünden geçemedi. Lütfen bizimle iletişime geçin.", alert: flag(r, `iyzico ödemeyi riskli bulup reddetti (işlem no ${paymentId}).`) };
  if (fraud !== 1) {
    const first = !underReview(r.code);
    setAttempt("inceleme");
    return { ok: false, code: r.code, review: true, message: "Ödemeniz güvenlik incelemesinde. Lütfen tekrar ödeme yapmayın.", ...(first ? { alert: flag(r, `Ödeme iyzico incelemesinde (işlem no ${paymentId}); sonucu panelden kontrol edip durumu elle güncelleyin.`) } : {}) };
  }

  const room = seatsStillAvailable(r); // güncellemeden önce ölçülür
  run("UPDATE reservations SET payment_status = 'odendi', status = ?, payment_id = ?, paid_at = CURRENT_TIMESTAMP, installment = ? WHERE id = ?",
    room ? "onaylandi" : "beklemede", paymentId, Number(res.installment) || 1, r.id);
  setAttempt("odendi");
  return { ok: true, code: r.code, already: false, ...(room ? {} : { alert: flag(r, "Ödeme alındı ama kontenjan dolu veya tarih kapalı; yer ayarlayın ya da iade edin.") }) };
}
