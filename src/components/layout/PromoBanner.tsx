"use client";

import Link from "next/link";
import { ArrowRight, ChevronDown, ChevronUp } from "lucide-react";
import { useEffect, useState } from "react";

export interface Promo { title: string; text: string; end: string; href: string; button: string }

// Sabit (deterministik) kar taneleri: sunucu/istemci çıktısı aynı kalır. Büyük taneler yakın (bulanık, hızlı), küçükler uzak.
const flakes = Array.from({ length: 70 }, (_, i) => {
  const near = i % 5 === 0, far = i % 3 === 0;
  const size = near ? 5 + (i % 3) : far ? 1.5 + (i % 2) * 0.5 : 2.5 + (i % 3) * 0.7;
  return {
    left: (i * 37 + 11) % 100,
    size,
    fall: (near ? 4 : far ? 10 : 7) + ((i * 7) % 5) * 0.6,
    sway: (near ? 5.5 : 3.5) + ((i * 3) % 4) * 0.8,
    swayPx: 6 + ((i * 11) % 16),
    delay: -((i * 17) % 13),
    blur: near ? 1.2 : 0,
    o: near ? 0.95 : far ? 0.55 : 0.8,
  };
});

const pad = (n: number) => String(n).padStart(2, "0");

function Snowman({ className, hat = "#1e293b", scarf = "#dc2626" }: { className?: string; hat?: string; scarf?: string }) {
  return (
    <svg viewBox="0 0 60 84" className={className} aria-hidden>
      <ellipse cx="30" cy="80" rx="22" ry="3" fill="#0f172a" opacity=".12" />
      <circle cx="30" cy="61" r="19" fill="#fff" stroke="#cbd5e1" strokeWidth="1.2" />
      <circle cx="30" cy="35" r="13.5" fill="#fff" stroke="#cbd5e1" strokeWidth="1.2" />
      <circle cx="30" cy="15.5" r="10" fill="#fff" stroke="#cbd5e1" strokeWidth="1.2" />
      <rect x="19" y="9" width="22" height="3.2" rx="1.2" fill={hat} />
      <rect x="22.5" y="-1" width="15" height="11" rx="1.8" fill={hat} />
      <circle cx="26.3" cy="14.5" r="1.3" fill="#0f172a" /><circle cx="33.7" cy="14.5" r="1.3" fill="#0f172a" />
      <path d="M30 17.5 L40 19.6 L30 21.2 Z" fill="#fb923c" />
      <path d="M24.5 21.5 q5.5 2.6 11 0" stroke="#0f172a" strokeWidth="1" fill="none" strokeLinecap="round" />
      <path d="M19 26 q11 6 22 0 l1.2 4.4 q-12 5.5 -24.4 0 z" fill={scarf} />
      <path d="M37 29.5 l3.5 11 l-5 .8 l-1.2 -9.5z" fill={scarf} />
      <circle cx="30" cy="47" r="1.4" fill="#0f172a" /><circle cx="30" cy="56" r="1.4" fill="#0f172a" /><circle cx="30" cy="65" r="1.4" fill="#0f172a" />
      <path d="M13 38 L2 29 M2 29 l-2.6 -3.4 M2 29 l-4 .6" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M47 38 L58 29 M58 29 l2.6 -3.4 M58 29 l4 .6" stroke="#78350f" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  );
}

/** Bandın altında biriken kar: dalgalı yığın; köşelerde daha yüksek tepecikler. */
function SnowDrift() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0">
      <svg viewBox="0 0 1200 28" preserveAspectRatio="none" className="block h-[18px] w-full xl:h-7">
        <defs><linearGradient id="drift-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#fff" /><stop offset="1" stopColor="#e2e8f0" /></linearGradient></defs>
        <path fill="url(#drift-g)" d="M0 28 V9 C40 -2 90 -2 150 8 C230 20 280 4 360 7 C440 10 470 20 560 14 C650 8 700 2 780 8 C860 14 910 22 990 12 C1060 4 1120 -1 1160 6 C1180 9 1195 8 1200 7 V28 Z" />
      </svg>
    </div>
  );
}

