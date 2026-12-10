"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Tour } from "@/data/tours";
import { getTourPhotos } from "@/data/tour-images";
import { cn } from "@/lib/utils";

interface Slide { src: string; pos: string; caption: string; alt: string; contain?: boolean }

/** Tura ait fotoğraf varsa onları, yoksa kategori çizimini farklı kadrajlarla (örnek görsel) gösterir. */
export function Gallery({ tour }: { tour: Tour }) {
  const photos = getTourPhotos(tour.slug, tour.category, tour.photos, tour.title);
  const real = photos.length > 0;
  const slides: Slide[] = real
    ? photos.map((ph) => ({ src: ph.src, pos: "center", caption: "", alt: ph.alt, contain: ph.contain }))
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
  // 5'ten fazla fotoğrafta küçük resimler tek sırada kayar; seçili olan görünür alana getirilir (sayfa kaydırılmaz).
  useEffect(() => {
    const el = strip.current, b = el?.children[i] as HTMLElement | undefined;
    if (!el || !b || !scrollable) return;
    if (b.offsetLeft < el.scrollLeft || b.offsetLeft + b.offsetWidth > el.scrollLeft + el.clientWidth) el.scrollTo({ left: b.offsetLeft - (el.clientWidth - b.offsetWidth) / 2, behavior: "smooth" });
  }, [i, scrollable]);
  // Birden çok gerçek fotoğraf varsa otomatik kayar (fareyle/dokunuşla durur; hareket azaltma tercihine uyar).
  useEffect(() => {
    if (!real || !many || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((n) => (n + 1) % slides.length), 4000);
    return () => clearInterval(t);
  }, [real, many, paused, slides.length]);
  return (
    <div>
      <div className={cn("relative aspect-[16/9] overflow-hidden rounded-3xl", "bg-slate-200")} role="group" aria-roledescription="galeri" aria-label={`${tour.destination} galerisi`}
        onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { if (touchX.current == null) return; const dx = e.changedTouches[0].clientX - touchX.current; touchX.current = null; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); }}>
        {cur.contain && <Image src={cur.src} alt="" aria-hidden fill sizes="30vw" className="scale-110 object-cover blur-2xl" />}
        <Image src={cur.src} alt={cur.alt} fill priority unoptimized={!real} sizes="(min-width:1024px) 60vw, 100vw" className={cur.contain ? "object-contain p-6 sm:p-12" : "object-cover"} style={{ objectPosition: cur.pos }} />
        {!real && <p className="absolute bottom-3 left-3 rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white">{cur.caption} · örnek görsel</p>}
        {many && (
          <>
            <button type="button" aria-label="Önceki görsel" onClick={() => go(i - 1)} className="absolute left-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow"><ChevronLeft /></button>
            <button type="button" aria-label="Sonraki görsel" onClick={() => go(i + 1)} className="absolute right-3 top-1/2 inline-flex size-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy shadow"><ChevronRight /></button>
          </>
        )}
      </div>
      {many && (
        <div ref={strip} className={cn("mt-3 gap-2", scrollable ? "relative flex snap-x snap-mandatory overflow-x-auto p-0.5 pb-2 [scrollbar-width:thin]" : cn("grid", slides.length >= 5 ? "grid-cols-5" : slides.length >= 4 ? "grid-cols-4" : "grid-cols-3 sm:grid-cols-4"))}>
          {slides.map((s, idx) => (
            <button key={idx} type="button" aria-label={`${idx + 1}. görseli göster`} aria-current={idx === i} onClick={() => setI(idx)} className={cn("relative aspect-[16/10] overflow-hidden rounded-xl ring-2", scrollable && "w-[calc((100%-2rem)/5)] shrink-0 snap-start", idx === i ? "ring-action" : "ring-transparent opacity-80 hover:opacity-100")}>
              <Image src={s.src} alt="" fill unoptimized={!real} sizes="160px" className="object-cover" style={{ objectPosition: s.pos }} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
