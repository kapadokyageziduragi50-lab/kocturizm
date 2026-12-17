import { after } from "next/server";
import { NextResponse, type NextRequest } from "next/server";
import { run } from "@/lib/db";
import { retrieveCheckout } from "@/lib/iyzico";
import { applyPaymentResult, reservationByToken } from "@/lib/payments";
import { syncReservation } from "@/lib/sheets";
import { notifyAdmin, notifyReservation } from "@/lib/mail";
import { notifyPaymentSuccess } from "@/lib/notifications";

export const dynamic = "force-dynamic";

/** iyzico, ödeme sonrası tarayıcıyı buraya POST ile yönlendirir. Sonuç sunucudan sunucuya doğrulanır; gelen form verisine güvenilmez. */
export async function POST(req: NextRequest) {
  const origin = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || req.nextUrl.origin).replace(/\/$/, "");
  const go = (path: string) => NextResponse.redirect(`${origin}${path}`, 303);
  const form = await req.formData().catch(() => null);
  const token = String(form?.get("token") ?? "");
  if (!token || token.length > 200) return go("/");
  const r = reservationByToken(token);
  if (!r) return go("/");
  try {
    const result = await retrieveCheckout(token, r.code);
    const out = applyPaymentResult(token, result);
    const alert = out.alert;
    if (alert) after(() => notifyAdmin("Ödeme uyarısı", alert));
    if (out.ok) {
      // Yer ayrılamadıysa müşteriye "onaylandı" iletisi gitmez; yönetim uyarılır
      if (!out.already) after(async () => { await syncReservation(out.code); if (!alert) { await notifyReservation(out.code); await notifyPaymentSuccess(out.code); } });
      return go(`/rezervasyon/${out.code}?odeme=basarili`);
    }
    if (out.review) return go(`/rezervasyon/${r.code}`);
    return go(`/rezervasyon/${r.code}?odeme=hata&m=${encodeURIComponent(out.message.slice(0, 160))}`);
  } catch (e) {
    console.error("[iyzico] callback hatası:", e instanceof Error ? e.message : e);
    run("UPDATE reservations SET sync_error = ? WHERE id = ?", "odeme dogrulama hatasi", r.id);
    return go(`/rezervasyon/${r.code}?odeme=hata&m=${encodeURIComponent("Ödeme sonucu doğrulanamadı. Çekim yapıldıysa lütfen bizimle iletişime geçin.")}`);
  }
}

export function GET(req: NextRequest) {
  return NextResponse.redirect(new URL("/", req.url), 303);
}
