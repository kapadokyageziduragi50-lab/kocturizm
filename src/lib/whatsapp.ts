import crypto from "node:crypto";
import { isOptedOut } from "./optout";
import { OPTOUT_NOTE, normalizePhone } from "./notify-text";
export { OPTOUT_NOTE };

/** Meta WhatsApp Cloud API: gönderim (şablon ve serbest metin), webhook imza doğrulama ve gelen mesaj ayrıştırma. */
export const REPLY_RED = "Listeden çıkarıldınız. Tekrar açmak için ONAY yazabilirsiniz.";
export const REPLY_ONAY = "Mesaj listesine yeniden eklendiniz. Teşekkür ederiz.";

const testMode = () => process.env.NOTIFY_MODE === "test";
export const waConfig = () => (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID
  ? { token: process.env.WHATSAPP_TOKEN, phoneId: process.env.WHATSAPP_PHONE_NUMBER_ID, lang: process.env.WHATSAPP_TEMPLATE_LANG ?? "tr", tplPayment: process.env.WHATSAPP_TEMPLATE_PAYMENT ?? "", tplBulk: process.env.WHATSAPP_TEMPLATE_BULK ?? "", tplProgram: process.env.WHATSAPP_TEMPLATE_PROGRAM ?? "" }
  : null);

export interface WaResult { ok: boolean; id?: string; error?: string; blocked?: boolean }

/** Şablon parametreleri: Meta satır sonu/sekme ve 4+ ardışık boşluğa izin vermez (132018 hatası). */
export const waParam = (s: string, max = 900) => s.replace(/[\r\n\t]+/g, " ").replace(/ {2,}/g, " ").trim().slice(0, max);

async function call(phoneId: string, token: string, payload: object): Promise<WaResult> {
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(phoneId)}/messages`, {
      method: "POST", signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ messaging_product: "whatsapp", ...payload }),
    });
    const j = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
    if (res.ok && j.messages?.[0]?.id) return { ok: true, id: j.messages[0].id };
    return { ok: false, error: `WhatsApp: ${j.error?.message ?? res.status}`.slice(0, 140) };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message.slice(0, 120) : "bağlantı hatası" }; }
}

/**
 * Onaylı şablonla mesaj gönderir. Numara "RED" listesindeyse HİÇBİR İSTEK YAPILMAZ (blocked: true).
 */
export async function sendWhatsApp(phone: string, template: string, params: string[]): Promise<WaResult> {
  const p = normalizePhone(phone);
  if (!p) return { ok: false, error: "Geçersiz telefon" };
  if (isOptedOut(p)) return { ok: false, blocked: true, error: "Kara listede (RED)" };
  if (testMode()) return { ok: true, id: "test" };
  const c = waConfig();
  if (!c) return { ok: false, error: "WhatsApp tanımlı değil" };
  if (!template) return { ok: false, error: "WhatsApp şablon adı tanımlı değil" };
  return call(c.phoneId, c.token, { to: p, type: "template", template: { name: template, language: { code: c.lang }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text: waParam(text) })) }] } });
}

/**
 * Belge başlıklı onaylı şablonla dosya gönderir (ör. tur programı .docx). Meta dosyayı `link` adresinden kendisi indirir, bu yüzden adres internetten erişilebilir olmalıdır.
 * Numara "RED" listesindeyse istek yapılmaz.
 */
export async function sendWhatsAppDocument(phone: string, template: string, doc: { link: string; filename: string }, params: string[]): Promise<WaResult> {
  const p = normalizePhone(phone);
  if (!p) return { ok: false, error: "Geçersiz telefon" };
  if (isOptedOut(p)) return { ok: false, blocked: true, error: "Kara listede (RED)" };
  if (testMode()) return { ok: true, id: "test" };
  const c = waConfig();
  if (!c) return { ok: false, error: "WhatsApp tanımlı değil" };
  if (!template) return { ok: false, error: "WhatsApp şablon adı tanımlı değil" };
  return call(c.phoneId, c.token, { to: p, type: "template", template: { name: template, language: { code: c.lang }, components: [{ type: "header", parameters: [{ type: "document", document: { link: doc.link, filename: doc.filename } }] }, { type: "body", parameters: params.map((text) => ({ type: "text", text: waParam(text) })) }] } });
}

/** Müşterinin az önce yazdığı konuşma penceresinde (24 saat) serbest metin yanıtı — yalnızca RED/ONAY yanıtları için; liste denetimi yapmaz. */
export async function sendWhatsAppReply(phone: string, text: string): Promise<WaResult> {
  const p = normalizePhone(phone);
  if (!p) return { ok: false, error: "Geçersiz telefon" };
  if (testMode()) return { ok: true, id: "test" };
  const c = waConfig();
  if (!c) return { ok: false, error: "WhatsApp tanımlı değil" };
  return call(c.phoneId, c.token, { to: p, type: "text", text: { body: text.slice(0, 1000) } });
}

// ---- Webhook ----
export type WaCommand = "red" | "onay" | null;
/** Mesajın tamamı RED veya ONAY ise (büyük/küçük harf, noktalama ve boşluk önemsiz) komut döner. "reddediyorum" gibi cümleler komut sayılmaz. */
export function commandOf(text: string): WaCommand {
  const t = String(text ?? "").toLocaleUpperCase("tr-TR").replace(/[^A-ZÇĞİÖŞÜ]/g, "");
  return t === "RED" ? "red" : t === "ONAY" ? "onay" : null;
}

/** X-Hub-Signature-256 başlığını uygulama gizli anahtarıyla doğrular (zamanlama saldırısına karşı sabit süreli karşılaştırma). */
export function verifySignature(raw: string, header: string | null, secret: string): boolean {
  if (!header || !secret) return false;
  const want = Buffer.from("sha256=" + crypto.createHmac("sha256", secret).update(raw).digest("hex"));
  const got = Buffer.from(header);
  return want.length === got.length && crypto.timingSafeEqual(want, got);
}

export interface InboundMessage { from: string; text: string; id: string }
/** Meta webhook gövdesinden gelen METİN mesajlarını çıkarır; diğer türler (görsel, durum bildirimi) yok sayılır. */
export function parseInbound(body: unknown): InboundMessage[] {
  const out: InboundMessage[] = [];
  const entries = (body as { entry?: unknown[] } | null)?.entry;
  if (!Array.isArray(entries)) return out;
  for (const e of entries) for (const ch of ((e as { changes?: unknown[] }).changes ?? []) as { value?: { messages?: { from?: string; id?: string; type?: string; text?: { body?: string } }[] } }[])
    for (const m of ch.value?.messages ?? []) if (m.type === "text" && m.from && typeof m.text?.body === "string") out.push({ from: String(m.from), text: m.text.body.slice(0, 500), id: String(m.id ?? "") });
  return out;
}
