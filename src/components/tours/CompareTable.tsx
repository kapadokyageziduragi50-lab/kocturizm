"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight, BedDouble, Bus, CalendarDays, Check, Clock, FileText, GitCompareArrows, MapPin, Plane, Plus, Route, Sparkles, Star, Trash2, Users, Wallet, X } from "lucide-react";
import { isDayTrip, isRental, transportLabels, type Tour } from "@/data/tours";
import { compare } from "@/lib/local-list";
import { durationLabel, formatDate, tourPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TourImage } from "@/components/shared/TourImage";
import { TourBadge, tourBadgeLabel } from "./TourBadge";

const transportIcon = { ucak: Plane, otobus: Bus, karma: Route };

type Row = { label: string; Icon: typeof Clock; cell: (t: Tour) => ReactNode };
type Section = { title: string; rows: Row[] };

/** Satır içi küçük vurgu etiketi (en uygun fiyat, en yakın tarih…). */
const Best = ({ children }: { children: ReactNode }) => (
  <span className="mt-1.5 inline-flex w-fit items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200"><Sparkles className="size-3" aria-hidden /> {children}</span>
);

const List = ({ items, ok }: { items: string[]; ok: boolean }) =>
  items.length ? (
    <ul className="space-y-1.5">
      {items.map((x) => (
        <li key={x} className="flex gap-2 leading-snug">
          {ok ? <Check className="mt-0.5 size-4 shrink-0 text-emerald-600" aria-hidden /> : <X className="mt-0.5 size-4 shrink-0 text-rose-500" aria-hidden />}
          <span>{x}</span>
        </li>
      ))}
    </ul>
  ) : <span className="text-slate-400">—</span>;

