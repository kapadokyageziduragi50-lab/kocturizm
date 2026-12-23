"use server";

import crypto from "node:crypto";
import { logCancelRequest } from "./cancel-requests";
import { one, run } from "./db";
import { audit } from "./audit";
import { after } from "next/server";
import { headers } from "next/headers";
import { clientIpFrom } from "./client-ip";
import { notifyAdmin } from "./mail";
import { clearFailures, endUserSession, getUser, hashPassword, isBlocked, newSalt, rateLimit, recordFailure, safeEqual, startUserSession } from "./auth";
import { looksLikeBot } from "./spam";
import { normalizePhoneTR } from "./validate";
import { createReservationCore, fail, clean, type Fail, type ReservationInput } from "./reservation-core";

const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ip = async () => clientIpFrom((await headers()).get("x-forwarded-for"));

export type { ReservationInput };

export async function createReservation(input: ReservationInput): Promise<{ ok: true; code: string; mode: "online" | "havale" } | Fail> {
  const user = await getUser();
  return createReservationCore(input, { userId: user?.id ?? null, ip: await ip() });
}

export async function sendMessage(input: { name: string; phone: string; email: string; body: string; hp?: string; ms?: number }): Promise<{ ok: true } | Fail> {
  if (looksLikeBot(input.hp, input.ms)) return { ok: true }; // bota başarılı görünür, kaydedilmez
  const name = clean(input.name, 80), phone = clean(input.phone, 20), email = clean(input.email, 120), body = clean(input.body, 2000);
  if (name.length < 3 || body.length < 5 || !emailRe.test(email) || phone.length < 7) return fail("Lütfen tüm alanları doğru doldurun.");
  if (!rateLimit(`msg:${email}`, 3, 15 * 60_000)) return fail("Çok fazla mesaj gönderdiniz, lütfen daha sonra tekrar deneyin.");
  run("INSERT INTO messages (name, phone, email, body) VALUES (?,?,?,?)", name, phone, email, body);
  after(() => notifyAdmin("Yeni iletişim mesajı", `${name} (${phone}, ${email})

${body}`));
  return { ok: true };
}

const GROUP_TYPES = ["Yurt içi tur", "Yurt dışı tur", "Günübirlik tur", "Okul turu", "Otobüs / minibüs kiralama", "Uçak bileti", "Diğer"];
const GROUP_SIZES = ["10-20 kişi", "21-30 kişi", "31-45 kişi", "46-100 kişi", "100 kişiden fazla"];
const isoDate = /^\d{4}-\d{2}-\d{2}$/;

/** Grup teklif formu: mesajlar listesine "GRUP TEKLİF TALEBİ" başlıklı bir mesaj olarak düşer. */
export async function sendGroupRequest(input: { name: string; phone: string; email: string; type: string; destination: string; from: string; to: string; size: string; notes: string; hp?: string; ms?: number }): Promise<{ ok: true } | Fail> {
  if (looksLikeBot(input.hp, input.ms)) return { ok: true };
  const name = clean(input.name, 80), phone = clean(input.phone, 20), email = clean(input.email, 120), destination = clean(input.destination, 120), notes = clean(input.notes, 1500);
  if (name.length < 3 || !name.includes(" ") || !emailRe.test(email) || phone.length < 7) return fail("Lütfen ad soyad, telefon ve e-posta alanlarını doğru doldurun.");
  if (!GROUP_TYPES.includes(input.type)) return fail("Lütfen tur türünü seçin.");
  const size = GROUP_SIZES.includes(input.size) ? input.size : "";
  const from = isoDate.test(input.from) ? input.from : "", to = isoDate.test(input.to) ? input.to : "";
  if (from && to && to < from) return fail("Dönüş tarihi gidiş tarihinden önce olamaz.");
  if (!rateLimit(`msg:${email}`, 3, 15 * 60_000)) return fail("Çok fazla talep gönderdiniz, lütfen daha sonra tekrar deneyin.");
  const body = ["GRUP TEKLİF TALEBİ", `Tur türü: ${input.type}`, destination && `Ana destinasyon: ${destination}`, (from || to) && `Tarih aralığı: ${from || "?"} – ${to || "?"}`, size && `Kişi sayısı: ${size}`, notes && `Notlar: ${notes}`].filter(Boolean).join("\n");
  run("INSERT INTO messages (name, phone, email, body) VALUES (?,?,?,?)", name, phone, email, body);
  after(() => notifyAdmin("Yeni grup teklif talebi", `${name} (${phone}, ${email})\n\n${body}`));
  return { ok: true };
}

