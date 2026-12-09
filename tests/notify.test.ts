import { describe, expect, it } from "vitest";
import { firstName, normalizePhone, paymentSms, paymentWhatsAppParams, renderTemplate, smsSegments, type MessageVars } from "@/lib/notify-text";

const v: MessageVars = { ad: "Ayşe", tur: "Safranbolu-Amasra Turu", tarih: "25.12.2026", kod: "NK0123456789ABCD", kisi: 2, binis: "Niğde Merkez Ofis önü", link: "https://site.example/rezervasyon/NK0123456789ABCD" };

describe("bildirim metinleri", () => {
  it("telefon 905XXXXXXXXX biçimine çevrilir, geçersizler reddedilir", () => {
    expect(normalizePhone("0532 111 22 33")).toBe("905321112233");
    expect(normalizePhone("905321112233")).toBe("905321112233");
    expect(normalizePhone("5321112233")).toBe("905321112233");
    expect(normalizePhone("+90 (532) 111-22-33")).toBe("905321112233");
    expect(normalizePhone("02121112233")).toBeNull();
    expect(normalizePhone("12345")).toBeNull();
    expect(normalizePhone("")).toBeNull();
  });
  it("ödeme SMS'i kod, tur, tarih ve bağlantıyı içerir", () => {
    const t = paymentSms(v, "Nigkoç Turizm");
    for (const s of [v.kod, "Safranbolu-Amasra Turu", "25.12.2026", "2 kişi", v.link, "Sayın Ayşe"]) expect(t).toContain(s);
    expect(t.length).toBeLessThan(320);
  });
  it("ödeme SMS'inde satır sonu enjeksiyonu ve aşırı uzun alanlar kırpılır", () => {
    const t = paymentSms({ ...v, ad: "A\r\nB", tur: "x".repeat(200) }, "N");
    expect(t).not.toMatch(/[\r\n]/);
    expect(t.length).toBeLessThan(400);
  });
  it("WhatsApp şablon değişkenleri sırayla 7 adet (son: RED ibaresi)", () => {
    expect(paymentWhatsAppParams(v)).toEqual(["Ayşe", v.kod, "Safranbolu-Amasra Turu", "25.12.2026", "2", v.link, "Mesaj almak istemiyorsanız RED yazınız."]);
  });
  it("yer tutucular doldurulur, bilinmeyen süslü parantezler olduğu gibi kalır", () => {
    expect(renderTemplate("Merhaba {ad}, {tur} {tarih} {kod} {bilinmeyen}", v)).toBe("Merhaba Ayşe, Safranbolu-Amasra Turu 25.12.2026 NK0123456789ABCD {bilinmeyen}");
  });
  it("ilk ad ve SMS parça sayısı", () => {
    expect(firstName("tahsin koç")).toBe("tahsin");
    expect(firstName("  ")).toBe("Misafirimiz");
    expect(smsSegments("a".repeat(160))).toBe(1);
    expect(smsSegments("a".repeat(161))).toBe(2);
    expect(smsSegments("ş".repeat(70))).toBe(1);
    expect(smsSegments("ş".repeat(71))).toBe(2);
  });
});
