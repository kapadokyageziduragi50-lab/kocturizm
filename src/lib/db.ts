import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import path from "node:path";

declare global {
  var __nigkocDb: DatabaseSync | undefined;
}

export interface ReservationRow {
  id: number; code: string; tour_slug: string; tour_title: string; departure: string; people: number;
  unit_price: number; total: number; name: string; phone: string; email: string; user_id: number | null;
  status: "beklemede" | "onaylandi" | "iptal"; created_at: string;
  id_type: "tc" | "pasaport" | null; id_no_enc: string | null; boarding: string | null;
  payment_status: "bekliyor" | "odendi" | "iade"; synced_at: string | null; sync_error: string | null;
  /** Ana yolcunun doğum tarihi (ISO yyyy-mm-dd) */ birth_date: string | null;
  /** Otel oda tipi: single | double | twin | tripledbl | triple | oda-<double>-<triple>[-<4 kişilik>] (konaklamasız turlarda null) */ room_type: string | null;
  /** Seçilen otel (otel seçenekli turlarda) */ hotel: string | null;
  /** Yurt dışı turlarda iletişim kişisinin T.C. Kimlik No'su (şifreli; pasaporta ek) */ lead_tc_enc: string | null;
  /** Ek yolcular (2..N): JSON [{name,idType,idNoEnc,dob?,phone?}] — kimlik no şifreli */
  passengers: string | null;
  /** Ödenmeden koltuk tutma süresi (saat): havale 48, yönetim 0 (süresiz), boş = çevrimiçi 30 dk / eski kayıt süresiz */ hold_hours?: number | null;
  cancel_requested_at: string | null; cancel_reason: string | null; anonymized: number;
  currency: "TRY" | "EUR" | "USD"; children: number; online: number;
  payment_token: string | null; payment_id: string | null; paid_at: string | null; installment: number | null;
  /** Satış anındaki kur (1 birim para = kaç TL) */ fx_rate: number; refund_amount: number; note: string | null;
}
export interface UserRow { id: number; email: string; name: string }
export interface MessageRow { id: number; name: string; phone: string; email: string; body: string; created_at: string; status: "yeni" | "okundu" | "cevaplandi" }
export interface SubscriberRow { id: number; email: string; created_at: string }

const schema = `
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, username TEXT NOT NULL UNIQUE, name TEXT NOT NULL, role TEXT NOT NULL,
  pass_hash TEXT NOT NULL, salt TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, actor TEXT NOT NULL, action TEXT NOT NULL, target TEXT, detail TEXT);
CREATE TABLE IF NOT EXISTS expenses (
  id INTEGER PRIMARY KEY AUTOINCREMENT, date TEXT NOT NULL, category TEXT NOT NULL, description TEXT NOT NULL, tour_slug TEXT, departure TEXT,
  amount REAL NOT NULL, currency TEXT NOT NULL DEFAULT 'TRY', fx_rate REAL NOT NULL DEFAULT 1, amount_try REAL NOT NULL, created_by TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_exp_date ON expenses (date);
CREATE TABLE IF NOT EXISTS tours (
  slug TEXT PRIMARY KEY, data TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0);
PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
  pass_hash TEXT NOT NULL, salt TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reservations (
  id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL UNIQUE, tour_slug TEXT NOT NULL, tour_title TEXT NOT NULL,
  departure TEXT NOT NULL, people INTEGER NOT NULL, unit_price REAL NOT NULL, total REAL NOT NULL,
  name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL, user_id INTEGER,
  status TEXT NOT NULL DEFAULT 'beklemede', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS idx_res_tour ON reservations (tour_slug, departure);
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, phone TEXT NOT NULL, email TEXT NOT NULL,
  body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS departure_overrides (
  tour_slug TEXT NOT NULL, date TEXT NOT NULL, capacity INTEGER, closed INTEGER NOT NULL DEFAULT 0, extra INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (tour_slug, date));
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS campaigns (slug TEXT PRIMARY KEY, data TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS faqs (id INTEGER PRIMARY KEY AUTOINCREMENT, q TEXT NOT NULL, a TEXT NOT NULL, sort INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS posts (
  slug TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL, summary TEXT NOT NULL, body TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS reviews (
  id INTEGER PRIMARY KEY AUTOINCREMENT, tour_slug TEXT NOT NULL, code TEXT NOT NULL UNIQUE, name TEXT NOT NULL, rating INTEGER NOT NULL, body TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'bekliyor', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS password_resets (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS subscribers (
  id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE TABLE IF NOT EXISTS message_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, channel TEXT NOT NULL, kind TEXT NOT NULL, reservation_code TEXT,
  phone TEXT NOT NULL, status TEXT NOT NULL, provider_id TEXT, error TEXT, preview TEXT, actor TEXT, batch TEXT);
CREATE INDEX IF NOT EXISTS message_log_res ON message_log (reservation_code, kind, channel);
CREATE TABLE IF NOT EXISTS cancel_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT NOT NULL, requested_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, reason TEXT,
  status TEXT NOT NULL DEFAULT 'bekliyor', decided_at TEXT, decided_by TEXT, refund REAL, response TEXT);
CREATE INDEX IF NOT EXISTS cancel_log_code ON cancel_log (code, status);
CREATE TABLE IF NOT EXISTS payment_attempts (
  token TEXT PRIMARY KEY, code TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'baslatildi', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS payment_attempts_code ON payment_attempts (code);
CREATE TABLE IF NOT EXISTS revoked_tokens (hash TEXT PRIMARY KEY, expires INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS message_optout (phone TEXT PRIMARY KEY, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, note TEXT);
`;

