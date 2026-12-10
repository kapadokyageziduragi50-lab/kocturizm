"use client";

import Link from "next/link";
import type { Tour } from "@/data/tours";
import { transportLabels } from "@/data/tours";
import { compare } from "@/lib/local-list";
import { durationLabel, formatDate, tourPrice } from "@/lib/format";

export function CompareTable({ tours }: { tours: Tour[] }) {
  const slugs = compare.useList();
  const list = slugs.map((s) => tours.find((t) => t.slug === s)).filter((t): t is Tour => !!t);
  if (list.length < 1) return <p className="rounded-2xl border border-dashed p-10 text-center text-slate-600">Karşılaştırmak için tur kartlarındaki karşılaştırma simgesiyle en fazla 3 tur seçin. <Link href="/turlar" className="font-semibold text-navy underline">Turlara göz atın.</Link></p>;
  const rows: [string, (t: Tour) => string][] = [
    ["Fiyat", (t) => `${tourPrice(t)} / ${t.priceUnit ?? "kişi başı"}`], ["Süre", (t) => durationLabel(t.nights, t.days, t.durationText)], ["Ulaşım", (t) => transportLabels[t.transport]],
    ["Çıkış şehri", (t) => t.departureCity], ["Konaklama", (t) => t.hotel], ["Yakın tarih", (t) => (t.departures[0] ? formatDate(t.departures[0]) : "Tarih için arayın")],
    ["Puan", (t) => t.reviewCount > 0 ? `${t.rating} (${t.reviewCount} değerlendirme)` : "Henüz değerlendirme yok"], ["Fiyata dahil", (t) => t.included.join(", ")], ["Fiyata dahil değil", (t) => t.excluded.join(", ")],
  ];
  return (
    <div className="overflow-x-auto rounded-2xl border bg-white">
      <table className="w-full min-w-[640px] text-sm">
        <thead><tr><th className="w-40 p-3 text-left text-xs uppercase text-slate-500">Özellik</th>{list.map((t) => <th key={t.slug} className="p-3 text-left align-top"><Link href={`/turlar/${t.slug}`} className="font-bold text-navy hover:underline">{t.title}</Link><button type="button" onClick={() => compare.toggle(t.slug)} className="mt-1 block text-xs font-semibold text-rose-600 underline">Kaldır</button></th>)}</tr></thead>
        <tbody className="divide-y">{rows.map(([k, f]) => <tr key={k}><th scope="row" className="bg-slate-50 p-3 text-left text-xs font-bold uppercase text-slate-500">{k}</th>{list.map((t) => <td key={t.slug} className={`p-3 align-top ${k === "Fiyat" ? "font-extrabold text-action" : "text-slate-700"}`}>{f(t)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
