"use client";

import { BedDouble, Check } from "lucide-react";
import type { HotelOption } from "@/data/tours";
import { tourPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Tarih seçiminin altında açılan otel seçimi kutusu; fiyat kişi başıdır. */
export function HotelPicker({ options, value, onChange, single = false, className }: { options: HotelOption[]; value: number; onChange: (i: number) => void; single?: boolean; className?: string }) {
  return (
    <fieldset className={cn("rounded-xl border-2 border-navy/15 bg-slate-50 p-3", className)}>
      <legend className="flex items-center gap-1.5 px-1 text-xs font-bold uppercase tracking-wide text-navy"><BedDouble className="size-4" aria-hidden /> Otel seçimi</legend>
      <div className="space-y-2" role="radiogroup">
        {options.map((h, i) => (
          <label key={h.name} className={cn("flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border bg-white p-2.5 text-sm transition", value === i ? "border-navy ring-2 ring-navy/20" : "border-slate-200 hover:border-navy/40")}>
            <input type="radio" name="otel" checked={value === i} onChange={() => onChange(i)} className="sr-only" />
            <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2", value === i ? "border-navy bg-navy text-white" : "border-slate-300")} aria-hidden>{value === i && <Check className="size-3" />}</span>
            <span className="min-w-0 flex-1 leading-snug text-slate-700">{h.name}</span>
            <span className="shrink-0 rounded-md bg-sky-100 px-2 py-0.5 text-xs font-extrabold text-navy">{tourPrice(single && h.singlePrice ? { price: h.singlePrice, priceEur: h.singlePriceEur } : h)}</span>
          </label>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-slate-500">{single ? "Tek kişi katılım (single oda) fiyatlarıdır." : "Fiyatlar kişi başıdır (çift kişilik oda)."}{!single && options.some((h) => h.singlePrice) && " Tek kişi katılımda fiyat değişir."}</p>
    </fieldset>
  );
}
