import { beforeAll, describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { isValidPassport, isValidTc, maskId, normalizePhoneTR } from "@/lib/validate";
import { COLUMNS, neutralize, paymentLabel, toRecord, toRecords, toWebhookPayload } from "@/lib/passenger-export";
import { buildWorkbook } from "@/lib/passenger-xlsx";
import { decryptField, encryptField } from "@/lib/crypto";
import { getBoardingPoints } from "@/data/tours";
import type { ReservationRow } from "@/lib/db";

beforeAll(() => { process.env.DATA_ENCRYPTION_KEY = "test-anahtari"; });

const row = (o: Partial<ReservationRow> = {}): ReservationRow => ({
  id: 1, code: "NK0123456789ABCD", tour_slug: "t", tour_title: "Uçaklı GAP Turu", departure: "2027-03-26", people: 2, unit_price: 21900, total: 43800,
  name: "Ayşe Yılmaz", phone: "905320000000", email: "a@b.co", user_id: null, status: "beklemede", created_at: "2026-12-07 20:41:00",
  id_type: "tc", id_no_enc: encryptField("10000000146"), boarding: "İstanbul Havalimanı (IST)", payment_status: "bekliyor", synced_at: null, sync_error: null, passengers: null, birth_date: null, room_type: null, hotel: null, lead_tc_enc: null, currency: "TRY", children: 0, online: 0, payment_token: null, payment_id: null, paid_at: null, installment: null, fx_rate: 1, refund_amount: 0, note: null, cancel_requested_at: null, cancel_reason: null, anonymized: 0, ...o,
});

describe("doğrulama", () => {
  it("T.C. kimlik no algoritması", () => {
    expect(isValidTc("10000000146")).toBe(true);
    expect(isValidTc("10000000147")).toBe(false); // sağlama hatalı
    expect(isValidTc("00000000000")).toBe(false);
    expect(isValidTc("1234567890")).toBe(false);
    expect(isValidTc("1000000014a")).toBe(false);
  });
  it("pasaport", () => { expect(isValidPassport("U12345678")).toBe(true); expect(isValidPassport("12")).toBe(false); expect(isValidPassport("AB 123456")).toBe(false); });
  it("telefon 905XXXXXXXXX biçimine çevrilir", () => {
    for (const v of ["0532 000 00 00", "5320000000", "+90 532 000 00 00", "905320000000", "(0532) 000-00-00"]) expect(normalizePhoneTR(v)).toBe("905320000000");
    for (const v of ["0212 000 00 00", "05320000", "abc", ""]) expect(normalizePhoneTR(v)).toBeNull();
  });
  it("kimlik maskeleme", () => expect(maskId("10000000146")).toBe("100••••••46"));
});

describe("şifreleme", () => {
  it("gidiş-dönüş çalışır, düz metin saklanmaz, bozuk veri boş döner", () => {
    const enc = encryptField("10000000146");
    expect(enc).not.toContain("10000000146");
    expect(decryptField(enc)).toBe("10000000146");
    expect(decryptField(enc.slice(0, -3) + "AAA")).toBe("");
    expect(encryptField("x")).not.toBe(encryptField("x")); // rastgele iv
  });
});

describe("Excel şeması", () => {
  it("10 sütun doğru sırada ve değerler eşleşiyor", () => {
    expect([...COLUMNS]).toEqual(["Kayıt Tarihi", "Tur Adı", "Tur Tarihi", "Yolcu Adı Soyadı", "Doğum Tarihi", "TC/Pasaport No", "Telefon", "Kişi Sayısı", "Biniş Noktası", "Oda Tipi", "Toplam Tutar", "Ödeme Durumu", "Para Birimi"]);
    const rec = toRecord(row());
    expect(rec["Kayıt Tarihi"]).toBe("07.12.2026 23:41"); // UTC → Türkiye saati
    expect(rec["Tur Tarihi"]).toBe("26.03.2027");
    expect(rec["TC/Pasaport No"]).toBe("10000000146");
    expect(rec["Telefon"]).toBe("905320000000");
    expect(rec["Toplam Tutar"]).toBe(43800);
  });
  it("ödeme durumu etiketleri", () => {
    expect(paymentLabel({ status: "beklemede", payment_status: "bekliyor" })).toBe("Ödeme Bekleniyor");
    expect(paymentLabel({ status: "onaylandi", payment_status: "odendi" })).toBe("Ödendi");
    expect(paymentLabel({ status: "iptal", payment_status: "bekliyor" })).toBe("İptal Edildi");
    expect(paymentLabel({ status: "iptal", payment_status: "iade" })).toBe("İade Edildi");
  });
  it("formül enjeksiyonu etkisizleştirilir (webhook)", () => {
    expect(neutralize("=HYPERLINK(\"x\")")).toBe("'=HYPERLINK(\"x\")");
    expect(neutralize("Ayşe")).toBe("Ayşe");
    const p = toWebhookPayload(row({ name: "=1+1" }));
    expect(p["Yolcu Adı Soyadı"]).toBe("'=1+1");
    expect(p["Rezervasyon Kodu"]).toBe("NK0123456789ABCD");
  });
  it(".xlsx: başlıklar, sütun genişlikleri, metin olarak telefon/TC, sayı olarak tutar", () => {
    const buf = buildWorkbook([row(), row({ id: 2, name: "Mehmet Demir", id_no_enc: encryptField("U12345678"), id_type: "pasaport" })]);
    const wb = XLSX.read(buf, { type: "buffer", cellStyles: true });
    const ws = wb.Sheets["Yolcular"];
    expect(ws).toBeTruthy();
    const aoa = XLSX.utils.sheet_to_json<unknown[]>(ws, { header: 1 });
    expect(aoa[0]).toEqual([...COLUMNS]);
    expect(aoa).toHaveLength(3);
    expect(ws["G2"].t).toBe("s"); expect(ws["G2"].v).toBe("905320000000");
    expect(ws["F3"].v).toBe("U12345678");
    expect(ws["K2"].t).toBe("n"); expect(ws["K2"].v).toBe(43800);
    expect(ws["!cols"]).toHaveLength(COLUMNS.length);
    expect(ws["!cols"]![1].wch).toBeGreaterThan(30);
  });
});

describe("biniş noktaları", () => {
  it("şehre ve ulaşıma göre listelenir", () => {
    expect(getBoardingPoints({ departureCity: "İstanbul", transport: "ucak" })).toContain("İstanbul Havalimanı (IST)");
    expect(getBoardingPoints({ departureCity: "Ankara", transport: "otobus" })).toContain("AŞTİ Otogarı");
    expect(getBoardingPoints({ departureCity: "İzmir", transport: "karma" }).length).toBeGreaterThan(1);
    expect(getBoardingPoints({ departureCity: "Sivas", transport: "ucak" })).toHaveLength(1);
  });

  it("ek yolcular: her yolcu bir satır, tutar yalnızca ilk satırda; webhook'ta Diğer Yolcular", () => {
    const r = row({ passengers: JSON.stringify([{ name: "Ali Yılmaz", idType: "tc", idNoEnc: encryptField("10000000146") }]) });
    const recs = toRecords(r);
    expect(recs).toHaveLength(2);
    expect(recs[1]["Yolcu Adı Soyadı"]).toBe("Ali Yılmaz");
    expect(recs[1]["Toplam Tutar"]).toBe("");
    expect(recs[0]["Toplam Tutar"]).toBe(43800);
    expect(toWebhookPayload(r)["Diğer Yolcular"]).toBe("Ali Yılmaz (10000000146)");
    expect(toWebhookPayload(row())["Diğer Yolcular"]).toBeUndefined();
  });
});
