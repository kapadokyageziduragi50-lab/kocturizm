"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { Tour } from "@/data/tours";
import { formatDateRange, tourPrice } from "@/lib/format";

const VISIBLE = 4;

export function DepartureTable({ tour, seats }: { tour: Tour; seats: Record<string, number> }) {
  const [open, setOpen] = useState(false);
  const shown = open ? tour.departures : tour.departures.slice(0, VISIBLE);
  const hidden = tour.departures.length - VISIBLE;
  function choose(date: string) {
    window.dispatchEvent(new CustomEvent("tour-date", { detail: date }));
    const target = ["rezervasyon", "rezervasyon-masaustu"].map((id) => document.getElementById(id)).find((el) => el && el.offsetParent !== null);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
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
    {hidden > 0 && (
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="mt-3 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border bg-white px-4 text-sm font-semibold text-navy hover:bg-slate-50">
        {open ? "Tarihleri gizle" : `Tüm tarihleri göster (${tour.departures.length})`}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
    )}
    </div>
  );
}
