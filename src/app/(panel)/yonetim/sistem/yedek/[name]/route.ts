import { readFileSync } from "node:fs";
import { getAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { backupPath } from "@/lib/backup";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";

/** Sunucuda saklanan otomatik yedeklerden birini indirir. */
export async function GET(_req: Request, ctx: RouteContext<"/yonetim/sistem/yedek/[name]">) {
  const adm = await getAdmin();
  if (!adm) return new Response("Yetkisiz", { status: 401 });
  if (!can(adm.role, "yedek")) return new Response("Bu işlem için yetkiniz yok", { status: 403 });
  const name = (await ctx.params).name;
  const file = backupPath(name);
  if (!file) return new Response("Bulunamadı", { status: 404 });
  let data: Buffer;
  try { data = readFileSync(file); } catch { return new Response("Bulunamadı", { status: 404 }); }
  audit(adm.username, "yedek.indir", name);
  return new Response(new Uint8Array(data), { headers: { "Content-Type": "application/octet-stream", "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" } });
}
