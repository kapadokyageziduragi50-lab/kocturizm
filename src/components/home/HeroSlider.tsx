"use client";

import Image from "next/image";
import { useCallback, useEffect, useReducer, useRef, useSyncExternalStore } from "react";
import { heroSlides } from "@/data/tour-images";
import { cn } from "@/lib/utils";

const N = heroSlides.length;
const INTERVAL = 5000;
const SLIDE_MS = 900;

interface State { i: number; seen: number; animate: boolean }
type Action = { type: "next" } | { type: "jump"; to: number } | { type: "snap" } | { type: "resume" };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "next": return { ...s, i: Math.min(s.i + 1, N), seen: Math.max(s.seen, Math.min(s.i + 2, N - 1)), animate: true };
    case "jump": return { i: a.to, seen: Math.max(s.seen, a.to + 1), animate: true };
    case "snap": return { ...s, i: 0, animate: false };
    case "resume": return { ...s, animate: true };
  }
}

const reducedQuery = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => { const m = window.matchMedia(reducedQuery); m.addEventListener("change", cb); return () => m.removeEventListener("change", cb); };

/**
 * Ana sayfa üst alanı arka planı: fotoğraflar her 5 sn'de bir yana kayar, sona gelince kesintisiz başa döner.
 * Görseller sırayla yüklenir (ilk açılışta yalnızca ilk ikisi).  "hareketi azalt" ayarı desteklenir.
 */
export function HeroSlider() {
  const [state, dispatch] = useReducer(reducer, { i: 0, seen: 1, animate: true });
  const reduced = useSyncExternalStore(subscribeReduced, () => window.matchMedia(reducedQuery).matches, () => true);
  const raf = useRef(0);
  const active = state.i % N;
  const playing = !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") dispatch({ type: "next" }); }, INTERVAL);
    return () => clearInterval(t);
  }, [playing]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // Kopya (N. sıra = 0. fotoğraf) görününce animasyonsuz başa sar
  const onEnd = useCallback(() => {
    if (state.i !== N) return;
    dispatch({ type: "snap" });
    raf.current = requestAnimationFrame(() => { raf.current = requestAnimationFrame(() => dispatch({ type: "resume" })); });
  }, [state.i]);

  const slides = [...heroSlides, heroSlides[0]];
  return (
    <>
      <div className="absolute inset-0 -z-10 overflow-hidden bg-navy" data-hero-index={active} aria-roledescription="carousel" aria-label="Türkiye'den manzaralar">
        <div className="flex h-full" style={{ transform: `translateX(-${state.i * 100}%)`, transition: state.animate ? `transform ${SLIDE_MS}ms cubic-bezier(.65,0,.35,1)` : "none" }} onTransitionEnd={onEnd}>
          {slides.map((s, k) => {
            const isClone = k === N;
            const render = isClone ? state.seen >= N - 1 : k <= state.seen;
            return (
              <div key={k} className="relative h-full w-full shrink-0" aria-hidden={isClone || k !== active} role="group" aria-label={`${k + 1} / ${N}: ${s.city}`}>
                {render && <Image src={s.photo.src} alt={isClone || k !== active ? "" : s.photo.alt} fill priority={k === 0} sizes="100vw" className="object-cover" />}
              </div>
            );
          })}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-navy/35 via-navy/10 to-navy/30" />
      </div>

      <div className="absolute right-3 top-2 z-10 scale-90 sm:scale-100 flex items-center gap-2 rounded-full bg-navy/60 px-3 py-1.5 text-white backdrop-blur sm:right-5 sm:top-5">
        <span className="hidden text-xs font-semibold sm:inline" aria-live="off">{heroSlides[active].city}</span>
        <div className="flex gap-1.5" role="group" aria-label="Fotoğraf seç">
          {heroSlides.map((s, k) => (
            <button key={s.city} type="button" aria-label={`${s.city} fotoğrafı`} aria-current={k === active} onClick={() => dispatch({ type: "jump", to: k })}
              className="inline-flex size-4 items-center justify-center"><span className={cn("block h-1.5 rounded-full transition-all", k === active ? "w-5 bg-white" : "w-1.5 bg-white/50")} /></button>
          ))}
        </div>
      </div>
    </>
  );
}
