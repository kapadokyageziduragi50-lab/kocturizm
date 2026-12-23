import crypto from "node:crypto";

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const newTotpSecret = () => { const b = crypto.randomBytes(20); let bits = "", out = ""; for (const x of b) bits += x.toString(2).padStart(8, "0"); for (let i = 0; i < bits.length; i += 5) out += B32[parseInt(bits.slice(i, i + 5), 2)]; return out; };
function b32decode(s: string) { let bits = ""; for (const ch of s.replace(/=+$/, "").toUpperCase()) { const v = B32.indexOf(ch); if (v < 0) continue; bits += v.toString(2).padStart(5, "0"); } const out: number[] = []; for (let i = 0; i + 8 <= bits.length; i += 8) out.push(parseInt(bits.slice(i, i + 8), 2)); return Buffer.from(out); }

/** RFC 6238 (SHA-1, 30 sn, 6 hane). */
export function totpAt(secret: string, timeMs: number) {
  const counter = Math.floor(timeMs / 30000), buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(counter));
  const h = crypto.createHmac("sha1", b32decode(secret)).update(buf).digest(), o = h[h.length - 1] & 15;
  const code = ((h[o] & 0x7f) << 24 | h[o + 1] << 16 | h[o + 2] << 8 | h[o + 3]) % 1_000_000;
  return String(code).padStart(6, "0");
}
/** Kodun ait olduğu zaman adımı; geçersizse null. Aynı kodun ikinci kez kullanılmasını engellemek için. */
export function totpStep(secret: string, code: string, now = Date.now()): number | null {
  const c = code.replace(/\s/g, "");
  const d = [-1, 0, 1].find((x) => totpVerify(secret, c, now) && totpAt(secret, now + x * 30000) === c);
  return d === undefined ? null : Math.floor(now / 30000) + d;
}
/** ±1 adım (30 sn) saat sapması tolere edilir. */
export function totpVerify(secret: string, code: string, now = Date.now()) {
  const c = code.replace(/\s/g, "");
  if (!/^\d{6}$/.test(c)) return false;
  return [-1, 0, 1].some((d) => crypto.timingSafeEqual(Buffer.from(totpAt(secret, now + d * 30000)), Buffer.from(c)));
}
export const otpauthUri = (secret: string, account: string, issuer: string) => `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(account)}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;
