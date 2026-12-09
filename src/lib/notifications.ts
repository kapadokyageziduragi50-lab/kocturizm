import crypto from "node:crypto";
import { all, one, run, type ReservationRow } from "./db";
import { getCompany } from "./site-settings";
import { siteBase } from "./mail";
import { formatTourDate } from "./passenger-export";
import { firstName, normalizePhone, paymentSms, paymentWhatsAppParams, renderTemplate, type MessageVars } from "./notify-text";

/**
 * Müşteri bildirimleri: ödeme sonrası rezervasyon kodu + tur bilgisi (SMS / WhatsApp) ve yönetimden toplu bilgilendirme.
 * Sağlayıcılar ortam değişkenleriyle ayarlanır (.env.example). Hiçbiri tanımlı değilse hiçbir şey gönderilmez, kayıt "atlandı" düşer.
 * NOTIFY_MODE=test: API çağrılmaz, mesaj "simülasyon" olarak kaydedilir (arayüzü denemek için).
 */
export type Channel = "sms" | "whatsapp";
export const CHANNELS: Channel[] = ["sms", "whatsapp"];
export const CHANNEL_NAMES: Record<Channel, string> = { sms: "SMS", whatsapp: "WhatsApp" };
const testMode = () => process.env.NOTIFY_MODE === "test";

const netgsm = () => (process.env.NETGSM_USERCODE && process.env.NETGSM_PASSWORD ? { user: process.env.NETGSM_USERCODE, pass: process.env.NETGSM_PASSWORD, header: process.env.NETGSM_HEADER ?? "" } : null);
const wa = () => (process.env.WHATSAPP_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID ? { token: process.env.WHATSAPP_TOKEN, phoneId: process.env.WHATSAPP_PHONE_NUMBER_ID, lang: process.env.WHATSAPP_TEMPLATE_LANG ?? "tr", tplPayment: process.env.WHATSAPP_TEMPLATE_PAYMENT ?? "", tplBulk: process.env.WHATSAPP_TEMPLATE_BULK ?? "" } : null);

export function channelStatus(): Record<Channel, { ready: boolean; note: string }> {
  const t = testMode();
  return {
    sms: { ready: t || !!netgsm(), note: t ? "Test modu (gönderilmez)" : netgsm() ? "Netgsm tanımlı" : "NETGSM_USERCODE / NETGSM_PASSWORD tanımlı değil" },
    whatsapp: { ready: t || !!wa(), note: t ? "Test modu (gönderilmez)" : wa() ? (wa()!.tplPayment ? "WhatsApp Cloud API tanımlı" : "Tanımlı; WHATSAPP_TEMPLATE_PAYMENT şablon adı eksik") : "WHATSAPP_TOKEN / WHATSAPP_PHONE_NUMBER_ID tanımlı değil" },
  };
}
export const activeChannels = (): Channel[] => {
  const want = (process.env.NOTIFY_CHANNELS ?? "sms,whatsapp").split(",").map((s) => s.trim()) as Channel[];
  const st = channelStatus();
  return CHANNELS.filter((c) => want.includes(c) && st[c].ready);
};

interface Sent { ok: boolean; id?: string; error?: string }

async function sendSms(phone: string, text: string): Promise<Sent> {
  if (testMode()) return { ok: true, id: "test" };
  const c = netgsm();
  if (!c) return { ok: false, error: "SMS sağlayıcısı tanımlı değil" };
  const q = new URLSearchParams({ usercode: c.user, password: c.pass, gsmno: phone, message: text, msgheader: c.header, dil: "TR" });
  try {
    const res = await fetch(`https://api.netgsm.com.tr/sms/send/get/?${q}`, { signal: AbortSignal.timeout(15000) });
    const body = (await res.text()).trim();
    // Netgsm: "00 <işlem no>" = başarılı; diğer kodlar hata
    if (/^0[012]\b/.test(body)) return { ok: true, id: body.split(/\s+/)[1] };
    return { ok: false, error: `Netgsm yanıtı: ${body.slice(0, 60)}` };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message.slice(0, 120) : "bağlantı hatası" }; }
}

