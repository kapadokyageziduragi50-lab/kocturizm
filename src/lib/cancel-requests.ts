import { all, db, one, run, type ReservationRow } from "./db";
import { refundPercent, suggestedRefund } from "./cancel";
import { isDayTrip } from "@/data/tours";
import { getTourBySlug } from "./tour-store";
import { getCompany } from "./site-settings";
import { cancelDecisionText, daysUntilDate } from "./cancel-text";

/** İptal talepleri: müşteri talebi açar (reservations.cancel_requested_at), yönetici onaylar/reddeder; her talep ve yanıt cancel_log'da saklanır. */
export interface CancelLogRow { id: number; code: string; requested_at: string; reason: string | null; status: "bekliyor" | "onaylandi" | "reddedildi"; decided_at: string | null; decided_by: string | null; refund: number | null; response: string | null }
export interface CancelItem { log: CancelLogRow; r: ReservationRow; days: number; percent: number; suggested: number; paid: number; basis: string }

export function logCancelRequest(code: string, reason: string | null) {
  if (one("SELECT 1 FROM cancel_log WHERE code = ? AND status = 'bekliyor'", code)) return;
  run("INSERT INTO cancel_log (code, reason) VALUES (?, ?)", code, reason);
}

/** Eski (kayıt tutulmadan açılmış) bekleyen talepleri cancel_log'a taşır. */
function backfill() {
  run(`INSERT INTO cancel_log (code, requested_at, reason) SELECT code, cancel_requested_at, cancel_reason FROM reservations r
       WHERE cancel_requested_at IS NOT NULL AND status != 'iptal' AND NOT EXISTS (SELECT 1 FROM cancel_log c WHERE c.code = r.code AND c.status = 'bekliyor')`);
}

function enrich(log: CancelLogRow): CancelItem | null {
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", log.code);
  if (!r) return null;
  const tour = getTourBySlug(r.tour_slug);
  const rule = tour?.cancelRule ?? (tour ? isDayTrip(tour) : false);
  const days = daysUntilDate(r.departure);
  const paid = r.payment_status === "odendi" ? r.total : 0;
  return { log, r, days, percent: refundPercent(days, rule), suggested: suggestedRefund(paid, days, rule), paid, basis: tour?.cancelRule ? "tura özel politika" : tour && isDayTrip(tour) ? "günübirlik tur politikası" : "standart politika" };
}

export function listCancelItems(status: "bekliyor" | "sonuc"): CancelItem[] {
  backfill();
  const rows = status === "bekliyor"
    ? all<CancelLogRow>("SELECT * FROM cancel_log WHERE status = 'bekliyor' ORDER BY requested_at")
    : all<CancelLogRow>("SELECT * FROM cancel_log WHERE status != 'bekliyor' ORDER BY decided_at DESC, id DESC LIMIT 100");
  return rows.map(enrich).filter((x): x is CancelItem => !!x);
}

export const pendingCancelCount = () => (backfill(), one<{ n: number }>("SELECT COUNT(*) AS n FROM cancel_log WHERE status = 'bekliyor'")?.n ?? 0);
export const latestCancelDecision = (code: string) => one<CancelLogRow>("SELECT * FROM cancel_log WHERE code = ? AND status != 'bekliyor' ORDER BY id DESC LIMIT 1", code);

export type Decision = { ok: true; text: string; email: string; name: string; phone: string; refund: number } | { ok: false; error: string };

/**
 * Bekleyen iptal talebine karşılık verir.
 * - onayla: rezervasyon iptal edilir (koltuk serbest kalır); ödenmişse iade tutarı (0..toplam) kaydedilir.
 * - reddet: talep kapanır, rezervasyon devam eder; müşteriye gidecek açıklama ZORUNLUDUR.
 * Müşteriye gidecek metni döner (e-posta/SMS gönderimi çağıranın işidir).
 */
export function decideCancellation(code: string, decision: "onayla" | "reddet", o: { refund?: number; message?: string; actor: string }): Decision {
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ? AND cancel_requested_at IS NOT NULL AND status != 'iptal'", code);
  if (!r) return { ok: false, error: "İptal talebi bulunamadı (zaten sonuçlanmış olabilir)." };
  const message = (o.message ?? "").trim().slice(0, 600);
  const company = getCompany();
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    backfill();
    const log = one<{ id: number }>("SELECT id FROM cancel_log WHERE code = ? AND status = 'bekliyor' ORDER BY id DESC LIMIT 1", code);
    let refund = 0;
    if (decision === "reddet") {
      if (message.length < 5) { d.exec("ROLLBACK"); return { ok: false, error: "Reddederken müşteriye gidecek bir açıklama yazın (en az 5 karakter)." }; }
      run("UPDATE reservations SET cancel_requested_at = NULL, cancel_reason = NULL WHERE id = ?", r.id);
    } else {
      const paid = r.payment_status === "odendi";
      refund = paid ? Math.round((o.refund ?? 0) * 100) / 100 : 0;
      if (!Number.isFinite(refund) || refund < 0 || refund > r.total) { d.exec("ROLLBACK"); return { ok: false, error: "İade tutarı 0 ile toplam tutar arasında olmalıdır." }; }
      run("UPDATE reservations SET status = 'iptal', cancel_requested_at = NULL, refund_amount = ?, payment_status = ? WHERE id = ?", refund, paid && refund > 0 ? "iade" : r.payment_status, r.id);
    }
    const text = cancelDecisionText({ decision, ad: r.name, kod: r.code, tur: r.tour_title, refund, currency: r.currency, card: !!r.online && !!r.payment_id, message, telefon: company.telefon });
    run("UPDATE cancel_log SET status = ?, decided_at = CURRENT_TIMESTAMP, decided_by = ?, refund = ?, response = ? WHERE id = ?", decision === "onayla" ? "onaylandi" : "reddedildi", o.actor, refund, message || null, log!.id);
    d.exec("COMMIT");
    return { ok: true, text, email: r.email, name: r.name, phone: r.phone, refund };
  } catch (e) { d.exec("ROLLBACK"); throw e; }
}
