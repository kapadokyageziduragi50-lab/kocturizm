"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Tour } from "@/data/tours";
import { getTourPhotos, type Photo } from "@/data/tour-images";
import { cn } from "@/lib/utils";

interface Slide { src: string; pos: string; caption: string; alt: string; contain?: boolean; credit?: Photo["credit"] }

/** Tura ait fotoğraf varsa onları, yoksa kategori çizimini farklı kadrajlarla (örnek görsel) gösterir. */
export function Gallery({ tour }: { tour: Tour }) {
  const photos = getTourPhotos(tour.slug, tour.category, tour.photos, tour.title);
  const real = photos.length > 0;
  const slides: Slide[] = real
    ? photos.map((ph) => ({ src: ph.src, pos: "center", caption: "", alt: ph.alt, contain: ph.contain, credit: ph.credit }))
    : [
        { src: `/img/${tour.category}.svg`, pos: "center", caption: tour.highlights[0] ?? tour.destination },
        { src: "/img/hero.svg", pos: "30% center", caption: tour.highlights[1] ?? tour.destination },
        { src: `/img/${tour.category}.svg`, pos: "left bottom", caption: tour.highlights[2] ?? tour.destination },
        { src: `/img/${tour.category}.svg`, pos: "right top", caption: tour.highlights[3] ?? tour.destination },
      ].map((s) => ({ ...s, alt: `${tour.destination}: ${s.caption}` }));
  const [i, setI] = useState(0);
  const many = slides.length > 1;
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const cur = slides[i];
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const scrollable = slides.length > 5;
  const [edge, setEdge] = useState({ left: false, right: true });
  const onStrip = () => { const el = strip.current; if (el) setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 }); };
  const nudge = (dir: 1 | -1) => { const el = strip.current; if (el) el.scrollBy({ left: dir * el.clientWidth * 0.6, behavior: "smooth" }); };
  // 5'ten fazla fotoğrafta küçük resimler tek sırada kayar; seçili olan görünür alana getirilir (sayfa kaydırılmaz).
  useEffect(() => {
    const el = strip.current, b = el?.children[i] as HTMLElement | undefined;
    if (!el || !b || !scrollable) return;
    if (b.offsetLeft < el.scrollLeft || b.offsetLeft + b.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollTo({ left: b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [i, scrollable]);
  // Birden çok gerçek fotoğraf varsa otomatik kayar (fareyle/dokunuşla durur; "hareketi azalt" açıkken kayma efekti olmadan değişir).
  useEffect(() => {
    if (!real || !many || paused) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, [real, many, paused, slides.length]);
  return (
    <div>
      <div className={cn("relative aspect-[16/9] overflow-hidden rounded-3xl", "bg-slate-200")} role="group" aria-roledescription="galeri" aria-label={`${tour.destination} galerisi`}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); }}>
        <div className="flex h-full transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${i * 100}%)` }}>
          {slides.map((s, idx) => (
            <div key={idx} className="relative h-full w-full shrink-0" aria-hidden={idx !== i}>
              {s.contain && <Image src={s.src} alt="" aria-hidden fill sizes="30vw" className="scale-110 object-cover blur-2xl" />}
              <Image src={s.src} alt={idx === i ? s.alt : ""} fill priority={idx === 0} loading={real || idx === 0 ? "eager" : undefined} unoptimized={!real} sizes="(min-width:1024px) 60vw, 100vw" className={s.contain ? "object-contain p-6 sm:p-12" : "object-cover"} style={{ objectPosition: s.pos }} />
            </div>
          ))}
        </div>
        {!real && <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">{cur.caption} · örnek görsel</p>}
        {many && (
          <>
            <button type="button" aria-label="Önceki görsel" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow"><ChevronLeft /></button>
            <button type="button" aria-label="Sonraki görsel" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow"><ChevronRight /></button>
          </>
        )}
      </div>
      {cur.credit && <p className="mt-2 text-[11px] text-slate-500">Fotoğraf: <a href={cur.credit.url} target="_blank" rel="noopener noreferrer" className="underline">{cur.credit.author}, {cur.credit.license}</a></p>}
      {many && (
        <div className="relative mt-3">
          <div ref={strip} onScroll={onStrip} className={cn("gap-2", scrollable ? "flex snap-x snap-mandatory overflow-x-auto p-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" : cn("grid", slides.length >= 5 ? "grid-cols-5" : slides.length >= 4 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-4"))}>
            {slides.map((s, idx) => (
              <button key={idx} type="button" aria-label={`${idx + 1}. görseli göster`} aria-current={idx === i} onClick={() => setI(idx)} className={cn("relative aspect-[16/10] overflow-hidden rounded-xl ring-2", scrollable && "w-[calc((100%-2rem)/5)] shrink-0 snap-start", idx === i ? "ring-action" : "ring-transparent opacity-80 hover:opacity-100")}>
                <Image src={s.src} alt="" fill unoptimized={!real} sizes="160px" className="object-cover" style={{ objectPosition: s.pos }} />
              </button>
            ))}
          </div>
          {scrollable && edge.left && <button type="button" aria-label="Önceki küçük resimler" onClick={() => nudge(-1)} className="absolute left-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-navy shadow ring-1 ring-black/10 before:absolute before:-inset-1.5 before:content-[''] hover:bg-white"><ChevronLeft className="size-5" aria-hidden /></button>}
          {scrollable && edge.right && <button type="button" aria-label="Diğer küçük resimler" onClick={() => nudge(1)} className="absolute right-1 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-navy shadow ring-1 ring-black/10 before:absolute before:-inset-1.5 before:content-[''] hover:bg-white"><ChevronRight className="size-5" aria-hidden /></button>}
        </div>
      )}
    </div>
  );
}
