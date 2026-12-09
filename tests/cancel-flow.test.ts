import { beforeAll, describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { cancelDecisionText, daysUntilDate } from "@/lib/cancel-text";

process.chdir(mkdtempSync(path.join(tmpdir(), "nk-cancel-")));

const ins = async (code: string, pay: string, online = 0) => {
  const { run } = await import("@/lib/db");
  run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status, payment_status, currency, online, payment_id, cancel_requested_at, cancel_reason) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP,?)",
    code, "tur-a", "Deneme Turu", "2027-03-06", 2, 1000, 2000, "Ayşe Yılmaz", "905321112233", "a@example.com", "onaylandi", pay, "TRY", online, online ? "PAY1" : null, "Plan değişti");
};
const row = async (code: string) => (await import("@/lib/db")).one<{ status: string; payment_status: string; refund_amount: number; cancel_requested_at: string | null }>("SELECT status, payment_status, refund_amount, cancel_requested_at FROM reservations WHERE code = ?", code)!;

describe("iptal talebi yanıt metni", () => {
  it("onay: iade tutarı, kartlı ödemede banka notu, mesaj ve telefon", () => {
    const t = cancelDecisionText({ decision: "onayla", ad: "Ayşe Yılmaz", kod: "NK1", tur: "Tur", refund: 1800, currency: "TRY", card: true, message: "Geçmiş olsun.", telefon: "0535 000 00 00" });
    for (const s of ["Sayın Ayşe", "NK1", "onaylandı", "1.800 TL iade", "bankanıza", "Geçmiş olsun.", "0535 000 00 00"]) expect(t).toContain(s);
    expect(cancelDecisionText({ decision: "onayla", ad: "A", kod: "NK1", tur: "T", refund: 0, currency: "TRY", card: false, message: "", telefon: "x" })).toContain("iade tutarı bulunmamaktadır");
  });
  it("ret: açıklama ve 'rezervasyonunuz devam etmektedir'; satır sonu temizlenir", () => {
    const t = cancelDecisionText({ decision: "reddet", ad: "Ali", kod: "NK2", tur: "T", refund: 0, currency: "TRY", card: false, message: "5 gün kala\niade yok", telefon: "x" });
    expect(t).toContain("onaylanamadı"); expect(t).toContain("devam etmektedir"); expect(t).not.toMatch(/\n/);
  });
  it("gün hesabı", () => { expect(daysUntilDate("2027-03-06", new Date("2027-03-01T00:00:00Z"))).toBeGreaterThanOrEqual(5); });
});

describe("iptal talebine karşılık (veritabanı)", () => {
  beforeAll(async () => { await import("@/lib/db").then(({ db }) => db()); });

  it("onay: rezervasyon iptal olur, iade kaydedilir, kayıt 'onaylandı' olur", async () => {
    await ins("NK0000000000000A", "odendi", 1);
    const { decideCancellation, listCancelItems, pendingCancelCount } = await import("@/lib/cancel-requests");
    expect(pendingCancelCount()).toBe(1);
    expect(listCancelItems("bekliyor")[0].log.reason).toBe("Plan değişti");
    const r = decideCancellation("NK0000000000000A", "onayla", { refund: 1500, message: "", actor: "ali" });
    expect(r.ok).toBe(true);
    expect(await row("NK0000000000000A")).toMatchObject({ status: "iptal", payment_status: "iade", refund_amount: 1500, cancel_requested_at: null });
    const done = listCancelItems("sonuc")[0];
    expect(done.log).toMatchObject({ status: "onaylandi", refund: 1500, decided_by: "ali" });
    expect(pendingCancelCount()).toBe(0);
  });

  it("iade tutarı toplamı aşamaz; ödenmemiş rezervasyonda iade 0 kaydedilir", async () => {
    await ins("NK0000000000000B", "odendi");
    const { decideCancellation } = await import("@/lib/cancel-requests");
    expect(decideCancellation("NK0000000000000B", "onayla", { refund: 2500, actor: "a" }).ok).toBe(false);
    expect((await row("NK0000000000000B")).status).toBe("onaylandi");
    await ins("NK0000000000000C", "bekliyor");
    expect(decideCancellation("NK0000000000000C", "onayla", { refund: 999, actor: "a" }).ok).toBe(true);
    expect(await row("NK0000000000000C")).toMatchObject({ status: "iptal", payment_status: "bekliyor", refund_amount: 0 });
  });

  it("ret: açıklama zorunlu; reddedilince rezervasyon devam eder, talep kapanır ve yanıt saklanır", async () => {
    const { decideCancellation, latestCancelDecision } = await import("@/lib/cancel-requests");
    expect(decideCancellation("NK0000000000000B", "reddet", { message: "  ", actor: "a" })).toMatchObject({ ok: false });
    expect((await row("NK0000000000000B")).cancel_requested_at).not.toBeNull();
    const r = decideCancellation("NK0000000000000B", "reddet", { message: "Hareketimize 5 gün kala iade yapılamıyor.", actor: "a" });
    expect(r.ok).toBe(true);
    expect(await row("NK0000000000000B")).toMatchObject({ status: "onaylandi", cancel_requested_at: null });
    expect(latestCancelDecision("NK0000000000000B")).toMatchObject({ status: "reddedildi", response: "Hareketimize 5 gün kala iade yapılamıyor." });
  });

  it("sonuçlanmış talebe ikinci kez karşılık verilemez", async () => {
    const { decideCancellation } = await import("@/lib/cancel-requests");
    expect(decideCancellation("NK0000000000000A", "onayla", { refund: 1, actor: "a" })).toMatchObject({ ok: false });
    expect(decideCancellation("NK0000000000000F", "reddet", { message: "yok yok", actor: "a" })).toMatchObject({ ok: false });
  });
});
