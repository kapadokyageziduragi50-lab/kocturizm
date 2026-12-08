import { listAdminTours } from "@/lib/tour-store";
import { getAdmin } from "@/lib/auth";
import { audit } from "@/lib/audit";
import { can } from "@/lib/roles";
import { all, type ReservationRow } from "@/lib/db";
import { buildWorkbook } from "@/lib/passenger-xlsx";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const adm = await getAdmin();
  if (!adm) return new Response("Yetkisiz", { status: 401 });
  if (!can(adm.role, "kimlik")) return new Response("Bu işlem için yetkiniz yok", { status: 403 });
  const tur = new URL(req.url).searchParams.get("tur") ?? "";
  audit(adm.username, "yolcu.excel", tur || "tümü");
  if (tur && !listAdminTours().some((t) => t.raw.slug === tur)) return new Response("Geçersiz tur", { status: 400 });
  const rows = tur
    ? all<ReservationRow>("SELECT * FROM reservations WHERE tour_slug = ? ORDER BY departure, id", tur)
    : all<ReservationRow>("SELECT * FROM reservations ORDER BY tour_slug, departure, id");
  const date = new Date().toISOString().slice(0, 10);
  const name = `yolcular-${tur || "tum-turlar"}-${date}.xlsx`;
  return new Response(new Uint8Array(buildWorkbook(rows)), {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "no-store",
    },
  });
}