export function CompareTable({ tours }: { tours: Tour[] }) {
  const slugs = compare.useList();
  const list = slugs.map((s) => tours.find((t) => t.slug === s)).filter((t): t is Tour => !!t);

  if (list.length < 1)
    return (
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-navy/5 text-navy"><GitCompareArrows className="size-8" aria-hidden /></span>
        <h2 className="text-xl font-extrabold text-navy">Karşılaştırma listeniz boş</h2>
        <p className="mt-2 text-slate-600">Tur kartlarındaki <GitCompareArrows className="inline size-4 align-[-2px]" aria-label="karşılaştırma" /> simgesine dokunarak en fazla {compare.max} turu seçin; fiyat, süre, konaklama ve hizmetleri burada yan yana görün.</p>
        <Link href="/turlar" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white hover:bg-navy/90">Turlara Göz At <ArrowRight className="size-4" aria-hidden /></Link>
      </div>
    );

  // Vurgular yalnızca birden fazla tur varken anlamlıdır
  const multi = list.length > 1;
  const minPrice = Math.min(...list.map((t) => t.price));
  const firstDates = list.map((t) => t.departures[0]).filter(Boolean).sort();
  const soonest = firstDates[0];
  const rated = list.filter((t) => t.reviewCount > 0);
  const topRating = rated.length > 1 ? Math.max(...rated.map((t) => t.rating)) : undefined;

  const sections: Section[] = [
    {
      title: "Fiyat",
      rows: [
        { label: "Kişi başı fiyat", Icon: Wallet, cell: (t) => (
          <div className="flex flex-col">
            {t.oldPrice && <span className="text-xs text-slate-400 line-through">{tourPrice({ price: t.oldPrice })}</span>}
            <span className="text-xl font-extrabold text-action">{tourPrice(t)}</span>
            <span className="text-xs text-slate-500">{t.priceUnit ?? "kişi başı"}</span>
            {multi && t.price === minPrice && <Best>En uygun fiyat</Best>}
          </div>
        ) },
        { label: "Çocuk fiyatı", Icon: Users, cell: (t) => isRental(t) ? <span className="text-slate-400">—</span> : isDayTrip(t) ? "Yetişkinle aynı" : `Yetişkin fiyatının %${t.childPercent ?? 75}'i (${t.childAges ?? "2-12"} yaş)` },
      ],
    },
    {
      title: "Genel Bilgiler",
      rows: [
        { label: "Süre", Icon: Clock, cell: (t) => <span className="font-semibold text-navy">{durationLabel(t.nights, t.days, t.durationText)}</span> },
        { label: "Ulaşım", Icon: Bus, cell: (t) => { const I = transportIcon[t.transport]; return <span className="inline-flex items-center gap-1.5"><I className="size-4 text-slate-500" aria-hidden /> {transportLabels[t.transport]}</span>; } },
        { label: "Çıkış şehri", Icon: MapPin, cell: (t) => t.departureCity },
        { label: "En yakın tarih", Icon: CalendarDays, cell: (t) => t.departures[0] ? (
          <div className="flex flex-col">
            <span className="font-semibold text-navy">{formatDate(t.departures[0])}</span>
            {t.departures.length > 1 && <span className="text-xs text-slate-500">+{t.departures.length - 1} tarih daha</span>}
            {multi && t.departures[0] === soonest && <Best>En yakın hareket</Best>}
          </div>
        ) : <span className="text-slate-500">{isRental(t) ? "Tarihi siz belirleyin" : "Tarih için arayın"}</span> },
        { label: "Konaklama", Icon: BedDouble, cell: (t) => t.nights > 0 ? t.hotel : <span className="text-slate-500">Konaklama yok</span> },
        { label: "Grup", Icon: Users, cell: (t) => isRental(t) ? <span className="text-slate-400">—</span> : `En az ${t.minPeople} kişi` },
        { label: "Puan", Icon: Star, cell: (t) => t.reviewCount > 0 ? (
          <div className="flex flex-col">
            <span className="inline-flex items-center gap-1 font-semibold text-navy"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /> {t.rating.toFixed(1)} <span className="font-normal text-slate-500">({t.reviewCount})</span></span>
            {topRating !== undefined && t.rating === topRating && <Best>En yüksek puan</Best>}
          </div>
        ) : <span className="text-slate-500">Henüz değerlendirme yok</span> },
      ],
    },
    {
      title: "Hizmetler",
      rows: [
        { label: "Öne çıkanlar", Icon: Sparkles, cell: (t) => <List items={t.highlights.slice(0, 5)} ok /> },
        { label: "Fiyata dahil", Icon: Check, cell: (t) => <List items={t.included} ok /> },
        { label: "Fiyata dahil değil", Icon: X, cell: (t) => <List items={t.excluded} ok={false} /> },
      ],
    },
  ];
  if (list.some((t) => t.documents)) sections.push({ title: "Belgeler", rows: [{ label: "Gerekli belgeler", Icon: FileText, cell: (t) => t.documents ?? <span className="text-slate-500">Kimlik kartı yeterli</span> }] });

  const empty = compare.max - list.length;
  const cols = compare.max; // boş yuvalarla birlikte sabit sütun sayısı: tasarım hep aynı genişlikte kalır
  const colW = "w-[240px] min-w-[240px] sm:w-auto";
  const labelW = "w-28 min-w-28 sm:w-48 sm:min-w-48";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-slate-600"><span className="font-bold text-navy">{list.length}</span> / {compare.max} tur seçildi</p>
        <button type="button" onClick={() => compare.clear()} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50"><Trash2 className="size-4" aria-hidden /> Listeyi temizle</button>
      </div>

      <div className="overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-black/5">
        <table className="w-full table-fixed border-separate border-spacing-0 text-sm" style={{ minWidth: `calc(7rem + ${cols} * 240px)` }}>
          <caption className="sr-only">Seçilen turların karşılaştırması</caption>
          <thead>
            <tr>
              <th scope="col" className={cn(labelW, "sticky left-0 z-10 bg-white p-3 text-left align-bottom")}>
                <span className="hidden text-lg font-extrabold leading-tight text-navy sm:block">Turları yan yana karşılaştırın</span>
                <span className="text-xs font-semibold uppercase text-slate-500 sm:hidden">Turlar</span>
              </th>
              {list.map((t) => {
                const badge = tourBadgeLabel(t);
                return (
                  <th key={t.slug} scope="col" className={cn(colW, "p-3 text-left align-top font-normal")}>
                    <div className="flex h-full flex-col overflow-hidden rounded-2xl ring-1 ring-slate-200">
                      <div className="relative">
                        <TourImage category={t.category} label={t.destination} slug={t.slug} uploaded={t.photos} sizes="(min-width:1024px) 25vw, 240px" className="aspect-[16/10] w-full" />
                        {badge && <TourBadge label={badge} className="absolute left-2 top-2" />}
                        <button type="button" onClick={() => compare.toggle(t.slug)} aria-label={`${t.title} — karşılaştırmadan çıkar`} className="absolute right-2 top-2 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow hover:bg-white hover:text-rose-600"><X className="size-5" aria-hidden /></button>
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-3">
                        <Link href={`/turlar/${t.slug}`} className="line-clamp-2 text-base font-bold leading-snug text-navy hover:underline">{t.title}</Link>
                        <div className="mt-auto grid gap-2">
                          <Link href={isRental(t) ? `/turlar/${t.slug}` : `/rezervasyon/${t.slug}`} className="inline-flex h-11 items-center justify-center rounded-full bg-action px-4 text-sm font-bold text-white hover:bg-action-dark">{isRental(t) ? "Teklif Al" : "Rezervasyon Yap"}</Link>
                          <Link href={`/turlar/${t.slug}`} className="inline-flex h-10 items-center justify-center gap-1 rounded-full text-sm font-semibold text-navy ring-1 ring-navy/20 hover:bg-navy/5">Turu İncele <ArrowRight className="size-4" aria-hidden /></Link>
                        </div>
                      </div>
                    </div>
                  </th>
                );
              })}
              {Array.from({ length: empty }, (_, i) => (
                <td key={`bos-${i}`} className={cn(colW, "p-3 align-top")}>
                  <Link href="/turlar" className="flex h-full min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200 p-4 text-center text-slate-500 hover:border-navy/30 hover:bg-slate-50 hover:text-navy">
                    <span className="flex size-12 items-center justify-center rounded-full bg-slate-100"><Plus className="size-6" aria-hidden /></span>
                    <span className="font-semibold">Tur ekle</span>
                    <span className="text-xs">Karşılaştırmak için bir tur daha seçin</span>
                  </Link>
                </td>
              ))}
            </tr>
          </thead>
          {sections.map((s) => (
            <tbody key={s.title}>
              <tr>
                <th colSpan={cols + 1} scope="colgroup" className="bg-navy px-4 py-2.5 text-left text-xs font-bold uppercase tracking-wider text-white">
                  <span className="sticky left-4">{s.title}</span>
                </th>
              </tr>
              {s.rows.map((r, i) => (
                <tr key={r.label} className={i % 2 ? "bg-slate-50/60" : "bg-white"}>
                  <th scope="row" className={cn(labelW, "sticky left-0 z-10 border-b border-slate-100 p-3 text-left align-top text-xs font-bold text-slate-600", i % 2 ? "bg-slate-50" : "bg-white")}>
                    <span className="flex items-start gap-2"><r.Icon className="mt-px hidden size-4 shrink-0 text-navy/60 sm:block" aria-hidden /> {r.label}</span>
                  </th>
                  {list.map((t) => <td key={t.slug} className="border-b border-slate-100 p-3 align-top text-slate-700">{r.cell(t)}</td>)}
                  {Array.from({ length: empty }, (_, k) => <td key={`bos-${k}`} className="border-b border-slate-100 p-3" />)}
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="text-xs text-slate-500">Fiyatlar KDV dahildir; tarih ve kontenjan bilgisi anlıktır. Ayrıntılı program, iptal koşulları ve paket tur sözleşmesi için tur sayfasına bakın.</p>
    </div>
  );
}
