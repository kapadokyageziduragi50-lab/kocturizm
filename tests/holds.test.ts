import { describe, expect, it } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { clientIpFrom } from "@/lib/client-ip";

// Gerçek veritabanına dokunmamak için geçici klasörde çalışır (db.ts .data'yı cwd'den açar).
process.chdir(mkdtempSync(path.join(tmpdir(), "nk-hold-")));

describe("ödenmemiş rezervasyon süresi", () => {
  it("havale 48 saat, çevrimiçi 30 dk tutar; yönetim ve eski kayıtlar süresizdir", async () => {
    const { run } = await import("@/lib/db");
    const { holdExpired, activeUnpaid } = await import("@/lib/seats");
    const ins = (code: string, hold: number | null, online: number, age: string) =>
      run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, online, hold_hours, created_at) VALUES (?, 't', 'T', '2099-01-01', 1, 1, 1, 'A B', '905321112233', 'a@example.com', ?, ?, datetime('now', ?))", code, online, hold, age);
    const cases: [string, number | null, number, string, boolean][] = [
      ["H47", 48, 0, "-47 hours", false], ["H49", 48, 0, "-49 hours", true],
      ["HON", 48, 1, "-2 hours", false], // havale rezervasyonunda kartla ödemeye tıklamak 48 saati kısaltmaz
      ["ON29", null, 1, "-29 minutes", false], ["ON31", null, 1, "-31 minutes", true],
      ["ADM", 0, 1, "-90 days", false], ["OLD", null, 0, "-90 days", false],
    ];
    for (const [code, hold, online, age] of cases) ins(code, hold, online, age);
    for (const [code, , , , expired] of cases) expect([code, holdExpired(code)]).toEqual([code, expired]);
    expect(activeUnpaid("905321112233")).toBe(5);
  });
});

describe("istemci IP", () => {
  it("istemcinin uydurabildiği ilk girdiyi değil, vekilin eklediği son girdiyi alır", () => {
    expect(clientIpFrom("1.1.1.1, 203.0.113.9")).toBe("203.0.113.9");
    expect(clientIpFrom(null)).toBe("yerel");
  });
});
