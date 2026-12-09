import { describe, expect, it, beforeAll } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Gerçek veritabanına dokunmamak için geçici klasörde çalışır (db.ts .data'yı cwd'den açar).
const dir = mkdtempSync(path.join(tmpdir(), "nk-notify-"));
process.chdir(dir);
process.env.NOTIFY_MODE = "test";
process.env.NOTIFY_CHANNELS = "sms,whatsapp";
process.env.NEXT_PUBLIC_SITE_URL = "https://site.example";

const ins = (code: string, phone: string, pay: string, status = "onaylandi", departure = "2027-03-06", slug = "tur-a") =>
  import("@/lib/db").then(({ run }) => run(
    "INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status, payment_status, boarding, currency) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
    code, slug, "Deneme Turu", departure, 2, 1000, 2000, "Ayşe Yılmaz", phone, "a@example.com", status, pay, "Niğde Otogarı", "TRY"));

describe("bildirim akışı (test modu)", () => {
  beforeAll(async () => {
    await ins("NK0000000000000A", "905321112233", "odendi");
    await ins("NK0000000000000B", "905321112234", "bekliyor");
    await ins("NK0000000000000C", "905321112235", "odendi", "iptal");
    await ins("NK0000000000000D", "905321112236", "odendi", "onaylandi", "2027-09-01", "tur-b");
  });

  it("ödeme sonrası her kanaldan bir kez mesaj kaydı düşer; tekrar çağrılınca çoğalmaz", async () => {
    const { notifyPaymentSuccess } = await import("@/lib/notifications");
    const { all } = await import("@/lib/db");
    await notifyPaymentSuccess("NK0000000000000A");
    await notifyPaymentSuccess("NK0000000000000A");
    const rows = all<{ channel: string; status: string; preview: string }>("SELECT channel, status, preview FROM message_log WHERE reservation_code = 'NK0000000000000A' AND kind = 'odeme'");
    expect(rows.map((r) => r.channel).sort()).toEqual(["sms", "whatsapp"]);
    expect(rows.every((r) => r.status === "simulasyon")).toBe(true);
    expect(rows[0].preview).toContain("NK0000000000000A");
    expect(rows[0].preview).toContain("https://site.example/rezervasyon/NK0000000000000A");
  });

  it("ödenmemiş rezervasyon için mesaj gitmez", async () => {
    const { notifyPaymentSuccess } = await import("@/lib/notifications");
    const { all } = await import("@/lib/db");
    await notifyPaymentSuccess("NK0000000000000B");
    expect(all("SELECT 1 FROM message_log WHERE reservation_code = 'NK0000000000000B'")).toHaveLength(0);
  });

  it("alıcı listesi: iptal ve ödenmemişler hariç; tur/tarih filtresi; mesaj almak istemeyenler hariç", async () => {
    const { listRecipients } = await import("@/lib/notifications");
    const { run } = await import("@/lib/db");
    expect(listRecipients({}).recipients.map((r) => r.phone).sort()).toEqual(["905321112233", "905321112236"]);
    expect(listRecipients({ paidOnly: false }).recipients.map((r) => r.phone)).toContain("905321112234");
    expect(listRecipients({ tur: "tur-b" }).recipients.map((r) => r.phone)).toEqual(["905321112236"]);
    expect(listRecipients({ from: "2027-06-01" }).recipients.map((r) => r.phone)).toEqual(["905321112236"]);
    run("INSERT INTO message_optout (phone) VALUES (?)", "905321112233");
    const r = listRecipients({});
    expect(r.recipients.map((x) => x.phone)).toEqual(["905321112236"]);
    expect(r.excluded.optout).toBe(1);
  });

  it("toplu gönderim her alıcı/kanal için kayıt düşer ve yer tutucuları doldurur", async () => {
    const { listRecipients, sendBulk } = await import("@/lib/notifications");
    const { all } = await import("@/lib/db");
    const { recipients } = listRecipients({});
    await sendBulk({ text: "Merhaba {ad}, {tur} için {tarih}.", channels: ["sms"], recipients, actor: "test", batch: "b1" });
    const rows = all<{ preview: string; kind: string }>("SELECT preview, kind FROM message_log WHERE batch = 'b1'");
    expect(rows).toHaveLength(1);
    expect(rows[0].preview).toBe("Merhaba Ayşe, Deneme Turu için 01.09.2027.");
    expect(rows[0].kind).toBe("toplu");
  });
});
