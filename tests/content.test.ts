import { describe, expect, it } from "vitest";
import { newTotpSecret, otpauthUri, totpAt, totpVerify } from "../src/lib/totp";
import { buildLegalDocs } from "../src/data/legal";
import { DEFAULT_COMPANY, waUrlOf } from "../src/lib/site-settings";

describe("TOTP (RFC 6238)", () => {
  const rfc = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // "12345678901234567890"
  it("RFC test vektörleri", () => {
    expect(totpAt(rfc, 59_000)).toBe("287082");
    expect(totpAt(rfc, 1111111109_000)).toBe("081804");
    expect(totpAt(rfc, 2000000000_000)).toBe("279037");
  });
  it("±1 adım tolerans, dışı reddedilir", () => {
    const now = 1_700_000_000_000, c = totpAt(rfc, now);
    expect(totpVerify(rfc, c, now)).toBe(true);
    expect(totpVerify(rfc, c, now + 30_000)).toBe(true);
    expect(totpVerify(rfc, c, now + 90_000)).toBe(false);
    expect(totpVerify(rfc, "abc123", now)).toBe(false);
  });
  it("yeni sır base32 ve URI üretir", () => {
    const s = newTotpSecret();
    expect(s).toMatch(/^[A-Z2-7]{32}$/);
    expect(otpauthUri(s, "ali", "Nigkoc Turizm")).toContain(`secret=${s}`);
  });
});

describe("hukuki metinler şirket bilgisiyle üretilir", () => {
  it("özel şirket bilgisi metne yansır", () => {
    const docs = buildLegalDocs({ ...DEFAULT_COMPANY, legalName: "Deneme Seyahat A.Ş.", tursabBelgeNo: "9999" });
    expect(JSON.stringify(docs)).toContain("Deneme Seyahat A.Ş.");
    expect(JSON.stringify(docs)).toContain("9999");
  });
  it("whatsapp bağlantısı 90 ön eki ile kurulur", () => {
    expect(waUrlOf({ whatsapp: "0 532 111 22 33" })).toBe("https://wa.me/905321112233");
  });
});