export function db(): DatabaseSync {
  if (!globalThis.__nigkocDb) {
    const dir = path.join(process.cwd(), ".data");
    mkdirSync(dir, { recursive: true });
    const d = new DatabaseSync(path.join(dir, "app.db"));
    d.exec(schema);
    // Eski veritabanlarını yeni sütunlarla geçir
    const have = new Set((d.prepare("PRAGMA table_info(reservations)").all() as unknown as { name: string }[]).map((c) => c.name));
    const add: [string, string][] = [["id_type", "TEXT"], ["id_no_enc", "TEXT"], ["boarding", "TEXT"], ["payment_status", "TEXT NOT NULL DEFAULT 'bekliyor'"], ["synced_at", "TEXT"], ["sync_error", "TEXT"], ["passengers", "TEXT"], ["currency", "TEXT NOT NULL DEFAULT 'TRY'"], ["children", "INTEGER NOT NULL DEFAULT 0"], ["online", "INTEGER NOT NULL DEFAULT 0"], ["payment_token", "TEXT"], ["payment_id", "TEXT"], ["paid_at", "TEXT"], ["installment", "INTEGER"], ["fx_rate", "REAL NOT NULL DEFAULT 1"], ["refund_amount", "REAL NOT NULL DEFAULT 0"], ["note", "TEXT"], ["cancel_requested_at", "TEXT"], ["cancel_reason", "TEXT"], ["anonymized", "INTEGER NOT NULL DEFAULT 0"], ["birth_date", "TEXT"], ["room_type", "TEXT"], ["hotel", "TEXT"], ["lead_tc_enc", "TEXT"], ["hold_hours", "INTEGER"]];
    for (const [name, type] of add) if (!have.has(name)) d.exec(`ALTER TABLE reservations ADD COLUMN ${name} ${type}`);
    const mh = new Set((d.prepare("PRAGMA table_info(messages)").all() as unknown as { name: string }[]).map((c) => c.name));
    if (!mh.has("status")) d.exec("ALTER TABLE messages ADD COLUMN status TEXT NOT NULL DEFAULT 'yeni'");
    const sh = new Set((d.prepare("PRAGMA table_info(subscribers)").all() as unknown as { name: string }[]).map((c) => c.name));
    const ah = new Set((d.prepare("PRAGMA table_info(admin_users)").all() as unknown as { name: string }[]).map((c) => c.name));
    if (!ah.has("totp_secret")) d.exec("ALTER TABLE admin_users ADD COLUMN totp_secret TEXT");
    if (!ah.has("session_version")) d.exec("ALTER TABLE admin_users ADD COLUMN session_version INTEGER NOT NULL DEFAULT 0");
    const oh = new Set((d.prepare("PRAGMA table_info(message_optout)").all() as unknown as { name: string }[]).map((c) => c.name));
    if (!oh.has("source")) d.exec("ALTER TABLE message_optout ADD COLUMN source TEXT");
    if (!sh.has("token")) d.exec("ALTER TABLE subscribers ADD COLUMN token TEXT");
    const uh = new Set((d.prepare("PRAGMA table_info(users)").all() as unknown as { name: string }[]).map((c) => c.name));
    for (const [name, type] of [["session_version", "INTEGER NOT NULL DEFAULT 0"], ["phone", "TEXT"], ["marketing_consent", "INTEGER NOT NULL DEFAULT 0"], ["marketing_consent_at", "TEXT"]]) if (!uh.has(name)) d.exec(`ALTER TABLE users ADD COLUMN ${name} ${type}`);
    globalThis.__nigkocDb = d;
  }
  return globalThis.__nigkocDb;
}

export const one = <T>(sql: string, ...args: (string | number | null)[]) => db().prepare(sql).get(...args) as unknown as T | undefined;
export const all = <T>(sql: string, ...args: (string | number | null)[]) => db().prepare(sql).all(...args) as unknown as T[];
export const run = (sql: string, ...args: (string | number | null)[]) => db().prepare(sql).run(...args);
