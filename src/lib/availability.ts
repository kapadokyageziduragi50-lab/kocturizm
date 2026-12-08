import type { Tour } from "@/data/tours";

/** Kontenjan: turda `capacity` girilmişse o; yoksa ÖRNEK olarak tur+tarihten türetilir. */
export function remainingSeats(tour: Tour, date: string) {
  if (tour.capacity && tour.capacity > 0) return tour.capacity;
  let h = 0;
  for (const ch of tour.slug + date) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return 3 + (h % Math.max(4, tour.maxPeople - 6));
}
