import crypto from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { db } from "./db";

export const BACKUP_DIR = () => path.join(process.cwd(), ".data", "backups");
const KEEP = 14;
const NAME = /^nigkoc-\d{4}-\d{2}-\d{2}(-\d{6})?\.db$/;

const MIN_PASSWORD = 12;

/** İkinci kopya yalnızca klasör VE yeterince uzun şifre tanımlıysa alınır; şifresiz veri dışarı kopyalanmaz. */
export function copyStatus(): { on: boolean; text: string } {
  const dir = process.env.BACKUP_COPY_DIR?.trim();
  if (!dir) return { on: false, text: "Kapalı (BACKUP_COPY_DIR tanımlı değil)" };
  if ((process.env.BACKUP_PASSWORD ?? "").length < MIN_PASSWORD) return { on: false, text: `Kapalı (BACKUP_PASSWORD en az ${MIN_PASSWORD} karakter olmalı)` };
  return { on: true, text: dir };
}

/** Biçim: "NKB1" + tuz(16) + iv(12) + etiket(16) + AES-256-GCM verisi. Çözme: scripts/restore-backup.mjs */
function encrypt(data: Buffer, password: string) {
  const salt = crypto.randomBytes(16), iv = crypto.randomBytes(12);
  const c = crypto.createCipheriv("aes-256-gcm", crypto.scryptSync(password, salt, 32), iv);
  const body = Buffer.concat([c.update(data), c.final()]);
  return Buffer.concat([Buffer.from("NKB1"), salt, iv, c.getAuthTag(), body]);
}

/** Yedeği şifreleyip ikinci klasöre, tur fotoğraflarını yanına kopyalar. Hata asıl yedeği bozmaz. */
function copyOffsite(name: string) {
  const status = copyStatus();
  if (!status.on) return;
  try {
    const dir = path.resolve(/*turbopackIgnore: true*/ status.text), target = path.join(dir, name + ".enc");
    mkdirSync(path.join(dir, "uploads"), { recursive: true });
    if (!existsSync(target)) writeFileSync(target, encrypt(readFileSync(path.join(BACKUP_DIR(), name)), process.env.BACKUP_PASSWORD!));
    const uploads = path.join(process.cwd(), ".data", "uploads");
    if (existsSync(uploads)) for (const n of readdirSync(uploads)) if (!existsSync(path.join(dir, "uploads", n))) copyFileSync(path.join(uploads, n), path.join(dir, "uploads", n));
    const old = readdirSync(dir).filter((n) => n.endsWith(".db.enc") && NAME.test(n.slice(0, -4))).sort().reverse().slice(KEEP);
    for (const n of old) rmSync(path.join(dir, n), { force: true });
  } catch (e) { console.error("[yedek] ikinci kopya alınamadı:", e instanceof Error ? e.message : e); }
}

/** Veritabanının tutarlı kopyasını .data/backups altına yazar; günde bir (force ile ek), son 14 yedek saklanır. */
export function runBackup(force = false): { file: string; created: boolean } {
  mkdirSync(BACKUP_DIR(), { recursive: true });
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  let name = `nigkoc-${day}.db`;
  if (existsSync(path.join(BACKUP_DIR(), name))) {
    if (!force) { copyOffsite(name); return { file: name, created: false }; }
    name = `nigkoc-${day}-${now.toISOString().slice(11, 19).replaceAll(":", "")}.db`;
  }
  const full = path.join(BACKUP_DIR(), name);
  db().exec(`VACUUM INTO '${full.replaceAll("'", "''")}'`);
  for (const old of listBackups().slice(KEEP)) rmSync(path.join(BACKUP_DIR(), old.name), { force: true });
  copyOffsite(name);
  return { file: name, created: true };
}

export function listBackups(): { name: string; size: number; at: Date }[] {
  if (!existsSync(BACKUP_DIR())) return [];
  return readdirSync(BACKUP_DIR()).filter((n) => NAME.test(n)).map((name) => { const s = statSync(path.join(BACKUP_DIR(), name)); return { name, size: s.size, at: s.mtime }; }).sort((a, b) => b.at.getTime() - a.at.getTime());
}
export const backupPath = (name: string) => (NAME.test(name) ? path.join(BACKUP_DIR(), name) : null);
