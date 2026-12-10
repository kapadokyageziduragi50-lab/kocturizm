import type { ReservationRow } from "./db";
import { decryptField } from "./crypto";
import { roomLabel } from "./pricing";

/** Excel / Google Sheets sütun şeması (sıra önemlidir). */
export const COLUMNS = [
  "Kayıt Tarihi", "Tur Adı", "Tur Tarihi", "Yolcu Adı Soyadı", "Doğum Tarihi", "TC/Pasaport No", "Telefon", "Kişi Sayısı", "Biniş Noktası", "Oda Tipi", "Toplam Tutar", "Ödeme Durumu", "Para Birimi",
] as const;
export type Column = (typeof COLUMNS)[number];
export type PassengerRecord = Record<Column, string | number>;

export const COLUMN_WIDTHS: Record<Column, number> = {
  "Kayıt Tarihi": 18, "Tur Adı": 48, "Tur Tarihi": 13, "Yolcu Adı Soyadı": 26, "Doğum Tarihi": 14, "TC/Pasaport No": 16, "Telefon": 15, "Kişi Sayısı": 11, "Biniş Noktası": 34, "Oda Tipi": 16, "Toplam Tutar": 14, "Ödeme Durumu": 18, "Para Birimi": 12,
};

const tz = "Europe/Istanbul";
const fmt = (d: Date, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("tr-TR", { timeZone: tz, ...o }).format(d);

/** SQLite CURRENT_TIMESTAMP (UTC) → "gg.aa.yyyy ss:dd" (Türkiye saati). */
export function formatRecordDate(sqlUtc: string) {
  const d = new Date(sqlUtc.replace(" ", "T") + "Z");
  return Number.isNaN(d.getTime()) ? sqlUtc : fmt(d, { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).replace(",", "");
}
export const formatTourDate = (iso: string) => { const [y, m, d] = iso.split("-"); return `${d}.${m}.${y}`; };

export function paymentLabel(r: Pick<ReservationRow, "status" | "payment_status">) {
  if (r.payment_status === "iade") return "İade Edildi";
  if (r.status === "iptal") return r.payment_status === "odendi" ? "İptal (İade Bekliyor)" : "İptal Edildi";
  return r.payment_status === "odendi" ? "Ödendi" : "Ödeme Bekleniyor";
}

/** Google Sheets / Excel'de hücrenin formül olarak çalışmasını engeller (CSV/formül enjeksiyonu). */
export const neutralize = (v: string) => (/^[=+\-@\t\r]/.test(v) ? `'${v}` : v);

/** Doğum tarihi ISO (yyyy-mm-dd) → "GG-AA-YYYY". */
export const formatBirth = (iso?: string | null) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? ""); return m ? `${m[3]}-${m[2]}-${m[1]}` : ""; };

export interface ExtraPassenger { name: string; idType: "tc" | "pasaport"; idNoEnc: string; dob?: string; /** Yurt dışı turlarda pasaporta ek T.C. Kimlik No (şifreli) */ tcEnc?: string }
export function extraPassengers(r: Pick<ReservationRow, "passengers">): ExtraPassenger[] {
  try { const v = JSON.parse(r.passengers ?? "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}

export function toRecord(r: ReservationRow): PassengerRecord {
  return {
    "Kayıt Tarihi": formatRecordDate(r.created_at),
    "Tur Adı": r.tour_title,
    "Tur Tarihi": formatTourDate(r.departure),
    "Yolcu Adı Soyadı": r.name,
    "Doğum Tarihi": formatBirth(r.birth_date),
    "TC/Pasaport No": r.id_no_enc ? decryptField(r.id_no_enc) : "",
    "Telefon": r.phone,
    "Kişi Sayısı": r.people,
    "Biniş Noktası": r.boarding ?? "",
    "Oda Tipi": [r.hotel, roomLabel(r.room_type)].filter(Boolean).join(" · "),
    "Toplam Tutar": r.total,
    "Ödeme Durumu": paymentLabel(r),
    "Para Birimi": r.currency ?? "TRY",
  };
}

/** Excel / liste: her yolcu için bir satır (ilk satır asıl yolcu; tutar yalnızca ilk satırda). */
export function toRecords(r: ReservationRow): PassengerRecord[] {
  const lead = toRecord(r);
  return [lead, ...extraPassengers(r).map((p) => ({ ...lead, "Yolcu Adı Soyadı": p.name, "Doğum Tarihi": formatBirth(p.dob), "TC/Pasaport No": decryptField(p.idNoEnc), "Toplam Tutar": "" }))];
}

/** Webhook gövdesi: şema sütunları + eşleştirme için Rezervasyon Kodu. Metin hücreleri formül enjeksiyonuna karşı korunur. */
export function toWebhookPayload(r: ReservationRow): Record<string, string | number> {
  const rec = toRecord(r);
  const safe = Object.fromEntries(Object.entries(rec).map(([k, v]) => [k, typeof v === "string" ? neutralize(v) : v]));
  const extras = extraPassengers(r).map((p) => `${p.name} (${decryptField(p.idNoEnc)}${p.dob ? `, d.t. ${formatBirth(p.dob)}` : ""})`).join("; ");
  return { "Rezervasyon Kodu": r.code, ...safe, ...(extras ? { "Diğer Yolcular": neutralize(extras) } : {}) };
}
