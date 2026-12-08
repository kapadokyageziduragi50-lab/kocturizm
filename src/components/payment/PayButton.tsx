"use client";

import { useState } from "react";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";
import { CheckoutForm } from "./CheckoutForm";
import { startPayment } from "./startPayment";

/** Rezervasyon sayfasında ödenmemiş rezervasyon için kartla ödemeyi (yeniden) başlatır. */
export function PayButton({ code }: { code: string }) {
  const [html, setHtml] = useState("");
  const [url, setUrl] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function go() {
    setBusy(true); setError("");
    const r = await startPayment(code);
    setBusy(false);
    if (r.ok) { setHtml(r.html); setUrl(r.url); } else setError(r.error);
  }
  return (
    <div className="space-y-3">
      {!html && <button type="button" onClick={go} disabled={busy} className={cn(actionButton, "w-full sm:w-auto")}>{busy ? "Form açılıyor…" : "Kartla Öde (iyzico)"}</button>}
      {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
      {html && <><CheckoutForm html={html} />{url && <p className="text-xs text-slate-500">Form açılmazsa <a href={url} className="font-bold underline">güvenli ödeme sayfasına</a> gidin.</p>}</>}
    </div>
  );
}
