"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import { HotelPicker } from "@/components/tours/HotelPicker";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";
import type { Tour } from "@/data/tours";
import { formatDateRange, tourPrice } from "@/lib/format";

const VISIBLE = 4;

export function DepartureTable({ tour, seats }: { tour: Tour; seats: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  const shown = open ? tour.departures : tour.departures.slice(0, VISIBLE);
  const hidden = tour.departures.length - VISIBLE;
  const router = useRouter();
  const hotels = tour.hotelOptions ?? [];
  // Otel seçenekli turda önce otel sorulur (pencere), sonra rezervasyon formuna gidilir
  const [picking, setPicking] = useState<string | null>(null);
  const [hotel, setHotel] = useState<number | null>(null);
  const go = (date: string, h: number | null) => router.push(`/rezervasyon/${tour.slug}?tarih=${date}${h !== null ? `&otel=${h}` : ""}`);
  function choose(date: string) {
    window.dispatchEvent(new CustomEvent("tour-date", { detail: date }));
    if (hotels.length) { setHotel(null); setPicking(date); } else go(date, null);
  }
  useEffect(() => {
    if (!picking) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setPicking(null); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [picking]);
  return (
    <div>
    <div className="relative overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[480px] text-left text-sm">
        <caption className="sr-only">Hareket tarihleri ve kontenjan</caption>
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Tarih</th><th className="p-3">Fiyat</th><th className="p-3">Kontenjan</th><th className="p-3"><span className="sr-only">Seç</span></th></tr></thead>
        <tbody className="divide-y">
          {shown.map((d) => {
            const left = seats[d] ?? 0;
            return (
              <tr key={d}>
                <td className="p-3 font-semibold text-navy">{formatDateRange(d, tour.days)}{tour.departureLabel && <span className="ml-2 inline-block rounded-full bg-action/10 px-2 py-0.5 text-xs font-bold text-action-dark ring-1 ring-action/25">{tour.departureLabel}</span>}</td>
                <td className="p-3 font-bold text-action">{tourPrice(tour)}</td>
                <td className="p-3">{left === 0 ? <span className="font-semibold text-slate-500">Kontenjan doldu</span> : left <= 5 ? <span className="font-semibold text-rose-600">Son {left} kişi!</span> : <span className="text-emerald-700">{left} kişilik yer var</span>}</td>
                <td className="p-3 text-right"><button type="button" disabled={left === 0} onClick={() => choose(d)} className="min-h-10 rounded-lg bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light disabled:opacity-40">Bu Tarihi Seç</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
    {picking && (
      <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onClick={() => setPicking(null)}>
        <div role="dialog" aria-modal="true" aria-labelledby="otel-pencere-baslik" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-5 shadow-xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
          <div className="mb-3 flex items-start justify-between gap-3">
            <div><h3 id="otel-pencere-baslik" className="text-lg font-extrabold text-navy">Otelinizi seçin</h3><p className="text-sm text-slate-600">{formatDateRange(picking, tour.days)}{tour.departureLabel ? ` (${tour.departureLabel})` : ""}</p></div>
            <button type="button" aria-label="Kapat" onClick={() => setPicking(null)} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full bg-slate-100 text-navy hover:bg-slate-200"><X className="size-5" aria-hidden /></button>
          </div>
          <HotelPicker options={hotels} value={hotel} onChange={setHotel} openKey="pencere" alwaysOpen />
          <button type="button" disabled={hotel === null} onClick={() => go(picking, hotel)} className={cn(actionButton, "mt-4 w-full disabled:cursor-not-allowed disabled:opacity-50")}>{hotel === null ? "Önce otel seçin" : "Rezervasyona Devam Et"}</button>
        </div>
      </div>
    )}
    {hidden > 0 && (
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border bg-white px-4 text-sm font-semibold text-navy hover:bg-slate-50">
        {open ? "Tarihleri gizle" : `Tüm tarihleri göster (${tour.departures.length})`}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
    )}
    </div>
  );
}
