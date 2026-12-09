import { after } from "next/server";
import { NextResponse, type NextRequest } from "next/server";
import { audit } from "@/lib/audit";
import { run } from "@/lib/db";
import { addOptout, removeOptout } from "@/lib/optout";
import { normalizePhone } from "@/lib/notify-text";
import { REPLY_ONAY, REPLY_RED, commandOf, parseInbound, sendWhatsAppReply, verifySignature } from "@/lib/whatsapp";
import { safeEqual } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Meta webhook doğrulaması: WHATSAPP_VERIFY_TOKEN ile eşleşirse hub.challenge aynen döner. */
export function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams, token = process.env.WHATSAPP_VERIFY_TOKEN ?? "";
  if (token && q.get("hub.mode") === "subscribe" && safeEqual(q.get("hub.verify_token") ?? "", token)) return new NextResponse(q.get("hub.challenge") ?? "", { status: 200 });
  return new NextResponse("forbidden", { status: 403 });
}

/** Gelen mesajlar: "RED" → kara liste + tek seferlik yanıt; "ONAY" → engeli kaldır. İmza (X-Hub-Signature-256) doğrulanmadan hiçbir şey işlenmez. */
export async function POST(req: NextRequest) {
  const secret = process.env.WHATSAPP_APP_SECRET ?? "";
  if (!secret) return new NextResponse("WHATSAPP_APP_SECRET tanımlı değil", { status: 503 });
  const raw = await req.text();
  if (!verifySignature(raw, req.headers.get("x-hub-signature-256"), secret)) return new NextResponse("invalid signature", { status: 401 });
  let body: unknown;
  try { body = JSON.parse(raw); } catch { return new NextResponse("bad request", { status: 400 }); }
  for (const m of parseInbound(body)) {
    const cmd = commandOf(m.text), phone = normalizePhone(m.from);
    if (!cmd || !phone) continue;
    // Meta aynı olayı tekrar gönderebilir: yanıt yalnızca durum gerçekten değiştiğinde verilir
    const changed = cmd === "red" ? addOptout(phone, "whatsapp", "RED yanıtı") : removeOptout(phone);
    if (!changed) continue;
    audit("whatsapp", cmd === "red" ? "mesaj.red" : "mesaj.onay", phone);
    const text = cmd === "red" ? REPLY_RED : REPLY_ONAY;
    after(async () => {
      const r = await sendWhatsAppReply(phone, text);
      run("INSERT INTO message_log (channel, kind, phone, status, provider_id, error, preview, actor) VALUES ('whatsapp', 'yanit', ?, ?, ?, ?, ?, 'webhook')",
        phone, r.ok ? (process.env.NOTIFY_MODE === "test" ? "simulasyon" : "gonderildi") : "hata", r.id ?? null, r.error ?? null, text);
    });
  }
  return new NextResponse("ok", { status: 200 }); // Meta'ya hemen 200 dönülmeli
}
