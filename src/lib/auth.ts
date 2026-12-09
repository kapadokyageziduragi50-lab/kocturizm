import { cookies } from "next/headers";
import crypto from "node:crypto";
import { redirect } from "next/navigation";
import { one, type UserRow } from "./db";
import { can, type Perm, type Role } from "./roles";

const SESSION = "nk_session";
const ADMIN = "nk_admin";
const DAY = 86_400_000;

function secret() {
  const s = process.env.AUTH_SECRET;
  if (s) return s;
  if (process.env.NODE_ENV === "production") throw new Error("AUTH_SECRET ortam değişkeni tanımlanmalı.");
  return "gelistirme-icin-gizli-anahtar";
}
const sign = (v: string) => crypto.createHmac("sha256", secret()).update(v).digest("base64url");

function makeToken(payload: string, ttl: number) {
  const body = `${payload}.${Date.now() + ttl}`;
  return `${body}.${sign(body)}`;
}
function readToken(token?: string): string | null {
  if (!token) return null;
  const i = token.lastIndexOf(".");
  const body = token.slice(0, i), sig = token.slice(i + 1);
  const expected = sign(body);
  if (sig.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null;
  const j = body.lastIndexOf(".");
  if (Number(body.slice(j + 1)) < Date.now()) return null;
  return body.slice(0, j);
}
const cookieOpts = (maxAge: number) => ({ httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge });

export function hashPassword(password: string, salt: string) {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}
export const newSalt = () => crypto.randomBytes(16).toString("hex");
export function safeEqual(a: string, b: string) {
  const x = crypto.createHash("sha256").update(a).digest(), y = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(x, y);
}

/** remember=true: 30 gün kalıcı çerez; false: tarayıcı kapanınca biten oturum çerezi (belirteç en çok 1 gün geçerli). */
export async function startUserSession(userId: number, remember = true) {
  const jar = await cookies();
  if (remember) jar.set(SESSION, makeToken(String(userId), 30 * DAY), cookieOpts(30 * 24 * 3600));
  else { const { maxAge: _m, ...o } = cookieOpts(0); void _m; jar.set(SESSION, makeToken(String(userId), DAY), o); }
}
export async function endUserSession() { (await cookies()).delete(SESSION); }
export async function getUser(): Promise<UserRow | null> {
  const id = readToken((await cookies()).get(SESSION)?.value);
  return id ? one<UserRow>("SELECT id, email, name FROM users WHERE id = ?", Number(id)) ?? null : null;
}

export async function startAdminSession(username: string) { (await cookies()).set(ADMIN, makeToken(`admin:${username}`, DAY / 3), cookieOpts(8 * 3600)); }
export async function endAdminSession() { (await cookies()).delete(ADMIN); }
export const envAdminName = () => (process.env.ADMIN_USERNAME || "admin").trim().toLowerCase();

export interface AdminSession { username: string; name: string; role: Role; env: boolean }
/** Oturumdaki yönetici: ortam değişkenindeki hesap her zaman "yönetici"; diğerleri veritabanından (aktifse) okunur. */
export async function getAdmin(): Promise<AdminSession | null> {
  const p = readToken((await cookies()).get(ADMIN)?.value);
  if (!p?.startsWith("admin:")) return null;
  const username = p.slice(6);
  if (username === envAdminName() && process.env.ADMIN_PASSWORD) return { username, name: "Yönetici", role: "yonetici", env: true };
  const u = one<{ username: string; name: string; role: Role; active: number }>("SELECT username, name, role, active FROM admin_users WHERE username = ?", username);
  return u && u.active ? { username: u.username, name: u.name, role: u.role, env: false } : null;
}
export async function isAdmin() { return (await getAdmin()) !== null; }
/** Sayfa/eylem koruması: oturum yoksa girişe, yetki yoksa özete yönlendirir. */
export async function requirePerm(perm: Perm): Promise<AdminSession> {
  const a = await getAdmin();
  if (!a) redirect("/yonetim");
  if (!can(a.role, perm)) redirect("/yonetim?yetki=1");
  return a;
}

const hits = new Map<string, number[]>();

/** Yalnızca BAŞARISIZ denemeleri sayan sınır: kilitli mi? (kayıt eklemez) */
export function isBlocked(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  hits.set(key, arr);
  return arr.length >= max;
}
export function recordFailure(key: string) { hits.set(key, [...(hits.get(key) ?? []), Date.now()]); }
export function clearFailures(key: string) { hits.delete(key); }

/** Basit süreç-içi hız sınırı (tek sunucu için). Çok sunuculu kurulumda Redis vb. kullanılmalı. */
export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  const arr = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (arr.length >= max) { hits.set(key, arr); return false; }
  arr.push(now); hits.set(key, arr); return true;
}
