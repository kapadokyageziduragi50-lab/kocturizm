import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { getAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";

/** SQLite'ın tutarlı bir kopyasını (VACUUM INTO) indirir. Yalnızca yedek yetkisi olanlar. */
export async function GET() {
  const adm = await getAdmin();
  if (!adm) return new Response("Yetkisiz", { status: 401 });
  if (!can(adm.role, "yedek")) return new Response("Bu işlem için yetkiniz yok", { status: 403 });
  const dir = mkdtempSync(path.join(tmpdir(), "nk-yedek-"));
  const file = path.join(dir, "yedek.db");
  try {
    db().exec(`VACUUM INTO '${file.replaceAll("'", "''")}'`);
    const data = readFileSync(file);
    audit(adm.username, "yedek.indir", null, `${Math.round(data.length / 1024)} KB`);
    return new Response(data, { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="nigkoc-yedek-${new Date().toISOString().slice(0, 10)}.db"`, "Cache-Control": "no-store" } });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
