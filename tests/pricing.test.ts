import { describe, expect, it } from "vitest";
import { DEFAULT_RATES, formatMoney, installmentTable, quote, ratesFromEnv, roomFits, roomSupplementTry, round2 } from "@/lib/pricing";

describe("fiyat ve para birimi", () => {
  it("TL: yetişkin + çocuk (%75)", () => {
    const q = quote({ unitTry: 10000, adults: 2, children: 1, currency: "TRY", rates: DEFAULT_RATES });
    expect(q.total).toBe(27500);
    expect(q.adultUnit).toBe(10000);
    expect(q.childUnit).toBe(7500);
  });
  it("single oda farkı toplama eklenir, diğer odalarda fark yoktur", () => {
    expect(roomSupplementTry("single", 2)).toBe(2000);
    expect(roomSupplementTry("double", 2)).toBe(0);
    const q = quote({ unitTry: 6500, adults: 1, children: 0, supplementTry: roomSupplementTry("single", 1), currency: "TRY", rates: DEFAULT_RATES });
    expect(q.total).toBe(7500);
    expect(q.supplement).toBe(1000);
  });
  it("oda tipi kişi sayısına uygunluğu", () => {
    expect(roomFits("single", 1)).toBe(true);
    expect(roomFits("double", 1)).toBe(false);
    expect(roomFits("triple", 2)).toBe(false);
    expect(roomFits("triple", 3)).toBe(true);
  });
  it("tura özel çocuk yüzdesi", () => {
    expect(quote({ unitTry: 10000, adults: 2, children: 2, childPercent: 50, currency: "TRY", rates: DEFAULT_RATES }).total).toBe(30000);
    // tek yetişkinle katılan çocuk tam ücret öder
    expect(quote({ unitTry: 10000, adults: 1, children: 1, childPercent: 50, currency: "TRY", rates: DEFAULT_RATES }).total).toBe(20000);
  });
  it("EUR / USD kurla çevrilir ve 2 ondalığa yuvarlanır", () => {
    const rates = { TRY: 1, EUR: 45, USD: 40 };
    expect(quote({ unitTry: 22500, adults: 2, children: 0, currency: "EUR", rates }).total).toBe(1000);
    expect(quote({ unitTry: 21400, adults: 1, children: 0, currency: "USD", rates }).total).toBe(535);
    expect(quote({ unitTry: 10001, adults: 1, children: 0, currency: "EUR", rates }).total).toBe(round2(10001 / 45));
  });
  it("kurlar ortamdan okunur, geçersizse örnek kur", () => {
    expect(ratesFromEnv({ FX_EUR_TRY: "50,5", FX_USD_TRY: "abc" })).toEqual({ TRY: 1, EUR: 50.5, USD: DEFAULT_RATES.USD });
  });
  it("taksit tablosu yalnızca TL'de çoklu", () => {
    expect(installmentTable(9000, "TRY").map((r) => r.count)).toEqual([1, 2, 3, 6, 9]);
    expect(installmentTable(9000, "TRY")[4].monthly).toBe(1000);
    expect(installmentTable(900, "EUR")).toHaveLength(1);
  });
  it("para biçimi", () => {
    expect(formatMoney(12500, "TRY")).toBe("₺12.500");
    expect(formatMoney(1234.5, "EUR")).toContain("1.234,50");
    expect(formatMoney(10, "bilinmeyen")).toBe("₺10");
  });
});
