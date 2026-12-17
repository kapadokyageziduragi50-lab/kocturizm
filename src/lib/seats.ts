import { one } from "./db";
import type { Tour } from "@/data/tours";
import { remainingSeats } from "./availability";

/** Havale ile ayrılan yerin ödenmeden tutulduğu süre. */
export const HAVALE_HOLD_HOURS = 48;
/**
 * Ödenmemiş ve onaylanmamış rezervasyonun koltuk tutmayı bıraktığı durum:
 * hold_hours > 0 ise o kadar saat sonra; boşsa ve çevrimiçi ödemeyse 30 dk sonra. hold_hours = 0 (yönetim) ve eski havale kayıtları süresizdir.
 */
const EXPIRED = `(payment_status = 'bekliyor' AND status = 'beklemede' AND ((COALESCE(hold_hours, 0) > 0 AND created_at < datetime('now', '-' || hold_hours || ' hours')) OR (hold_hours IS NULL AND online = 1 AND created_at < datetime('now', '-30 minutes'))))`;
export const holdExpired = (code: string) => !!one(`SELECT 1 FROM reservations WHERE code = ? AND ${EXPIRED}`, code);

/** Kalan koltuk = örnek başlangıç kontenjanı − iptal edilmemiş rezervasyonlar. */
export function seatsLeft(tour: Tour, date: string) {
  const booked = one<{ n: number | null }>(`SELECT SUM(people) AS n FROM reservations WHERE tour_slug = ? AND departure = ? AND status != 'iptal' AND NOT ${EXPIRED}`, tour.slug, date)?.n ?? 0;
  const cap = one<{ capacity: number | null }>("SELECT capacity FROM departure_overrides WHERE tour_slug = ? AND date = ?", tour.slug, date)?.capacity;
  return Math.max(0, (cap != null && cap >= 0 ? cap : remainingSeats(tour, date)) - Number(booked));
}
export const seatsMap = (tour: Tour) => Object.fromEntries(tour.departures.map((d) => [d, seatsLeft(tour, d)]));

/** Aynı telefonun şu an koltuk tutan, ödenmemiş rezervasyon sayısı (sahte rezervasyonla kontenjan doldurmayı sınırlar). */
export const activeUnpaid = (phone: string) =>
  one<{ n: number }>(`SELECT COUNT(*) AS n FROM reservations WHERE phone = ? AND payment_status = 'bekliyor' AND status = 'beklemede' AND departure >= date('now') AND NOT ${EXPIRED}`, phone)?.n ?? 0;
