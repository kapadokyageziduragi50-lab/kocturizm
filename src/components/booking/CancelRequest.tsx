"use client";

import { useState, useTransition } from "react";
import { requestCancellation } from "@/lib/actions";

export function CancelRequest({ code, requested }: { code: string; requested: boolean }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(requested ? { ok: true, text: "İptal talebiniz alındı. Ekibimiz en kısa sürede sizinle iletişime geçecektir." } : null);
  const [pending, start] = useTransition();
  if (msg?.ok) return <p role="status" className="mt-4 rounded-xl bg-sky-50 p-4 text-sm text-sky-900 print:hidden">{msg.text}</p>;
  return (
    <section className="mt-4 rounded-2xl border bg-white p-5 text-sm print:hidden">
      {!open ? (
        <button onClick={() => setOpen(true)} className="font-semibold text-rose-700 underline">Rezervasyonu iptal etmek istiyorum</button>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); start(async () => { const r = await requestCancellation(code, reason); setMsg(r.ok ? { ok: true, text: "İptal talebiniz alındı. Ekibimiz en kısa sürede sizinle iletişime geçecektir; iade tutarı iptal koşullarına göre belirlenir." } : { ok: false, text: r.error }); }); }} className="space-y-3">
          <label className="block font-medium text-slate-700">İptal nedeni (isteğe bağlı)
            <textarea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} rows={3} className="mt-1 w-full rounded-lg border p-3" /></label>
          <p className="text-xs text-slate-500">İptal talebi ekibimize iletilir; iptal ve iade, turun iptal koşullarına göre onaylandıktan sonra gerçekleşir.</p>
          {msg && !msg.ok && <p role="alert" className="text-sm font-medium text-rose-700">{msg.text}</p>}
          <div className="flex gap-3"><button disabled={pending} className="h-11 rounded-xl bg-rose-600 px-5 font-semibold text-white disabled:opacity-60">{pending ? "Gönderiliyor…" : "İptal talebi gönder"}</button><button type="button" onClick={() => setOpen(false)} className="h-11 rounded-xl px-4 font-semibold text-navy">Vazgeç</button></div>
        </form>
      )}
    </section>
  );
}
