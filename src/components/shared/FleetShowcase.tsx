"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export type FleetVehicle = {
  src: string;
  label: string;
  alt: string;
  big: boolean;
  /** Sekmede büyük yazılan kapasite ve altındaki araç türü */
  seats: string;
  kind: string;
  model: string;
  features: string[];
  /** Sıra: iç görünüm, dış görünüm */
  peek: { src: string; label: string; alt: string }[];
};

/** Telefon ve tablet için sekmeli araç vitrini (masaüstünde üzerine gelince açılan düzen kullanılır). */
export function FleetShowcase({ fleet }: { fleet: FleetVehicle[] }) {
  const [active, setActive] = useState(() => Math.max(0, fleet.findIndex((v) => v.big)));
  const [view, setView] = useState(0);
  const touchX = useRef<number | null>(null);
  const vehicle = fleet[active];
  // Önce dış görünüm gösterilir
  const viewsOf = (v: FleetVehicle) => [...v.peek].reverse();
  const views = viewsOf(vehicle);

  function endSwipe(x: number) {
    if (touchX.current === null) return;
    const delta = x - touchX.current;
    touchX.current = null;
    if (Math.abs(delta) < 40) return;
    setView((c) => Math.min(views.length - 1, Math.max(0, c + (delta < 0 ? 1 : -1))));
  }

  return (
    <div className="p-4 sm:p-6">
      <p className="text-xs font-extrabold uppercase tracking-wider text-sky-700">Araç filomuz</p>
      <h3 className="mt-1 text-lg font-extrabold text-navy">Grubunuza uygun aracı seçin</h3>

      <div role="group" aria-label="Araç seçimi" className="mt-4 grid grid-cols-3 gap-1 rounded-2xl bg-slate-100 p-1">
        {fleet.map((v, i) => (
          <button
            key={v.src}
            type="button"
            aria-pressed={i === active}
            onClick={() => { setActive(i); setView(0); }}
            className={cn(
              "flex min-h-14 flex-col items-center justify-center rounded-xl px-1 py-2 outline-none transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
              i === active ? "bg-navy text-white shadow-md" : "text-navy",
            )}
          >
            <span className="text-lg font-extrabold leading-none">{v.seats}</span>
            <span className={cn("mt-1 text-xs font-semibold leading-none", i === active ? "text-white/85" : "text-slate-600")}>{v.kind}</span>
          </button>
        ))}
      </div>

      <div
        className="relative mt-3 aspect-[16/10] touch-pan-y overflow-hidden rounded-2xl border bg-white shadow-sm"
        onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => endSwipe(e.changedTouches[0].clientX)}
        onTouchCancel={() => { touchX.current = null; }}
      >
        {fleet.flatMap((v, i) => viewsOf(v).map((p, j) => {
          const shown = i === active && j === view;
          return (
            <Image
              key={p.src}
              src={p.src}
              alt={p.alt}
              aria-hidden={!shown}
              fill
              sizes="(min-width:1024px) 1px, 92vw"
              className={cn("transition-opacity duration-300 motion-reduce:transition-none", j === 0 ? "object-contain p-2" : "object-cover", shown ? "opacity-100" : "opacity-0")}
            />
          );
        }))}
      </div>

      <div role="group" aria-label="Görünüm seçimi" className="mt-3 grid grid-cols-2 gap-3">
        {views.map((p, j) => (
          <button
            key={p.src}
            type="button"
            aria-pressed={j === view}
            onClick={() => setView(j)}
            className={cn(
              "flex min-h-14 items-center gap-2.5 rounded-xl border-2 bg-white p-1.5 text-left outline-none transition-colors focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
              j === view ? "border-navy" : "border-slate-200",
            )}
          >
            <span className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg">
              <Image src={p.src} alt="" fill sizes="64px" className={j === 0 ? "object-contain" : "object-cover"} />
            </span>
            <span className="text-xs font-bold leading-tight text-navy">{p.label}</span>
          </button>
        ))}
      </div>

      <div aria-live="polite" className="mt-4 border-t pt-4">
        <p className="text-base font-extrabold text-navy">{vehicle.label}</p>
        <p className="text-sm text-slate-600">{vehicle.model}</p>
        <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-semibold text-slate-700">
          {vehicle.features.map((f) => <li key={f} className="flex items-center gap-1.5"><Check className="size-4 text-emerald-600" aria-hidden />{f}</li>)}
        </ul>
      </div>
    </div>
  );
}
