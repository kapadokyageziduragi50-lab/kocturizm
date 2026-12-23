import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Gerçek veritabanına dokunmamak için geçici klasörde çalışır (db.ts .data'yı cwd'den açar).
process.chdir(mkdtempSync(path.join(tmpdir(), "nk-pay-")));

async function setup(code: string, o: { old?: boolean } = {}) {
  const { run } = await import("@/lib/db");
  const { getTours } = await import("@/lib/tour-store");
  const tour = getTours().find((t) => t.departures.length > 0)!;
  run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, online, currency, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,1,'TRY', datetime('now', ?))",
    code, tour.slug, tour.title, tour.departures[0], 2, 1000, 2000, "Deneme Kişi", "905321112233", "a@example.com", o.old ? "-45 minutes" : "-1 minutes");
  return { tour, payments: await import("@/lib/payments"), run, one: (await import("@/lib/db")).one };
}
const paid = (code: string, id: string, extra = {}) => ({ status: "success", paymentStatus: "SUCCESS", paymentId: id, paidPrice: 2000, currency: "TRY", basketId: code, ...extra });
type Row = { status: string; payment_status: string; note: string | null };

describe("ödeme sonucu", () => {
  it("yeni deneme başlatılsa da ilk oturumdaki ödeme eşleşir; ikinci çekim uyarılır", async () => {
    const code = "NK000000000000A1";
    const { payments } = await setup(code);
    payments.recordAttempt(code, "t1"); payments.recordAttempt(code, "t2");
    expect(payments.applyPaymentResult("t1", paid(code, "P1"))).toMatchObject({ ok: true, already: false });
    expect(payments.applyPaymentResult("t1", paid(code, "P1"))).toEqual({ ok: true, code, already: true });
    expect(payments.applyPaymentResult("t2", paid(code, "P2"))).toMatchObject({ ok: true, already: true, alert: expect.stringContaining("İkinci kez") });
  });

  it("incelemedeki ödeme onaylanmaz", async () => {
    const code = "NK000000000000A2";
    const { payments, one } = await setup(code);
    payments.recordAttempt(code, "t3");
    expect(payments.applyPaymentResult("t3", paid(code, "P3", { fraudStatus: 0 }))).toMatchObject({ ok: false, review: true });
    expect(payments.underReview(code)).toBe(true);
    expect(one<Row>("SELECT * FROM reservations WHERE code = ?", code)).toMatchObject({ payment_status: "bekliyor" });
  });

  it("süresi dolmuş rezervasyonda yer kalmadıysa ödeme kaydedilir ama onaylanmaz", async () => {
    const code = "NK000000000000A3";
    const { tour, payments, run, one } = await setup(code, { old: true });
    run("INSERT INTO departure_overrides (tour_slug, date, capacity) VALUES (?,?,0) ON CONFLICT(tour_slug, date) DO UPDATE SET capacity = 0", tour.slug, tour.departures[0]);
    payments.recordAttempt(code, "t4");
    expect(payments.applyPaymentResult("t4", paid(code, "P4"))).toMatchObject({ ok: true, alert: expect.stringContaining("kontenjan") });
    const row = one<Row>("SELECT * FROM reservations WHERE code = ?", code)!;
    expect(row).toMatchObject({ payment_status: "odendi", status: "beklemede" });
    expect(row.note).toContain("ÖDEME UYARISI");
  });
});
