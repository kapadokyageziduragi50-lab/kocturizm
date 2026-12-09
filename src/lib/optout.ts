import { all, one, run } from "./db";
import { normalizePhone } from "./notify-text";

/** "RED" (mesaj almak istemiyorum) listesi — kalıcı (SQLite message_optout). Telefonlar 905XXXXXXXXX biçiminde saklanır. */
export interface OptoutRow { phone: string; created_at: string; note: string | null; source: string | null }

export function isOptedOut(phone: string): boolean {
  const p = normalizePhone(phone);
  return !!p && !!one("SELECT 1 FROM message_optout WHERE phone = ?", p);
}

/** Listeye ekler; numara yeni eklendiyse true (zaten varsa false, geçersizse false). source: whatsapp | yonetim */
export function addOptout(phone: string, source: "whatsapp" | "yonetim", note = ""): boolean {
  const p = normalizePhone(phone);
  if (!p) return false;
  return Number(run("INSERT OR IGNORE INTO message_optout (phone, note, source) VALUES (?, ?, ?)", p, note.slice(0, 100), source).changes) > 0;
}

/** Engeli kaldırır; numara listedeydiyse true. */
export function removeOptout(phone: string): boolean {
  const p = normalizePhone(phone);
  return !!p && Number(run("DELETE FROM message_optout WHERE phone = ?", p).changes) > 0;
}

export const listOptouts = (limit = 200) => all<OptoutRow>("SELECT phone, created_at, note, source FROM message_optout ORDER BY created_at DESC LIMIT ?", limit);
export const optoutSet = () => new Set(all<{ phone: string }>("SELECT phone FROM message_optout").map((o) => o.phone));
