"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { BadgePercent, ChevronLeft, ChevronRight, Flower2, Sun } from "lucide-react";
import type { Campaign } from "@/data/campaigns";
import { cn } from "@/lib/utils";

const INTERVAL = 3000;

/** Başlıkta highlight geçiyorsa o kısım sarı-turuncu parlak yazıyla vurgulanır. */
function titleParts(c: Campaign) {
  const i = c.highlight ? c.title.indexOf(c.highlight) : -1;
  if (!c.highlight || i < 0) return c.title;
  return (<>{c.title.slice(0, i)}<span className="bg-gradient-to-r from-yellow-300 via-amber-300 to-orange-400 bg-clip-text text-transparent">{c.highlight}</span>{c.title.slice(i + c.highlight.length)}</>);
}

/**
 * Kayan kampanya şeridi: kartlar sırayla sola kayar, ortaya gelen kart büyür (yanlardakiler küçük ve soluk).
 * Otomatik ilerler; fare üstündeyken/odaktayken durur. Oklar, noktalar ve parmakla kaydırma desteklenir.
 * Kart sayısı azsa liste çoğaltılır, böylece başa dönen kart görünmeden (arkadan) yer değiştirir.
 */
export function CampaignSlider({ campaigns }: { campaigns: Campaign[] }) {
  const n = campaigns.length;
  const items = n > 0 && n < 5 ? [...campaigns, ...campaigns] : campaigns;
  const m = items.length;
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);

  const go = useCallback((dir: 1 | -1) => setActive((a) => (a + dir + m) % m), [m]);

  useEffect(() => {
    if (paused || m < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => go(1), INTERVAL);
    return () => clearInterval(t);
  }, [paused, m, go]);

  if (!n) return null;
  // Kartın etkin karta göre konumu: 0 = orta, -1 = sol, 1 = sağ, diğerleri gizli
  const offsetOf = (i: number) => { const x = (i - active + m) % m; return x > m / 2 ? x - m : x; };
  const current = active % n;

  return (
    <section id="kampanyalar" aria-roledescription="carousel" aria-label="Kampanyalar" className="relative scroll-mt-32"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={(e) => { setPaused(true); touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => { const s = touchX.current; touchX.current = null; if (s === null) return; const dx = e.changedTouches[0].clientX - s; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); }}>
      <div className="relative -mx-4 h-[370px] overflow-hidden sm:h-[390px] lg:mx-0 lg:h-[470px]">
        {items.map((c, i) => {
          const off = offsetOf(i);
          const visible = Math.abs(off) <= 1;
          const center = off === 0;
          return (
            <Link key={i} href={c.href} aria-hidden={!visible} tabIndex={visible ? undefined : -1}
              aria-roledescription="slide" aria-label={`${(i % n) + 1} / ${n}: ${c.title}`}
              style={{ transform: `translate(calc(-50% + ${off} * var(--step)), -50%) scale(${center ? 1 : 0.8})`, zIndex: center ? 20 : visible ? 10 : 0 }}
              className={cn(
                "group absolute left-1/2 top-1/2 flex min-h-[290px] [--step:92%] lg:[--step:84%] w-[80%] flex-col justify-center gap-3 rounded-2xl bg-gradient-to-br p-6 text-white transition-[transform,opacity,box-shadow] duration-700 ease-out sm:w-[60%] lg:min-h-[360px] lg:w-[40%] lg:p-10",
                c.grad,
                center ? "opacity-100 shadow-2xl" : visible ? "opacity-70 shadow-md hover:opacity-90" : "pointer-events-none opacity-0",
              )}>
              <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase", c.badgeGradient === "yellow" ? "bg-gradient-to-r from-yellow-200 via-yellow-300 to-amber-400 text-amber-950 shadow-md ring-1 ring-white/50" : c.badgeGradient === "pink" ? "bg-gradient-to-r from-amber-400 via-orange-500 to-fuchsia-600 shadow-md ring-1 ring-white/30" : c.badgeGradient === "green" ? "bg-gradient-to-r from-lime-400 via-emerald-500 to-teal-600 shadow-md ring-1 ring-white/30" : c.badgeGradient ? "bg-gradient-to-r from-amber-400 via-action to-rose-500 shadow-md ring-1 ring-white/30" : "bg-action")}>{c.badgeIcon === "flower" && <Flower2 aria-hidden className="size-4 fill-lime-300 text-green-700" />}{c.badgeIcon === "percent" && <BadgePercent aria-hidden className="size-4 fill-rose-500 text-white" />}{c.badge}</span>
              <h2 className={cn(c.highlight || c.bigTitle ? "text-[1.7rem] font-black tracking-tight drop-shadow-md lg:text-[2.4rem] leading-[1.05] lg:leading-[1.05]" : "text-2xl font-extrabold lg:text-4xl leading-tight lg:leading-tight")}>{titleParts(c)}{c.titleIcon === "sun" && <Sun aria-hidden className="ml-2 inline-block size-7 fill-yellow-300 align-[-0.1em] text-yellow-300 drop-shadow lg:size-9" />}</h2>
              <p className="text-sm text-white/90 lg:text-base">{c.subtitle}</p>
              {c.priceNote && <p className="w-fit rounded-lg bg-white px-3 py-1.5 text-sm font-extrabold uppercase tracking-wide text-emerald-700 shadow-md sm:text-base lg:text-lg">{c.priceNote}</p>}
              <span className="mt-1 w-fit text-sm font-bold underline-offset-4 group-hover:underline">{c.cta ?? "Fırsatı Gör →"}</span>
            </Link>
          );
        })}
        {n > 1 && (<>
          <button type="button" aria-label="Önceki kampanya" onClick={() => go(-1)} className="absolute left-2 lg:left-3 top-1/2 z-30 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white shadow-sm ring-1 ring-white/40 backdrop-blur-sm transition hover:bg-white/45 lg:size-12"><ChevronLeft className="size-6 drop-shadow" /></button>
          <button type="button" aria-label="Sonraki kampanya" onClick={() => go(1)} className="absolute right-2 lg:right-3 top-1/2 z-30 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white shadow-sm ring-1 ring-white/40 backdrop-blur-sm transition hover:bg-white/45 lg:size-12"><ChevronRight className="size-6 drop-shadow" /></button>
        </>)}
      </div>
      {n > 1 && (
        <div className="mt-3 flex items-center justify-center">
          <div className="flex items-center gap-1.5">
            {campaigns.map((c, i) => (
              <button key={i} type="button" aria-label={`${i + 1}. kampanya: ${c.title}`} aria-current={i === current}
                onClick={() => setActive((a) => a - (a % n) + i)}
                className="inline-flex size-6 items-center justify-center">
                <span className={cn("block h-2 rounded-full transition-all", i === current ? "w-6 bg-navy" : "w-2 bg-slate-300")} />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
