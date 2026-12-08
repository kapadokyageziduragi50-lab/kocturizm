import { existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { db } from "./db";

export const BACKUP_DIR = () => path.join(process.cwd(), ".data", "backups");
const KEEP = 14;
const NAME = /^nigkoc-\d{4}-\d{2}-\d{2}(-\d{6})?\.db$/;

/** Veritabanının tutarlı kopyasını .data/backups altına yazar; günde bir (force ile ek), son 14 yedek saklanır. */
export function runBackup(force = false): { file: string; created: boolean } {
  mkdirSync(BACKUP_DIR(), { recursive: true });
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  let name = `nigkoc-${day}.db`;
  if (existsSync(path.join(BACKUP_DIR(), name))) {
    if (!force) return { file: name, created: false };
    name = `nigkoc-${day}-${now.toISOString().slice(11, 19).replaceAll(":", "")}.db`;
  }
  const full = path.join(BACKUP_DIR(), name);
  db().exec(`VACUUM INTO '${full.replaceAll("'", "''")}'`);
  for (const old of listBackups().slice(KEEP)) rmSync(path.join(BACKUP_DIR(), old.name), { force: true });
  return { file: name, created: true };
}

export function listBackups(): { name: string; size: number; at: Date }[] {
  if (!existsSync(BACKUP_DIR())) return [];
  return readdirSync(BACKUP_DIR()).filter((n) => NAME.test(n)).map((name) => { const s = statSync(path.join(BACKUP_DIR(), name)); return { name, size: s.size, at: s.mtime }; }).sort((a, b) => b.at.getTime() - a.at.getTime());
}
export const backupPath = (name: string) => (NAME.test(name) ? path.join(BACKUP_DIR(), name) : null);
