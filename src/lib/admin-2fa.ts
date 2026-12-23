import { decryptField, encryptField } from "./crypto";
import { one, run } from "./db";
import { envAdminName } from "./auth";
import { totpStep } from "./totp";
import { deleteSetting, getSetting, setSetting } from "./site-settings";

/** Çözülmüş TOTP sırrı (yoksa null). Ortam hesabı settings'te, diğerleri admin_users'ta saklanır. */
export function getTotpSecret(username: string): string | null {
  try {
    const enc = username === envAdminName() && process.env.ADMIN_PASSWORD ? getSetting(`totp:${username}`) : one<{ totp_secret: string | null }>("SELECT totp_secret FROM admin_users WHERE username = ?", username)?.totp_secret;
    return enc ? decryptField(enc) : null;
  } catch { return null; }
}
/** Kodu doğrular ve tüketir: aynı (veya daha eski) kod tekrar kabul edilmez. */
export function consumeTotp(username: string, secret: string, code: string): boolean {
  const step = totpStep(secret, code);
  if (step === null || step <= Number(getSetting(`totpused:${username}`) ?? 0)) return false;
  setSetting(`totpused:${username}`, String(step));
  return true;
}
export function setTotpSecret(username: string, secret: string | null) {
  const isEnv = username === envAdminName() && !!process.env.ADMIN_PASSWORD;
  if (isEnv) { if (secret) setSetting(`totp:${username}`, encryptField(secret)); else deleteSetting(`totp:${username}`); }
  else run("UPDATE admin_users SET totp_secret = ? WHERE username = ?", secret ? encryptField(secret) : null, username);
}
