import { one, run, type ReservationRow } from "./db";
import { toWebhookPayload } from "./passenger-export";

export type SyncResult = { ok: true } | { ok: false; skipped?: boolean; error: string };

function webhookUrl(): URL | null {
  const raw = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  if (!raw) return null;
  try {
    const u = new URL(raw);
    const local = u.hostname === "localhost" || u.hostname === "127.0.0.1";
    return u.protocol === "https:" || (local && u.protocol === "http:") ? u : null;
  } catch { return null; }
}

/** Kişisel veriyi loglamamak için TC/Pasaport ve telefon maskelenir. */
const forLog = (p: Record<string, string | number>) => ({ ...p, "TC/Pasaport No": "***", Telefon: String(p["Telefon"]).replace(/\d(?=\d{3})/g, "•") });

/**
 * Rezervasyonu Google Sheets web kancasına JSON olarak gönderir.
 * URL boşsa hata vermez, yalnızca (maskeli) konsola yazar. Sonuç rezervasyon satırına işlenir.
 */
export async function syncReservation(code: string): Promise<SyncResult> {
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
  if (!r) return { ok: false, error: "Rezervasyon bulunamadı" };
  const payload = toWebhookPayload(r);
  const url = webhookUrl();

  if (!url) {
    const why = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ? "geçersiz (https gerekli)" : "tanımlı değil";
    console.log(`[sheets] GOOGLE_SHEETS_WEBHOOK_URL ${why}; gönderim atlandı:`, JSON.stringify(forLog(payload)));
    return { ok: false, skipped: true, error: `Web kancası URL'si ${why}` };
  }

  try {
    const secret = process.env.GOOGLE_SHEETS_WEBHOOK_SECRET;
    const res = await fetch(url, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(secret ? { ...payload, secret } : payload),
      signal: AbortSignal.timeout(10_000), redirect: "follow",
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    run("UPDATE reservations SET synced_at = CURRENT_TIMESTAMP, sync_error = NULL WHERE code = ?", code);
    return { ok: true };
  } catch (e) {
    const msg = (e instanceof Error ? e.message : String(e)).slice(0, 200);
    console.error("[sheets] gönderim hatası:", msg);
    run("UPDATE reservations SET sync_error = ? WHERE code = ?", msg, code);
    return { ok: false, error: msg };
  }
}
