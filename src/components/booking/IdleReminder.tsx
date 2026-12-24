"use client";

import { useEffect, useRef, useState } from "react";
import { BellRing } from "lucide-react";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

const IDLE_MS = 2 * 60_000;

/** Rezervasyon formunda 2 dakika hiçbir işlem yapılmazsa "bekleyen rezervasyonunuz" uyarısı çıkar. */
export function IdleReminder() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (open) { button.current?.focus(); return; }
    let timer = setTimeout(() => setOpen(true), IDLE_MS);
    const reset = () => { clearTimeout(timer); timer = setTimeout(() => setOpen(true), IDLE_MS); };
    const events = ["pointerdown", "pointermove", "keydown", "input", "scroll"] as const;
    for (const e of events) window.addEventListener(e, reset, { passive: true });
    return () => { clearTimeout(timer); for (const e of events) window.removeEventListener(e, reset); };
  }, [open]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/50 p-4" onKeyDown={(e) => e.key === "Escape" && setOpen(false)}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="bekleyen-baslik" aria-describedby="bekleyen-metin" className="w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl">
        <span className="step-box mx-auto inline-flex size-16 items-center justify-center rounded-full bg-action/10 text-action"><BellRing className="size-8" aria-hidden /></span>
        <h2 id="bekleyen-baslik" className="mt-4 text-lg font-extrabold text-navy">Bekleyen rezervasyonunuz bulunmaktadır</h2>
        <p id="bekleyen-metin" className="mt-2 text-sm text-slate-600">Rezervasyonunuz henüz tamamlanmadı. Yerinizi ayırtmak için bilgileri doldurup işlemi tamamlayın.</p>
        <button ref={button} type="button" onClick={() => setOpen(false)} className={cn(actionButton, "mt-5 w-full")}>Devam Et</button>
      </div>
    </div>
  );
}
