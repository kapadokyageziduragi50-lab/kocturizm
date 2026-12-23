import { NextResponse, type NextRequest } from "next/server";
import { one, run, type ReservationRow } from "@/lib/db";
import { decryptField } from "@/lib/crypto";
import { initCheckout, iyzicoConfigured } from "@/lib/iyzico";
import { rateLimit } from "@/lib/auth";
import { clientIpFrom } from "@/lib/client-ip";
import { recordAttempt, seatsStillAvailable, underReview } from "@/lib/payments";

export const dynamic = "force-dynamic";

/** Rezervasyon için iyzico Checkout Formu başlatır. Yalnızca ödenmemiş, iptal edilmemiş rezervasyonlar için. */
export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { code?: unknown } | null;
  const code = String(body?.code ?? "");
  if (!/^NK[0-9A-F]{14}$/.test(code)) return NextResponse.json({ error: "Geçersiz rezervasyon kodu." }, { status: 400 });
  const forwarded = clientIpFrom(req.headers.get("x-forwarded-for"));
  const ip = forwarded === "yerel" ? "127.0.0.1" : forwarded;
  if (!rateLimit(`pay:${ip}`, 12, 10 * 60_000)) return NextResponse.json({ error: "Çok fazla deneme, lütfen biraz bekleyin." }, { status: 429 });
  if (!iyzicoConfigured()) return NextResponse.json({ error: "Çevrimiçi ödeme şu an kullanılamıyor. Lütfen havale/EFT ile ödeyin veya bizi arayın." }, { status: 503 });

  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
  if (!r) return NextResponse.json({ error: "Rezervasyon bulunamadı." }, { status: 404 });
  if (r.payment_status === "odendi") return NextResponse.json({ error: "Bu rezervasyonun ödemesi zaten alınmış." }, { status: 409 });
  if (r.status === "iptal") return NextResponse.json({ error: "Rezervasyon iptal edilmiş." }, { status: 409 });

  if (underReview(r.code)) return NextResponse.json({ error: "Önceki ödemeniz güvenlik incelemesinde. Lütfen tekrar ödeme yapmayın; sizinle iletişime geçeceğiz." }, { status: 409 });
  if (!seatsStillAvailable(r)) return NextResponse.json({ error: "Ödeme süresi doldu ve bu tarihte yeterli yer kalmadı. Lütfen başka bir tarih seçin veya bizi arayın." }, { status: 409 });

  const origin = (process.env.NEXT_PUBLIC_SITE_URL?.trim() || req.nextUrl.origin).replace(/\/$/, "");
  try {
    const idNo = r.id_no_enc ? decryptField(r.id_no_enc) : "";
    const out = await initCheckout(r, { callbackUrl: `${origin}/api/payment/iyzico/callback`, ip, idNo, idType: r.id_type ?? "tc" });
    recordAttempt(r.code, out.token);
    run("UPDATE reservations SET payment_token = ?, online = 1 WHERE id = ?", out.token, r.id);
    return NextResponse.json({ token: out.token, checkoutFormContent: out.checkoutFormContent, paymentPageUrl: out.paymentPageUrl ?? null });
  } catch (e) {
    console.error("[iyzico] init hatası:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "Ödeme formu başlatılamadı. Lütfen tekrar deneyin." }, { status: 502 });
  }
}