async function sendWhatsApp(phone: string, template: string, params: string[]): Promise<Sent> {
  if (testMode()) return { ok: true, id: "test" };
  const c = wa();
  if (!c) return { ok: false, error: "WhatsApp tanımlı değil" };
  if (!template) return { ok: false, error: "WhatsApp şablon adı tanımlı değil" };
  try {
    const res = await fetch(`https://graph.facebook.com/v21.0/${encodeURIComponent(c.phoneId)}/messages`, {
      method: "POST", signal: AbortSignal.timeout(15000), headers: { Authorization: `Bearer ${c.token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ messaging_product: "whatsapp", to: phone, type: "template", template: { name: template, language: { code: c.lang }, components: [{ type: "body", parameters: params.map((text) => ({ type: "text", text })) }] } }),
    });
    const j = (await res.json().catch(() => ({}))) as { messages?: { id: string }[]; error?: { message?: string } };
    if (res.ok && j.messages?.[0]?.id) return { ok: true, id: j.messages[0].id };
    return { ok: false, error: `WhatsApp: ${j.error?.message ?? res.status}`.slice(0, 140) };
  } catch (e) { return { ok: false, error: e instanceof Error ? e.message.slice(0, 120) : "bağlantı hatası" }; }
}

function logMsg(channel: Channel, kind: string, phone: string, r: Sent | { ok: false; skipped: string }, extra: { code?: string; preview?: string; actor?: string; batch?: string }) {
  const skipped = "skipped" in r;
  const status = skipped ? "atlandi" : r.ok ? (testMode() ? "simulasyon" : "gonderildi") : "hata";
  run("INSERT INTO message_log (channel, kind, reservation_code, phone, status, provider_id, error, preview, actor, batch) VALUES (?,?,?,?,?,?,?,?,?,?)",
    channel, kind, extra.code ?? null, phone, status, !skipped && r.ok ? (r.id ?? null) : null, skipped ? r.skipped : r.ok ? null : (r.error ?? null), (extra.preview ?? "").slice(0, 300), extra.actor ?? null, extra.batch ?? null);
  return status;
}

const optedOut = (phone: string) => !!one("SELECT 1 FROM message_optout WHERE phone = ?", phone);

export function varsOf(r: ReservationRow): MessageVars {
  return { ad: firstName(r.name), tur: r.tour_title, tarih: formatTourDate(r.departure), kod: r.code, kisi: r.people, binis: r.boarding ?? "", link: `${siteBase()}/rezervasyon/${r.code}` };
}

/**
 * Ödeme başarılı olunca (iyzico callback) çağrılır: rezervasyon kodu ve tur bilgisini müşterinin telefonuna yollar.
 * Aynı rezervasyon için aynı kanaldan en fazla bir kez gönderir (callback tekrarında çift mesaj gitmez). Hata fırlatmaz.
 */
export async function notifyPaymentSuccess(code: string) {
  try {
    const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
    if (!r || r.payment_status !== "odendi" || r.anonymized) return;
    const phone = normalizePhone(r.phone);
    const channels = activeChannels();
    if (!phone || !channels.length) {
      console.log(`[bildirim] ${code}: ${!phone ? "geçersiz telefon" : "SMS/WhatsApp tanımlı değil"}; mesaj gönderilmedi.`);
      return;
    }
    if (optedOut(phone)) return;
    const v = varsOf(r), agency = getCompany().agencyName;
    for (const ch of channels) {
      if (one("SELECT 1 FROM message_log WHERE reservation_code = ? AND kind = 'odeme' AND channel = ? AND status IN ('gonderildi','simulasyon')", code, ch)) continue;
      const text = paymentSms(v, agency);
      const res = ch === "sms" ? await sendSms(phone, text) : await sendWhatsApp(phone, wa()?.tplPayment ?? "", paymentWhatsAppParams(v));
      const st = logMsg(ch, "odeme", phone, res, { code, preview: text });
      if (st === "hata") console.error(`[bildirim] ${code} ${ch} hatası:`, "error" in res ? res.error : "");
    }
  } catch (e) { console.error("[bildirim] beklenmeyen hata:", e instanceof Error ? e.message : e); }
}

// ---- Toplu bilgilendirme (yönetim) ----
export interface AudienceFilter { tur?: string; from?: string; to?: string; paidOnly?: boolean }
export interface Recipient { phone: string; name: string; vars: MessageVars }
export const MAX_BULK = 500;

const iso = (v: FormDataEntryValue | null | undefined) => { const s = String(v ?? ""); return /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ""; };
/** Form/URL parametrelerinden alıcı filtresi (tür, tarih aralığı, yalnızca ödenenler). */
export const filterOf = (get: (k: string) => FormDataEntryValue | null | undefined): AudienceFilter => ({
  tur: String(get("tur") ?? "").slice(0, 100) || undefined, from: iso(get("from")) || undefined, to: iso(get("to")) || undefined, paidOnly: get("paidOnly") !== "0",
});

/** Geçmiş müşteriler: telefon başına son rezervasyon; iptaller, anonimleştirilenler ve mesaj almak istemeyenler hariç. */
export function listRecipients(f: AudienceFilter): { recipients: Recipient[]; excluded: { optout: number; invalid: number } } {
  const rows = all<ReservationRow>("SELECT * FROM reservations WHERE anonymized = 0 AND status != 'iptal' ORDER BY id");
  const last = new Map<string, ReservationRow>();
  let invalid = 0;
  for (const r of rows) {
    if (f.tur && r.tour_slug !== f.tur) continue;
    if (f.from && r.departure < f.from) continue;
    if (f.to && r.departure > f.to) continue;
    if (f.paidOnly !== false && r.payment_status !== "odendi") continue;
    const p = normalizePhone(r.phone);
    if (!p) { invalid++; continue; }
    last.set(p, r);
  }
  const optout = new Set(all<{ phone: string }>("SELECT phone FROM message_optout").map((o) => o.phone));
  let nOpt = 0;
  const recipients: Recipient[] = [];
  for (const [phone, r] of last) { if (optout.has(phone)) { nOpt++; continue; } recipients.push({ phone, name: r.name, vars: varsOf(r) }); }
  return { recipients, excluded: { optout: nOpt, invalid } };
}

/** Toplu mesajı sırayla gönderir (küçük gecikmeyle); her alıcı için kayıt düşer. Arka planda (after) çağrılmalıdır. */
export async function sendBulk(opts: { text: string; channels: Channel[]; recipients: Recipient[]; actor: string; batch: string }) {
  const company = getCompany();
  const footer = `\nİstemiyorsanız ${company.telefon} numarasına bildirin.`;
  for (const rc of opts.recipients) {
    const body = renderTemplate(opts.text, rc.vars);
    for (const ch of opts.channels) {
      const res = ch === "sms" ? await sendSms(rc.phone, `${company.agencyName}: ${body}${footer}`) : await sendWhatsApp(rc.phone, wa()?.tplBulk ?? "", [body.slice(0, 900)]);
      logMsg(ch, "toplu", rc.phone, res, { code: rc.vars.kod, preview: body, actor: opts.actor, batch: opts.batch });
    }
    await new Promise((r) => setTimeout(r, 120));
  }
}

export const newBatchId = () => crypto.randomBytes(6).toString("hex");
export interface LogRow { id: number; at: string; channel: Channel; kind: string; reservation_code: string | null; phone: string; status: string; error: string | null; preview: string | null; actor: string | null; batch: string | null }
export const recentLog = (n = 60) => all<LogRow>("SELECT * FROM message_log ORDER BY id DESC LIMIT ?", n);
export const logSummary = () => all<{ status: string; n: number }>("SELECT status, COUNT(*) AS n FROM message_log GROUP BY status");
