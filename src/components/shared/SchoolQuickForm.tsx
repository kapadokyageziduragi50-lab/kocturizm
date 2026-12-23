"use client";

import { useState, useTransition } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { sendSchoolQuickRequest } from "@/lib/actions";
import { actionButton } from "@/components/shared/styles";
import { Honeypot, useAntiSpam } from "@/components/shared/Honeypot";
import { cn } from "@/lib/utils";

const field = "h-12 w-full rounded-xl border border-slate-300 bg-white px-4 text-sm outline-none placeholder:text-slate-500 focus:border-navy focus:ring-4 focus:ring-navy/10";
const sizes = ["20-40 öğrenci", "41-80 öğrenci", "81-150 öğrenci", "150'den fazla öğrenci"];

/** Okul turları sayfasının altındaki hızlı talep formu: telefon + öğrenci sayısı. */
export function SchoolQuickForm() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const spam = useAntiSpam();
  if (sent) return (
    <div role="status" className="flex items-start gap-3 rounded-2xl bg-emerald-50 p-5 text-emerald-900">
      <CheckCircle2 className="mt-0.5 size-6 shrink-0" aria-hidden />
      <div><p className="font-extrabold">Talebiniz alındı</p><p className="mt-0.5 text-sm">Ekibimiz sizi en kısa sürede arayarak okulunuza uygun planı konuşacak.</p></div>
    </div>
  );
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      const f = new FormData(e.currentTarget);
      setError("");
      start(async () => {
        const r = await sendSchoolQuickRequest({ phone: String(f.get("phone")), size: String(f.get("size")), hp: String(f.get("website") ?? ""), ms: spam.elapsed() });
        if (r.ok) setSent(true); else setError(r.error);
      });
    }} className="relative">
      <Honeypot />
      <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <div><label htmlFor="o-tel" className="sr-only">Telefon numaranız</label><input id="o-tel" name="phone" type="tel" required autoComplete="tel" placeholder="Telefon Numaranız" className={field} /></div>
        <div><label htmlFor="o-say" className="sr-only">Öğrenci sayısı</label>
          <select id="o-say" name="size" defaultValue="" className={field}><option value="">Öğrenci Sayısı</option>{sizes.map((s) => <option key={s}>{s}</option>)}</select></div>
        <button type="submit" disabled={pending} className={cn(actionButton, "gap-2 px-7")}>{pending ? "Gönderiliyor…" : <>Teklif Alın <ArrowRight className="size-4" aria-hidden /></>}</button>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm font-medium text-rose-700">{error}</p>}
    </form>
  );
}
