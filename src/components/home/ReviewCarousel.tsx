"use client";

import { useRef } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { cn } from "@/lib/utils";

export type ReviewItem = { key: string; name: string; tour: string; rating: number; text: string; verified: boolean };

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toLocaleUpperCase("tr")).join("");
const arrow = "inline-flex size-11 items-center justify-center rounded-full bg-white text-navy shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-navy/30";

/** Yatay kaydırmalı yorum şeridi: dokunmatikte parmakla, masaüstünde oklarla kayar (scroll-snap). */
export function ReviewCarousel({ items }: { items: ReviewItem[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const go = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const card = el.querySelector("li");
    const step = card ? card.getBoundingClientRect().width + 20 : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir === 1 && atEnd) el.scrollTo({ left: 0, behavior: "smooth" });
    else if (dir === -1 && el.scrollLeft <= 4) el.scrollTo({ left: el.scrollWidth, behavior: "smooth" });
    else el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <ul ref={ref} aria-label="Misafir yorumları" className="-mx-4 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-3 pt-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {items.map((r) => (
          <li key={r.key} className="w-[85%] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc((100%-40px)/3)]">
            <figure className="relative flex h-full flex-col rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
              <Quote className="absolute right-5 top-5 size-10 fill-sky-50 text-sky-100" aria-hidden />
              <div className="flex gap-0.5" role="img" aria-label={`5 üzerinden ${r.rating} yıldız`}>
                {Array.from({ length: 5 }).map((_, i) => <Star key={i} className={cn("size-4", i < r.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200")} aria-hidden />)}
              </div>
              <blockquote className="mt-4 flex-1 text-[15px] leading-relaxed text-slate-700">“{r.text}”</blockquote>
              <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-navy to-sky-600 text-sm font-bold text-white" aria-hidden>{initials(r.name)}</span>
                <span className="min-w-0 flex-1">
                  <strong className="block truncate text-sm text-navy">{r.name}</strong>
                  {r.tour && <span className="block truncate text-xs text-slate-500">{r.tour}</span>}
                </span>
                {r.verified
                  ? <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700"><BadgeCheck className="size-3.5" aria-hidden /> Doğrulanmış</span>
                  : <span className="shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-500">Örnek yorum</span>}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="mt-3 flex justify-end gap-2">
          <button type="button" onClick={() => go(-1)} aria-label="Önceki yorumlar" className={arrow}><ChevronLeft className="size-5" /></button>
          <button type="button" onClick={() => go(1)} aria-label="Sonraki yorumlar" className={arrow}><ChevronRight className="size-5" /></button>
        </div>
      )}
    </div>
  );
}
