import crypto from "node:crypto";

let cached: Buffer | null = null;
function key() {
  if (cached) return cached;
  const secret = process.env.DATA_ENCRYPTION_KEY ?? process.env.AUTH_SECRET;
  if (!secret && process.env.NODE_ENV === "production") throw new Error("DATA_ENCRYPTION_KEY (veya AUTH_SECRET) tanımlanmalı.");
  cached = crypto.scryptSync(secret ?? "gelistirme-icin-veri-anahtari", "nigkoc-veri-v1", 32);
  return cached;
}

/** AES-256-GCM ile alan şifreleme (kimlik/pasaport no gibi kişisel veriler için). Biçim: v1:iv:tag:veri (base64url). */
export function encryptField(plain: string): string {
  const iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", key(), iv);
  const enc = Buffer.concat([c.update(plain, "utf8"), c.final()]);
  return ["v1", iv.toString("base64url"), c.getAuthTag().toString("base64url"), enc.toString("base64url")].join(":");
}

export function decryptField(stored: string): string {
  const [v, iv, tag, data] = stored.split(":");
  if (v !== "v1" || !iv || !tag || !data) return "";
  try {
    const d = crypto.createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64url"));
    d.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([d.update(Buffer.from(data, "base64url")), d.final()]).toString("utf8");
  } catch {
    return ""; // anahtar değişmiş veya veri bozuk
  }
}
