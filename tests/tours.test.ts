import { describe, expect, it } from "vitest";
import { allSlugs, categories, getGroupOfCategory, getTours, groups, upcomingDepartures } from "@/data/tours";
import { formatPrice, durationLabel } from "@/lib/format";
import { remainingSeats } from "@/lib/availability";

describe("upcomingDepartures", () => {
  const now = new Date(2026, 11, 7); // 7 Aralık 2026
  it("geçmiş günleri gelecek yıla taşır ve sıralar", () => {
    expect(upcomingDepartures(["03-12", "12-20", "12-08"], now)).toEqual(["2026-12-20", "2027-03-12", "2027-12-08"]);
  });
  it("bugünden en az 3 gün sonrasını verir", () => {
    for (const d of upcomingDepartures(["12-07", "12-09", "12-10"], now)) expect(new Date(d).getTime()).toBeGreaterThanOrEqual(new Date(2026, 11, 10).getTime());
  });
});

describe("tur verisi", () => {
  const tours = getTours();
  it("slug'lar benzersiz", () => expect(new Set(allSlugs()).size).toBe(allSlugs().length));
  it("her turun kategorisi ve grubu tanımlı", () => {
    for (const t of tours) { expect(categories.some((c) => c.id === t.category)).toBe(true); expect(groups.some((g) => g.id === getGroupOfCategory(t.category))).toBe(true); }
  });
  // Tarihi henüz açıklanmamış tur olabilir (departures boş); yazılan her tarih gelecekte olmalı
  it("tüm hareket tarihleri gelecekte", () => {
    for (const t of tours) { for (const d of t.departures) expect(new Date(d).getTime()).toBeGreaterThan(Date.now()); }
  });
  it("gün sayısı gece + 1 ve program gün sayısıyla uyumlu", () => {
    for (const t of tours) { expect(t.days).toBe(t.nights + 1); expect([t.days, t.days + 1]).toContain(t.itinerary.length); } // +1: gece hareket günü ayrı yazılır
  });
  it("indirimli turlarda eski fiyat daha yüksek", () => {
    for (const t of tours) if (t.oldPrice) expect(t.oldPrice).toBeGreaterThan(t.price);
  });
  it("kalan kontenjan her zaman 0..maxPeople aralığında ve deterministik", () => {
    for (const t of tours) for (const d of t.departures) { const s = remainingSeats(t, d); expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThanOrEqual(t.maxPeople); expect(remainingSeats(t, d)).toBe(s); }
  });
});

describe("format", () => {
  it("fiyat Türkçe biçimde", () => expect(formatPrice(14900)).toBe("₺14.900"));
  it("süre etiketi", () => expect(durationLabel(3, 4)).toBe("3 Gece / 4 Gün"));
});
