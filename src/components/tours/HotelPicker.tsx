"use client";

import { useId, useState } from "react";
import { BedDouble, Check, ChevronDown } from "lucide-react";
import type { HotelOption } from "@/data/tours";
import { tourPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

/** Tarih seçiminin altındaki açılır-kapanır otel seçimi kutusu. openKey (seçilen tarih) değişince kendiliğinden açılır, otel seçilince kapanır. */
export function HotelPicker({ options, value, onChange, single = false, openKey, alwaysOpen = false, className }: { options: HotelOption[]; value: number | null; onChange: (i: number) => void; single?: boolean; openKey?: string; /** Açılır-kapanır olmadan her zaman açık liste (pencere içinde) */ alwaysOpen?: boolean; className?: string }) {
  const [openState, setOpen] = useState(value === null);
  const open = alwaysOpen || openState;
  const [key, setKey] = useState(openKey);
  if (key !== openKey) { setKey(openKey); setOpen(true); }
  const priceOf = (h: HotelOption) => tourPrice(single && h.singlePrice ? { price: h.singlePrice, priceEur: h.singlePriceEur } : h);
  const sel = value === null ? undefined : options[value];
  const listId = useId();
  return (
    <div className={cn("overflow-hidden rounded-xl border-2 border-navy/15 bg-slate-50", className)}>
      <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => setOpen(!open)} className="flex min-h-11 w-full items-center gap-2 p-3 text-left hover:bg-slate-100">
        <BedDouble className="size-4 shrink-0 text-navy" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-bold uppercase tracking-wide text-navy">Otel seçimi</span>
          {!open && (sel ? <span className="mt-0.5 block truncate text-xs text-slate-600">{sel.name}</span> : <span className="mt-0.5 block text-xs font-semibold text-rose-600">Lütfen otel seçin</span>)}
        </span>
        {!open && sel && <span className="shrink-0 rounded-md bg-orange-50 px-2 py-0.5 text-xs font-extrabold text-action">{priceOf(sel)}</span>}
        <ChevronDown className={cn("size-4 shrink-0 text-navy transition-transform", open && "rotate-180")} aria-hidden />
      </button>
      {open && (
        <div id={listId} className="px-3 pb-3">
          <div className="space-y-2" role="radiogroup" aria-label="Otel seçimi">
            {options.map((h, i) => (
              <label key={h.name} className={cn("flex min-h-11 cursor-pointer items-start gap-2.5 rounded-lg border bg-white p-2.5 text-sm transition", value === i ? "border-navy ring-2 ring-navy/20" : "border-slate-200 hover:border-navy/40")}>
                <input type="radio" name="otel" checked={value === i} onChange={() => { onChange(i); if (!alwaysOpen) setOpen(false); }} className="sr-only" />
                <span className={cn("mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full border-2", value === i ? "border-navy bg-navy text-white" : "border-slate-300")} aria-hidden>{value === i && <Check className="size-3" />}</span>
                <span className="min-w-0 flex-1 leading-snug text-slate-700">{h.name}</span>
                <span className="shrink-0 rounded-md bg-orange-50 px-2 py-0.5 text-xs font-extrabold text-action">{priceOf(h)}</span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-slate-500">{single ? "Tek kişi katılım (single oda) fiyatlarıdır." : "Fiyatlar kişi başıdır (çift kişilik oda)."}{!single && options.some((h) => h.singlePrice) && " Tek kişi katılımda fiyat değişir."}</p>
        </div>
      )}
    </div>
  );
}
