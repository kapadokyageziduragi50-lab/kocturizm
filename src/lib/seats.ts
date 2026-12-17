import { one } from "./db";
import type { Tour } from "@/data/tours";
import { remainingSeats } from "./availability";

/** Ödenmeyen çevrimiçi rezervasyon 30 dk sonra koltuk tutmaz. */
const EXPIRED = "(online = 1 AND payment_status = 'bekliyor' AND status = 'beklemede' AND created_at < datetime('now', '-30 minutes'))";
export const holdExpired = (code: string) => !!one(`SELECT 1 FROM reservations WHERE code = ? AND ${EXPIRED}`, code);

/** Kalan koltuk = örnek başlangıç kontenjanı − iptal edilmemiş rezervasyonlar. */
export function seatsLeft(tour: Tour, date: string) {
  const booked = one<{ n: number | null }>(`SELECT SUM(people) AS n FROM reservations WHERE tour_slug = ? AND departure = ? AND status != 'iptal' AND NOT ${EXPIRED}`, tour.slug, date)?.n ?? 0;
  const cap = one<{ capacity: number | null }>("SELECT capacity FROM departure_overrides WHERE tour_slug = ? AND date = ?", tour.slug, date)?.capacity;
  return Math.max(0, (cap != null && cap >= 0 ? cap : remainingSeats(tour, date)) - Number(booked));
}
export const seatsMap = (tour: Tour) => Object.fromEntries(tour.departures.map((d) => [d, seatsLeft(tour, d)]));