const SCHOOL_SIZES = ["20-40 öğrenci", "41-80 öğrenci", "81-150 öğrenci", "150'den fazla öğrenci"];

/** Okul turları sayfasındaki hızlı form: yalnızca telefon ve öğrenci sayısı; mesajlara "OKUL TURU HIZLI TALEP" olarak düşer, müşteri aranır. */
export async function sendSchoolQuickRequest(input: { phone: string; size: string; hp?: string; ms?: number }): Promise<{ ok: true } | Fail> {
  if (looksLikeBot(input.hp, input.ms)) return { ok: true };
  const phone = clean(input.phone, 20), digits = phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 13) return fail("Lütfen geçerli bir telefon numarası girin.");
  const size = SCHOOL_SIZES.includes(input.size) ? input.size : "";
  if (!rateLimit(`msg:${digits}`, 3, 15 * 60_000)) return fail("Çok fazla talep gönderdiniz, lütfen daha sonra tekrar deneyin.");
  const body = ["OKUL TURU HIZLI TALEP (yalnızca telefon bırakıldı, aranmak istiyor)", size && `Öğrenci sayısı: ${size}`].filter(Boolean).join("\n");
  run("INSERT INTO messages (name, phone, email, body) VALUES (?,?,?,?)", "Okul turu hızlı talep", phone, "belirtilmedi", body);
  after(() => notifyAdmin("Yeni okul turu hızlı talebi", `Telefon: ${phone}\n\n${body}`));
  return { ok: true };
}

export async function subscribe(emailRaw: string, hp?: string, ms?: number): Promise<{ ok: true } | Fail> {
  if (looksLikeBot(hp, ms)) return { ok: true };
  const email = clean(emailRaw, 120).toLowerCase();
  if (!emailRe.test(email)) return fail("Geçerli bir e-posta girin.");
  if (!rateLimit(`sub:${email}`, 3, 15 * 60_000)) return fail("Lütfen daha sonra tekrar deneyin.");
  run("INSERT OR IGNORE INTO subscribers (email, token) VALUES (?, ?)", email, crypto.randomBytes(16).toString("hex"));
  return { ok: true };
}

export async function registerUser(input: { firstName: string; lastName: string; phone: string; email: string; password: string; marketing: boolean }): Promise<{ ok: true; name: string } | Fail> {
  const first = clean(input.firstName, 40), last = clean(input.lastName, 40), email = clean(input.email, 120).toLowerCase(), password = String(input.password ?? "");
  const phone = normalizePhoneTR(clean(input.phone, 25));
  if (first.length < 2 || last.length < 2) return fail("Lütfen adınızı ve soyadınızı girin.");
  if (!phone) return fail("Geçerli bir cep telefonu girin (örn. 0532 123 45 67).");
  if (!emailRe.test(email)) return fail("Geçerli bir e-posta girin.");
  if (password.length < 8 || password.length > 100) return fail("Şifre en az 8 karakter olmalıdır.");
  if (!rateLimit(`reg:${email}`, 5, 15 * 60_000) || !rateLimit(`reg-ip:${await ip()}`, 10, 60 * 60_000)) return fail("Çok fazla deneme, lütfen daha sonra tekrar deneyin.");
  if (one("SELECT id FROM users WHERE email = ?", email)) return fail("Bu e-posta ile kayıtlı bir hesap zaten var.");
  const name = `${first} ${last}`, marketing = input.marketing === true;
  const salt = newSalt();
  const res = run("INSERT INTO users (email, name, pass_hash, salt, phone, marketing_consent, marketing_consent_at) VALUES (?,?,?,?,?,?,?)", email, name, hashPassword(password, salt), salt, phone, marketing ? 1 : 0, marketing ? new Date().toISOString() : null);
  // Açık onay verdiyse e-posta bültenine de eklenir (iptal bağlantısı her iletide bulunur)
  if (marketing) run("INSERT OR IGNORE INTO subscribers (email, token) VALUES (?, ?)", email, crypto.randomBytes(16).toString("hex"));
  await startUserSession(Number(res.lastInsertRowid));
  return { ok: true, name };
}

