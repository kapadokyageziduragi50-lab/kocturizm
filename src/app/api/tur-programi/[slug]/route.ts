import { getTourBySlug } from "@/lib/tour-store";
import { programFileName, tourProgramDocx } from "@/lib/tour-program";
import { DOCX_MIME } from "@/lib/docx";

export const dynamic = "force-dynamic";

/** Tur programı Word dosyası (.docx). Herkese açıktır: tur sayfasındaki bilgilerin aynısıdır. SMS/WhatsApp ile gönderilen bağlantı buraya gelir. */
export async function GET(_req: Request, ctx: RouteContext<"/api/tur-programi/[slug]">) {
  const tour = getTourBySlug((await ctx.params).slug);
  if (!tour) return new Response("Bulunamadı", { status: 404 });
  return new Response(new Uint8Array(tourProgramDocx(tour)), {
    headers: { "Content-Type": DOCX_MIME, "Content-Disposition": `attachment; filename="${programFileName(tour)}"`, "Cache-Control": "public, max-age=600", "X-Content-Type-Options": "nosniff" },
  });
}
