import { describe, expect, it } from "vitest";
import { refundPercent, suggestedRefund } from "../src/lib/cancel";
import { parseTcmb } from "../src/lib/fx";
import { looksLikeBot } from "../src/lib/spam";

describe("iptal iadesi", () => {
  it("kademeler", () => {
    expect(refundPercent(45)).toBe(90);
    expect(refundPercent(30)).toBe(90);
    expect(refundPercent(29)).toBe(60);
    expect(refundPercent(15)).toBe(60);
    expect(refundPercent(14)).toBe(30);
    expect(refundPercent(7)).toBe(30);
    expect(refundPercent(6)).toBe(0);
  });
  it("önerilen iade tutarı", () => {
    expect(suggestedRefund(10000, 20)).toBe(6000);
    expect(suggestedRefund(10000, 3)).toBe(0);
  });
});

describe("TCMB kur ayrıştırma", () => {
  const xml = `<Tarih_Date><Currency CrossOrder="0" Kod="USD" CurrencyCode="USD"><ForexBuying>40.10</ForexBuying><ForexSelling>40.2500</ForexSelling></Currency><Currency Kod="EUR" CurrencyCode="EUR"><ForexBuying>46.1</ForexBuying><ForexSelling>46.3500</ForexSelling></Currency></Tarih_Date>`;
  it("EUR ve USD satış kurunu okur", () => {
    expect(parseTcmb(xml)).toEqual({ TRY: 1, EUR: 46.35, USD: 40.25 });
  });
  it("bozuk veride null döner", () => {
    expect(parseTcmb("<x/>")).toBeNull();
  });
});

describe("bot süzgeci", () => {
  it("dolu bal küpü veya çok hızlı gönderim bottur", () => {
    expect(looksLikeBot("http://spam", 9000)).toBe(true);
    expect(looksLikeBot("", 300)).toBe(true);
    expect(looksLikeBot(undefined, undefined)).toBe(true);
    expect(looksLikeBot("", 5000)).toBe(false);
  });
});
