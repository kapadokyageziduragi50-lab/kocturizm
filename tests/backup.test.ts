import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Gerçek veritabanına dokunmamak için geçici klasörde çalışır (db.ts .data'yı cwd'den açar).
const script = path.resolve("scripts/restore-backup.mjs");
const dir = mkdtempSync(path.join(tmpdir(), "nk-bk-"));
process.chdir(dir);
process.env.BACKUP_COPY_DIR = path.join(dir, "ikinci");
process.env.BACKUP_PASSWORD = "test-yedek-parolasi";

const restore = (cwd: string, args: string[], password = process.env.BACKUP_PASSWORD!) =>
  execFileSync(process.execPath, [script, ...args], { cwd, env: { ...process.env, BACKUP_PASSWORD: password }, stdio: "pipe" }).toString();

describe("yedek ve geri yükleme", () => {
  it("ikinci kopya şifrelidir; geri yükleme veriyi getirir ve eskisini silmez", async () => {
    const { run } = await import("@/lib/db");
    const { runBackup } = await import("@/lib/backup");
    run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email) VALUES ('NKYEDEK', 't', 'T', '2099-01-01', 1, 1, 1, 'Gizli Kişi', '905321112233', 'a@example.com')");
    const { file } = runBackup();
    const copy = path.join(dir, "ikinci", file + ".enc");
    const bytes = readFileSync(copy);
    expect(bytes.subarray(0, 4).toString()).toBe("NKB1");
    expect(bytes.includes(Buffer.from("Gizli"))).toBe(false);

    expect(() => restore(dir, [copy, "--onay"], "yanlis-parola-12345")).toThrow();
    const target = mkdtempSync(path.join(tmpdir(), "nk-bk-hedef-"));
    expect(restore(target, [copy])).toContain("Rezervasyon sayısı: 1");
    expect(existsSync(path.join(target, ".data", "app.db"))).toBe(false); // --onay olmadan yazmaz
    restore(target, [copy, "--onay"]);
    restore(target, [copy, "--onay"]);
    expect(readdirSync(path.join(target, ".data")).some((n) => n.startsWith("app.db.onceki-"))).toBe(true);
  });

  it("şifre kısaysa hiçbir şey dışarı kopyalanmaz", async () => {
    const { copyStatus } = await import("@/lib/backup");
    process.env.BACKUP_PASSWORD = "kisa";
    expect(copyStatus().on).toBe(false);
  });
});
