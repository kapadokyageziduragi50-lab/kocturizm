import { describe, expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// Gerçek veritabanına dokunmamak için geçici klasörde çalışır (db.ts .data'yı cwd'den açar).
process.chdir(mkdtempSync(path.join(tmpdir(), "nk-privacy-")));
delete process.env.GOOGLE_SHEETS_WEBHOOK_URL;

describe("kişisel veri günlüğe yazılmaz", () => {
  it("web kancası tanımsızken yalnızca rezervasyon kodu loglanır", async () => {
    const { run } = await import("@/lib/db");
    const { encryptField } = await import("@/lib/crypto");
    const { syncReservation } = await import("@/lib/sheets");
    const code = "NK0000000000000E";
    const extra = JSON.stringify([{ name: "Mehmet Demir", idType: "tc", idNoEnc: encryptField("10000000146"), dob: "1990-01-02" }]);
    run("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, id_type, id_no_enc, passengers) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
      code, "tur-a", "Deneme Turu", "2027-03-06", 2, 1000, 2000, "Ayşe Yılmaz", "905321112233", "a@example.com", "tc", encryptField("12345678950"), extra);
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    await syncReservation(code);
    const out = log.mock.calls.flat().join(" ");
    log.mockRestore();
    expect(out).toContain(code);
    for (const secret of ["10000000146", "12345678950", "Mehmet", "Ayşe", "905321112233", "a@example.com"]) expect(out).not.toContain(secret);
  });
});
