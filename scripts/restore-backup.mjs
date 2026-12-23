// Yedekten geri yükleme. ÖNCE SUNUCUYU KAPATIN.
//   node scripts/restore-backup.mjs <yedek.db | yedek.db.enc>            (yalnızca kontrol eder, hiçbir şey değiştirmez)
//   node scripts/restore-backup.mjs <yedek.db | yedek.db.enc> --onay     (geri yükler)
// Şifreli (.enc) yedek için BACKUP_PASSWORD gerekir (.env.local veya ortam değişkeni).
// Mevcut veritabanı silinmez: .data/app.db.onceki-<zaman> adıyla saklanır.
import crypto from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const [file, flag] = process.argv.slice(2);
const fail = (m) => { console.error("HATA: " + m); process.exit(1); };
if (!file || !existsSync(file)) fail("Yedek dosyası bulunamadı. Kullanım: node scripts/restore-backup.mjs <dosya> [--onay]");
if (existsSync(".env.local")) process.loadEnvFile(".env.local");

let data = readFileSync(file);
if (data.subarray(0, 4).toString() === "NKB1") {
  const password = process.env.BACKUP_PASSWORD;
  if (!password) fail("Şifreli yedek için BACKUP_PASSWORD gerekli.");
  try {
    const key = crypto.scryptSync(password, data.subarray(4, 20), 32);
    const d = crypto.createDecipheriv("aes-256-gcm", key, data.subarray(20, 32));
    d.setAuthTag(data.subarray(32, 48));
    data = Buffer.concat([d.update(data.subarray(48)), d.final()]);
  } catch { fail("Şifre yanlış veya dosya bozuk."); }
}

// Yerine koymadan önce geçici kopyada sağlamlık kontrolü
const tmp = mkdtempSync(path.join(tmpdir(), "nk-restore-"));
const check = path.join(tmp, "kontrol.db");
writeFileSync(check, data);
let rows;
try {
  const db = new DatabaseSync(check);
  if (db.prepare("PRAGMA integrity_check").get().integrity_check !== "ok") throw new Error("bütünlük");
  rows = db.prepare("SELECT COUNT(*) AS n FROM reservations").get().n;
  db.close();
} catch { fail("Dosya sağlam bir Nigkoç veritabanı değil."); }
finally { rmSync(tmp, { recursive: true, force: true }); }
console.log(`Yedek sağlam. Rezervasyon sayısı: ${rows}`);
if (flag !== "--onay") { console.log("Geri yüklemek için sunucuyu kapatıp komutu --onay ile çalıştırın."); process.exit(0); }

mkdirSync(".data", { recursive: true });
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
for (const ext of ["", "-wal", "-shm"]) {
  const cur = path.join(".data", "app.db" + ext);
  if (existsSync(cur)) renameSync(cur, path.join(".data", `app.db.onceki-${stamp}${ext}`));
}
writeFileSync(path.join(".data", "app.db"), data);

// İkinci kopyanın yanındaki tur fotoğrafları: yalnızca eksik olanlar eklenir
const photos = path.join(path.dirname(file), "uploads");
if (existsSync(photos)) {
  mkdirSync(path.join(".data", "uploads"), { recursive: true });
  for (const n of readdirSync(photos)) if (!existsSync(path.join(".data", "uploads", n))) copyFileSync(path.join(photos, n), path.join(".data", "uploads", n));
}
console.log("Geri yüklendi. Eski veritabanı .data klasöründe 'app.db.onceki-…' adıyla duruyor.");