export function PromoBanner({ promo }: { promo: Promo }) {
  const key = `promo:${promo.title}|${promo.end}`;
  const [collapsed, setCollapsed] = useState(false);
  const [left, setLeft] = useState<number | null>(null);
  const endMs = new Date(promo.end).getTime();

  useEffect(() => {
    const t0 = setTimeout(() => { try { setCollapsed(localStorage.getItem(key) === "1"); } catch { /* açık kalır */ } }, 0);
    const tick = () => setLeft(Math.max(0, endMs - Date.now()));
    const t1 = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => { clearTimeout(t0); clearTimeout(t1); clearInterval(id); };
  }, [key, endMs]);

  if (left === null || left <= 0) return null;
  const toggle = () => { const n = !collapsed; setCollapsed(n); try { localStorage.setItem(key, n ? "1" : "0"); } catch { /* yoksay */ } };
  const d = Math.floor(left / 86400000), h = Math.floor(left / 3600000) % 24, m = Math.floor(left / 60000) % 60, s = Math.floor(left / 1000) % 60;
  const endLabel = new Date(endMs).toLocaleDateString("tr-TR", { day: "numeric", month: "long" });
  const units: [string, string][] = [[pad(d), "GÜN"], [pad(h), "SAAT"], [pad(m), "DK"], [pad(s), "SN"]];

  return (
    <section aria-label="Kampanya duyurusu" className="relative z-50">
      <div className={`grid transition-[grid-template-rows] duration-500 ease-in-out ${collapsed ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}>
        <div className="relative overflow-hidden bg-gradient-to-b from-red-700 via-red-600 to-red-700 text-white" inert={collapsed}>
          <div aria-hidden className="pointer-events-none absolute inset-0">
            {flakes.map((f, i) => (
              <span key={i} className="promo-flake" style={{ left: `${f.left}%`, animationDuration: `${f.fall}s`, animationDelay: `${f.delay}s`, ["--sway" as string]: `${f.swayPx}px`, ["--o" as string]: f.o, ["--fall" as string]: "300px" }}>
                <i style={{ width: f.size, height: f.size, animationDuration: `${f.sway}s`, animationDelay: `${f.delay}s`, filter: f.blur ? `blur(${f.blur}px)` : undefined }} />
              </span>
            ))}
          </div>
          <SnowDrift />
          <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 hidden xl:block">
            <Snowman className="absolute bottom-1 left-6 h-[62px] w-auto" />
            <Snowman className="absolute bottom-1 left-24 h-11 w-auto" hat="#7f1d1d" scarf="#2563eb" />
            <Snowman className="absolute bottom-1 right-24 h-[58px] w-auto" hat="#0f172a" scarf="#16a34a" />
          </div>
          <div className="relative mx-auto flex max-w-[1520px] flex-col items-center gap-2 px-4 pb-6 pt-3 pr-14 text-center md:flex-row md:justify-center md:gap-8 md:text-left xl:px-40 xl:pr-40">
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
          <button type="button" aria-label="Duyuruyu kapat" aria-expanded onClick={toggle} className="absolute right-2 top-2 inline-flex size-11 items-center justify-center rounded-full bg-white/15 hover:bg-white/25 md:right-4 md:top-3">
            <ChevronUp className="size-6" aria-hidden />
          </button>
        </div>
      </div>
      {collapsed && (
        <div className="relative h-0">
          <button type="button" aria-label="Kampanya duyurusunu aç" aria-expanded={false} onClick={toggle} className="absolute right-3 top-0 inline-flex h-5 w-12 items-center justify-center rounded-b-lg bg-red-600 text-white shadow-md before:absolute before:-inset-2 before:content-[''] hover:bg-red-700 sm:right-1/2 sm:translate-x-1/2">
            <ChevronDown className="size-4" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
