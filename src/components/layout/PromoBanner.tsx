"use client";

import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useEffect, useState } from "react";

export interface Promo { title: string; text: string; end: string; href: string; button: string }

// Sabit (deterministik) kar taneleri: sunucu/istemci çıktısı aynı kalır.
const flakes = Array.from({ length: 36 }, (_, i) => ({
  left: (i * 29 + 7) % 100,
  size: 2 + ((i * 7) % 4),
  dur: 5 + ((i * 3) % 6),
  delay: -((i * 13) % 9),
  drift: ((i % 2 ? 1 : -1) * (6 + ((i * 5) % 18))),
}));

const pad = (n: number) => String(n).padStart(2, "0");

export function PromoBanner({ promo }: { promo: Promo }) {
  const key = `promo:${promo.title}|${promo.end}`;
  const [hidden, setHidden] = useState(true);
  const [left, setLeft] = useState<number | null>(null);
  const endMs = new Date(promo.end).getTime();

  useEffect(() => {
    const t0 = setTimeout(() => { try { setHidden(localStorage.getItem(key) === "1"); } catch { setHidden(false); } }, 0);
    const tick = () => setLeft(Math.max(0, endMs - Date.now()));
    const t1 = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(t0); clearTimeout(t1); clearInterval(id); };
  }, [key, endMs]);

  if (hidden || left === null || left <= 0) return null;
  const d = Math.floor(left / 86400000), h = Math.floor(left / 3600000) % 24, m = Math.floor(left / 60000) % 60, s = Math.floor(left / 1000) % 60;
  const endLabel = new Date(endMs).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  const units: [string, string][] = [[pad(d), "GÜN"], [pad(h), "SAAT"], [pad(m), "DK"], [pad(s), "SN"]];

  return (
    <section aria-label="Kampanya duyurusu" className="relative overflow-hidden bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white">
      <div aria-hidden className="pointer-events-none absolute inset-0">
        {flakes.map((f, i) => (
          <span key={i} className="promo-flake" style={{ left: `${f.left}%`, width: f.size, height: f.size, animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, ["--drift" as string]: `${f.drift}px` }} />
        ))}
      </div>
      <div className="relative mx-auto flex max-w-[1520px] flex-col items-center gap-2 px-4 py-3 pr-12 text-center md:flex-row md:justify-center md:gap-8 md:text-left">
        <div className="min-w-0">
          <p className="text-base font-extrabold leading-tight sm:text-xl">
            {promo.title}{" "}
            <span className="ml-1 inline-block rounded bg-white px-2 py-0.5 align-middle text-xs font-extrabold text-red-700 sm:text-sm">SON GÜN {endLabel.toUpperCase()}</span>
          </p>
          {promo.text && <p className="mt-0.5 text-xs text-red-50 sm:text-sm">{promo.text}</p>}
        </div>
        <div className="flex items-center gap-1.5" role="timer" aria-label="Kampanyanın bitmesine kalan süre">
          {units.map(([v, l], i) => (
            <div key={l} className="flex items-center gap-1.5">
              {i > 0 && <span aria-hidden className="font-bold text-white/70">:</span>}
              <div className="min-w-[2.9rem] rounded-lg bg-red-900/70 px-1.5 py-1 text-center ring-1 ring-white/15">
                <div className="text-base font-extrabold tabular-nums leading-none sm:text-lg">{v}</div>
                <div className="mt-0.5 text-[9px] font-bold tracking-wide text-red-100">{l}</div>
              </div>
            </div>
          ))}
        </div>
        <Link href={promo.href} className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-white px-5 text-sm font-bold text-red-700 shadow-sm transition-transform hover:scale-105">
          {promo.button} <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
      <button type="button" aria-label="Duyuruyu kapat" onClick={() => { try { localStorage.setItem(key, "1"); } catch { /* yoksay */ } setHidden(true); }} className="absolute right-2 top-2 inline-flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 md:right-4 md:top-1/2 md:-translate-y-1/2">
        <X className="size-5" aria-hidden />
      </button>
    </section>
  );
}
