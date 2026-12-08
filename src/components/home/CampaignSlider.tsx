"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Campaign } from "@/data/campaigns";
import { cn } from "@/lib/utils";

/** Masaüstünde 3'lü şerit (ortadaki büyük); mobilde otomatik ilerleyen, kaydırılabilir slider. */
export function CampaignSlider({ campaigns }: { campaigns: Campaign[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);

  const step = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const next = el.scrollLeft + dir * el.clientWidth * 0.85;
    el.scrollTo({ left: dir === 1 && next >= el.scrollWidth - el.clientWidth - 8 ? 0 : Math.max(0, next), behavior: "smooth" });
  };

  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => { if (window.innerWidth < 1024) step(1); }, 5000);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <section id="kampanyalar" aria-roledescription="carousel" aria-label="Kampanyalar" className="relative scroll-mt-32"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      <div ref={ref} className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-[1fr_1.5fr_1fr] lg:items-center lg:overflow-visible lg:px-0">
        {campaigns.map((c, i) => (
          <Link key={c.title} href={c.href} className={cn("group flex w-[85%] shrink-0 snap-center flex-col justify-center gap-3 rounded-2xl bg-gradient-to-br p-6 text-white shadow-md transition hover:shadow-xl sm:w-[60%] lg:w-auto", c.grad, i === 1 ? "lg:min-h-[380px] lg:p-10" : "lg:min-h-[300px]")}>
            <span className="w-fit rounded-full bg-action px-3 py-1 text-xs font-extrabold uppercase">{c.badge}</span>
            <h2 className={cn("font-extrabold leading-tight", i === 1 ? "text-3xl lg:text-4xl" : "text-2xl")}>{c.title}</h2>
            <p className="text-sm text-white/90">{c.subtitle}</p>
            <span className="mt-1 w-fit text-sm font-bold underline-offset-4 group-hover:underline">Fırsatı Gör →</span>
          </Link>
        ))}
      </div>
      <div className="mt-3 flex justify-center gap-3 lg:hidden">
        <button type="button" aria-label="Önceki kampanya" onClick={() => step(-1)} className="inline-flex size-11 items-center justify-center rounded-full border bg-white text-navy"><ChevronLeft /></button>
        <button type="button" aria-label="Sonraki kampanya" onClick={() => step(1)} className="inline-flex size-11 items-center justify-center rounded-full border bg-white text-navy"><ChevronRight /></button>
      </div>
    </section>
  );
}
