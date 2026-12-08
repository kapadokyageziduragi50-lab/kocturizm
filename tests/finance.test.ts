import { describe, expect, it } from "vitest";
import { netIncomeTry } from "@/lib/finance";
import { csvCell } from "@/lib/customers";
import { can } from "@/lib/roles";

const base = { total: 10000, fx_rate: 1, refund_amount: 0, payment_status: "odendi" };

describe("net gelir (TL)", () => {
  it("ödenen rezervasyon tam sayılır", () => expect(netIncomeTry(base)).toBe(10000));
  it("ödenmemiş gelir sayılmaz", () => expect(netIncomeTry({ ...base, payment_status: "bekliyor" })).toBe(0));
  it("kısmi iade düşülür", () => expect(netIncomeTry({ ...base, refund_amount: 2500 })).toBe(7500));
  it("tam iade (tutar girilmemiş) sıfır", () => expect(netIncomeTry({ ...base, payment_status: "iade" })).toBe(0));
  it("iade durumunda kısmi iade: kalan gelirdir", () => expect(netIncomeTry({ ...base, payment_status: "iade", refund_amount: 4000 })).toBe(6000));
  it("yabancı para satış anı kuruyla TL'ye çevrilir", () => expect(netIncomeTry({ total: 1000, fx_rate: 45.5, refund_amount: 0, payment_status: "odendi" })).toBe(45500));
});

describe("roller", () => {
  it("muhasebe finansı görür ama kimlik görmez", () => { expect(can("muhasebe", "finans.yaz")).toBe(true); expect(can("muhasebe", "kimlik")).toBe(false); });
  it("satış gider giremez, kullanıcı yönetemez", () => { expect(can("satis", "finans")).toBe(false); expect(can("satis", "kullanici")).toBe(false); });
  it("izleyici müşteri/rezervasyon göremez", () => { expect(can("izleyici", "musteri")).toBe(false); expect(can("izleyici", "rezervasyon")).toBe(false); });
  it("yalnızca yönetici yedek alır", () => { expect(can("yonetici", "yedek")).toBe(true); expect(can("muhasebe", "yedek")).toBe(false); expect(can(undefined, "ozet")).toBe(false); });
});

describe("CSV", () => {
  it("formül enjeksiyonu etkisiz, tırnak kaçırılır", () => {
    expect(csvCell("=HYPERLINK(1)")).toBe(`"'=HYPERLINK(1)"`);
    expect(csvCell('Ali "Veli"')).toBe(`"Ali ""Veli"""`);
  });
});
