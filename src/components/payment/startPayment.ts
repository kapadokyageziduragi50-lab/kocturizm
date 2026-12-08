export type StartResult = { ok: true; html: string; url: string | null } | { ok: false; error: string };

/** Sunucudan iyzico Checkout Formu başlatmasını ister. */
export async function startPayment(code: string): Promise<StartResult> {
  try {
    const res = await fetch("/api/payment/iyzico/init", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code }) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.checkoutFormContent) return { ok: false, error: data.error ?? "Ödeme formu açılamadı. Lütfen tekrar deneyin." };
    return { ok: true, html: data.checkoutFormContent, url: data.paymentPageUrl ?? null };
  } catch {
    return { ok: false, error: "Bağlantı hatası. Lütfen tekrar deneyin." };
  }
}
