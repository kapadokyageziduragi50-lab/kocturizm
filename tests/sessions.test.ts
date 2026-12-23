import { describe, expect, it, vi } from "vitest";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const jar = new Map<string, string>();
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { value: jar.get(n)! } : undefined),
    set: (n: string, v: string) => void jar.set(n, v),
    delete: (n: string) => void jar.delete(n),
  }),
}));
// Gerçek veritabanına dokunmamak için geçici klasörde çalışır.
process.chdir(mkdtempSync(path.join(tmpdir(), "nk-session-")));

describe("üye oturumu", () => {
  it("çıkışta ve parola sürümü artınca eski çerez geçersizdir", async () => {
    const { run, one } = await import("@/lib/db");
    const auth = await import("@/lib/auth");
    run("INSERT INTO users (email, name, pass_hash, salt) VALUES ('s@example.com', 'S', 'x', 'y')");
    const id = one<{ id: number }>("SELECT id FROM users WHERE email = 's@example.com'")!.id;

    await auth.startUserSession(id);
    const copied = jar.get("nk_session")!;
    expect((await auth.getUser())?.id).toBe(id);
    await auth.endUserSession();
    jar.set("nk_session", copied);
    expect(await auth.getUser()).toBeNull();

    await new Promise((r) => setTimeout(r, 5)); // yeni belirteç farklı olsun
    await auth.startUserSession(id);
    expect(await auth.getUser()).not.toBeNull();
    run("UPDATE users SET session_version = session_version + 1 WHERE id = ?", id);
    expect(await auth.getUser()).toBeNull();
  });
});
