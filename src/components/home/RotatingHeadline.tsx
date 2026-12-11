"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

const WORDS = ["Tur", "Rota", "Tatil", "Gezi"];
const INTERVAL = 2600;

/**
 * "Avantajlı ___ Seçenekleri": ortadaki kelime yarı saydam kutu içinde, altı kırmızı çizgili, sırayla aşağıdan yukarı kayarak değişir.
 * Ekran okuyucular için başlık sabit metindir; hareket azaltma tercihinde animasyon yapılmaz.
 */
export function RotatingHeadline() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI((x) => (x + 1) % WORDS.length), INTERVAL);
    return () => clearInterval(t);
  }, []);
  return (
    <h1 className="text-center text-3xl font-extrabold text-white drop-shadow-lg sm:text-5xl">
      <span className="sr-only">Avantajlı Tur, Rota, Tatil ve Gezi Seçenekleri</span>
      <span aria-hidden className="inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:gap-x-4">
        <span>Avantajlı</span>
        <span className="relative inline-grid overflow-hidden rounded-lg bg-white/20 px-3 pb-1.5 pt-0.5 shadow-sm ring-1 ring-white/25 backdrop-blur-[2px] sm:px-5">
          {WORDS.map((w, k) => (
            <span key={w} className={cn("col-start-1 row-start-1 text-center transition-all duration-500 ease-out",
              k === i ? "translate-y-0 opacity-100" : k === (i - 1 + WORDS.length) % WORDS.length ? "-translate-y-full opacity-0" : "translate-y-full opacity-0")}>
              {w}
            </span>
          ))}
          <span className="absolute inset-x-2 bottom-1 h-[3px] rounded-full bg-rose-500 sm:inset-x-3" />
        </span>
        <span>Seçenekleri</span>
      </span>
    </h1>
  );
}
