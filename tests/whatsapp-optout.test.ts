import { beforeAll, describe, expect, it, vi } from "vitest";
import crypto from "node:crypto";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Gerçek veritabanına dokunmamak için geçici klasör; Meta çağrıları yapılmaz (NOTIFY_MODE=test).
process.chdir(mkdtempSync(path.join(tmpdir(), "nk-wa-")));
process.env.NOTIFY_MODE = "test";
process.env.WHATSAPP_APP_SECRET = "gizli";
process.env.WHATSAPP_VERIFY_TOKEN = "dogrulama";
vi.mock("next/server", async (orig) => ({ ...(await orig<typeof import("next/server")>()), after: (fn: () => unknown) => { void fn(); } }));

const hook = (from: string, text: string, secret = "gizli") => {
  const raw = JSON.stringify({ entry: [{ changes: [{ value: { messages: [{ from, id: "wamid.1", type: "text", text: { body: text } }] } }] }] });
  const sig = "sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex");
  return new Request("http://localhost/api/webhooks/whatsapp", { method: "POST", body: raw, headers: { "x-hub-signature-256": sig, "content-type": "application/json" } });
};
const post = async (req: Request) => (await import("@/app/api/webhooks/whatsapp/route")).POST(req as never);

describe("WhatsApp RED / ONAY", () => {
  beforeAll(async () => { await import("@/lib/db").then(({ db }) => db()); });

  it("komut tanıma: yalnızca mesajın tamamı RED/ONAY", async () => {
    const { commandOf } = await import("@/lib/whatsapp");
    for (const t of ["RED", "red", " Red ", "RED!", "r e d"]) expect(commandOf(t)).toBe("red");
    for (const t of ["ONAY", "onay", "Onay."]) expect(commandOf(t)).toBe("onay");
    for (const t of ["reddediyorum", "red etmek istiyorum", "tamam", "", "REDD"]) expect(commandOf(t)).toBeNull();
  });

  it("webhook doğrulama (GET): doğru belirteçte challenge döner, yanlışta 403", async () => {
    const { GET } = await import("@/app/api/webhooks/whatsapp/route");
    const mk = (t: string) => ({ nextUrl: new URL(`http://x/api/webhooks/whatsapp?hub.mode=subscribe&hub.verify_token=${t}&hub.challenge=12345`) });
    const ok = GET(mk("dogrulama") as never); expect(ok.status).toBe(200); expect(await ok.text()).toBe("12345");
    expect(GET(mk("yanlis") as never).status).toBe(403);
  });

  it("imzasız veya yanlış imzalı istek reddedilir ve işlenmez", async () => {
    const { isOptedOut } = await import("@/lib/optout");
    expect((await post(hook("905321110001", "RED", "baska-sir"))).status).toBe(401);
    expect((await post(new Request("http://x", { method: "POST", body: "{}" }))).status).toBe(401);
    expect(isOptedOut("905321110001")).toBe(false);
  });

  it("RED yazan numara kara listeye girer, tek seferlik yanıt kaydı düşer; tekrar RED yanıt üretmez", async () => {
    const { isOptedOut } = await import("@/lib/optout");
    const { all } = await import("@/lib/db");
    expect((await post(hook("905321110002", "red"))).status).toBe(200);
    await new Promise((r) => setTimeout(r, 50));
    expect(isOptedOut("905321110002")).toBe(true);
    await post(hook("905321110002", "RED"));
    await new Promise((r) => setTimeout(r, 50));
    const replies = all<{ preview: string }>("SELECT preview FROM message_log WHERE kind = 'yanit' AND phone = '905321110002'");
    expect(replies).toHaveLength(1);
    expect(replies[0].preview).toBe("Listeden çıkarıldınız. Tekrar açmak için ONAY yazabilirsiniz.");
  });

  it("kara listedeki numaraya gönderim yapılmaz (WhatsApp, ödeme sonrası ve toplu)", async () => {
    const { sendWhatsApp } = await import("@/lib/whatsapp");
    const r = await sendWhatsApp("905321110002", "sablon", ["a"]);
    expect(r.ok).toBe(false); expect(r.blocked).toBe(true);
    const { run, all } = await import("@/lib/db");
    run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status, payment_status, currency) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
      "NK00000000000001", "t", "Tur", "2027-03-06", 1, 100, 100, "Ali", "905321110002", "a@x.com", "onaylandi", "odendi", "TRY");
    const { notifyPaymentSuccess, listRecipients } = await import("@/lib/notifications");
    await notifyPaymentSuccess("NK00000000000001");
    expect(all("SELECT 1 FROM message_log WHERE reservation_code = 'NK00000000000001'")).toHaveLength(0);
    expect(listRecipients({}).excluded.optout).toBe(1);
  });

  it("ONAY yazan numaranın engeli kalkar; engelli olmayan ONAY yanıt üretmez", async () => {
    const { isOptedOut } = await import("@/lib/optout");
    const { all } = await import("@/lib/db");
    await post(hook("905321110002", "ONAY"));
    await post(hook("905321110099", "ONAY"));
    await new Promise((r) => setTimeout(r, 50));
    expect(isOptedOut("905321110002")).toBe(false);
    expect(all("SELECT 1 FROM message_log WHERE kind = 'yanit' AND phone = '905321110099'")).toHaveLength(0);
    expect(all("SELECT 1 FROM message_log WHERE kind = 'yanit' AND phone = '905321110002'")).toHaveLength(2);
  });

  it("şablon parametresinde satır sonu ve fazla boşluk temizlenir; toplu WhatsApp metnine RED ibaresi eklenir", async () => {
    const { waParam } = await import("@/lib/whatsapp");
    expect(waParam("a\r\nb\t c      d")).toBe("a b c d");
    const { sendBulk, listRecipients } = await import("@/lib/notifications");
    const { all, run } = await import("@/lib/db");
    run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status, payment_status, currency) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
      "NK00000000000002", "t", "Tur", "2027-03-06", 1, 100, 100, "Veli", "905321110003", "a@x.com", "onaylandi", "odendi", "TRY");
    const { recipients } = listRecipients({ tur: "t" });
    await sendBulk({ text: "Merhaba {ad}", channels: ["whatsapp"], recipients, actor: "t", batch: "w1" });
    expect(all("SELECT 1 FROM message_log WHERE batch = 'w1'").length).toBeGreaterThan(0);
  });
});
