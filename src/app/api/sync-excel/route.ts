import { NextResponse } from "next/server";
import { getAdmin } from "@/lib/auth";
import { can } from "@/lib/roles";
import { syncReservation } from "@/lib/sheets";

export const dynamic = "force-dynamic";

/**
 * Bir rezervasyonu Google Sheets web kancasına (yeniden) gönderir. Yalnızca yönetici oturumu ile çağrılabilir.
 * İstek: POST { "code": "NK..." }. Rezervasyon sırasındaki otomatik gönderim aynı syncReservation işlevini doğrudan kullanır.
 */
export async function POST(req: Request) {
  if (!can((await getAdmin())?.role, "rezervasyon.yaz")) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  const code = typeof body?.code === "string" ? body.code : "";
  if (!/^NK[0-9A-F]{14}$/.test(code)) return NextResponse.json({ error: "Geçersiz rezervasyon kodu" }, { status: 400 });
  const r = await syncReservation(code);
  // URL tanımsızsa hata sayılmaz: yalnızca konsola loglanır
  return NextResponse.json(r.ok ? { ok: true } : { ok: false, skipped: !!r.skipped, message: r.error }, { status: r.ok || r.skipped ? 200 : 502 });
}
