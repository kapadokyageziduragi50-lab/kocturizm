"use server";

import crypto from "node:crypto";
import { after } from "next/server";
import { audit } from "./audit";
import { hashPassword, newSalt, rateLimit } from "./auth";
import { one, run } from "./db";
import { sendPasswordResetMail } from "./mail";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const hash = (t: string) => crypto.createHash("sha256").update(t).digest("hex");

/** Hesap var olsun olmasın aynı yanıt döner (hesap sızdırmaz). */
export async function requestPasswordReset(emailRaw: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const email = String(emailRaw ?? "").trim().toLowerCase().slice(0, 120);
  if (!emailRe.test(email)) return { ok: false, error: "Geçerli bir e-posta girin." };
  if (!rateLimit(`pr:${email}`, 3, 30 * 60_000)) return { ok: false, error: "Çok fazla deneme; lütfen daha sonra tekrar deneyin." };
  const u = one<{ id: number; name: string }>("SELECT id, name FROM users WHERE email = ?", email);
  if (u) {
    const token = crypto.randomBytes(24).toString("hex");
    run("DELETE FROM password_resets WHERE user_id = ?", u.id);
    run("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?,?,?)", hash(token), u.id, Date.now() + 3600_000);
    audit("müşteri", "sifre-sifirla.talep", email.replace(/^(.).*(@.*)$/, "$1***$2"));
    after(() => sendPasswordResetMail(email, u.name, token));
  }
  return { ok: true };
}

export async function resetPassword(token: string, password: string): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!/^[0-9a-f]{48}$/.test(String(token))) return { ok: false, error: "Bağlantı geçersiz." };
  if (!rateLimit(`pr2:${token.slice(0, 8)}`, 8, 30 * 60_000)) return { ok: false, error: "Çok fazla deneme." };
  const pw = String(password ?? "");
  if (pw.length < 8 || pw.length > 100) return { ok: false, error: "Şifre en az 8 karakter olmalıdır." };
  const r = one<{ user_id: number; expires_at: number }>("SELECT user_id, expires_at FROM password_resets WHERE token_hash = ?", hash(token));
  if (!r || r.expires_at < Date.now()) return { ok: false, error: "Bağlantının süresi dolmuş veya geçersiz. Yeniden talep edin." };
  const salt = newSalt();
  run("UPDATE users SET pass_hash = ?, salt = ?, session_version = session_version + 1 WHERE id = ?", hashPassword(pw, salt), salt, r.user_id);
  run("DELETE FROM password_resets WHERE user_id = ?", r.user_id);
  audit("müşteri", "sifre-sifirla.tamam", String(r.user_id));
  return { ok: true };
}