export async function loginUser(input: { email: string; password: string; remember?: boolean }): Promise<{ ok: true; name: string } | Fail> {
  const email = clean(input.email, 120).toLowerCase(), password = String(input.password ?? "");
  const KEY = `login:${email}`, IPKEY = `login-ip:${await ip()}`;
  if (isBlocked(KEY, 8, 15 * 60_000) || isBlocked(IPKEY, 30, 15 * 60_000)) return fail("Çok fazla başarısız deneme. Lütfen 15 dakika sonra tekrar deneyin.");
  const u = one<{ id: number; name: string; pass_hash: string; salt: string }>("SELECT id, name, pass_hash, salt FROM users WHERE email = ?", email);
  const ok = u ? safeEqual(hashPassword(password, u.salt), u.pass_hash) : (hashPassword(password, "x"), false);
  if (!u || !ok) { recordFailure(KEY); recordFailure(IPKEY); return fail("E-posta veya şifre hatalı."); }
  clearFailures(KEY);
  await startUserSession(u.id, input.remember === true);
  return { ok: true, name: u.name };
}

export async function logoutUser() {
  await endUserSession();
}

/** Müşteri, rezervasyon koduyla iptal talebi bırakır; yönetici onaylayınca iptal/iade işlenir. */
export async function requestCancellation(code: string, reasonRaw: string): Promise<{ ok: true } | Fail> {
  const key = clean(code, 20).toUpperCase(), reason = clean(reasonRaw, 500);
  if (!/^NK[0-9A-F]{14}$/.test(key)) return fail("Rezervasyon bulunamadı.");
  if (!rateLimit(`cxl:${key}`, 3, 15 * 60_000)) return fail("Çok fazla deneme, lütfen daha sonra tekrar deneyin.");
  const r = one<{ id: number; status: string; departure: string; cancel_requested_at: string | null }>("SELECT id, status, departure, cancel_requested_at FROM reservations WHERE code = ?", key);
  if (!r) return fail("Rezervasyon bulunamadı.");
  if (r.status === "iptal") return fail("Bu rezervasyon zaten iptal edilmiş.");
  if (r.cancel_requested_at) return fail("İptal talebiniz zaten alındı; ekibimiz en kısa sürede dönüş yapacaktır.");
  if (r.departure < new Date().toISOString().slice(0, 10)) return fail("Hareket tarihi geçmiş rezervasyon için iptal talebi alınamaz.");
  run("UPDATE reservations SET cancel_requested_at = CURRENT_TIMESTAMP, cancel_reason = ? WHERE id = ?", reason || null, r.id);
  logCancelRequest(key, reason || null);
  audit("müşteri", "iptal-talebi.olustur", key);
  after(() => notifyAdmin("İptal talebi: " + key, `Rezervasyon ${key} için müşteri iptal talebi gönderdi.
${reason || ""}`));
  return { ok: true };
}

export async function unsubscribe(token: string): Promise<{ ok: true } | Fail> {
  if (!/^[0-9a-f]{32}$/.test(String(token))) return fail("Geçersiz bağlantı.");
  run("DELETE FROM subscribers WHERE token = ?", token);
  return { ok: true };
}
