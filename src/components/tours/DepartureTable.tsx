"use client";

import type { Tour } from "@/data/tours";
import { formatDate, formatPrice } from "@/lib/format";

export function DepartureTable({ tour, seats }: { tour: Tour; seats: Record<string, number> }) {
  function choose(date: string) {
    window.dispatchEvent(new CustomEvent("tour-date", { detail: date }));
    const target = ["rezervasyon", "rezervasyon-masaustu"].map((id) => document.getElementById(id)).find((el) => el && el.offsetParent !== null);
    target?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  return (
    <div className="relative overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[480px] text-left text-sm">
        <caption className="sr-only">Hareket tarihleri ve kontenjan</caption>
        <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="p-3">Tarih</th><th className="p-3">Fiyat</th><th className="p-3">Kontenjan</th><th className="p-3"><span className="sr-only">Seç</span></th></tr></thead>
        <tbody className="divide-y">
          {tour.departures.map((d) => {
            const left = seats[d] ?? 0;
            return (
              <tr key={d}>
                <td className="p-3 font-semibold text-navy">{formatDate(d)}</td>
                <td className="p-3 font-bold text-action">{formatPrice(tour.price)}</td>
                <td className="p-3">{left === 0 ? <span className="font-semibold text-slate-500">Kontenjan doldu</span> : left <= 5 ? <span className="font-semibold text-rose-600">Son {left} kişi!</span> : <span className="text-emerald-700">{left} kişilik yer var</span>}</td>
                <td className="p-3 text-right"><button type="button" disabled={left === 0} onClick={() => choose(d)} className="min-h-10 rounded-lg bg-navy px-4 text-xs font-bold text-white hover:bg-navy-light disabled:opacity-40">Bu Tarihi Seç</button></td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
