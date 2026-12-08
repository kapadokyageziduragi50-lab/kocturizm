import { readUploadedPhoto } from "@/lib/uploads";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: RouteContext<"/api/foto/[name]">) {
  const buf = readUploadedPhoto((await ctx.params).name);
  if (!buf) return new Response("Bulunamadı", { status: 404 });
  return new Response(new Uint8Array(buf), { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" } });
}
