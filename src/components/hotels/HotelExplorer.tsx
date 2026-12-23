"use client";

import Link from "next/link";
import { useState } from "react";
import { MapPin, Search, SlidersHorizontal, Star, X } from "lucide-react";
import { HotelGroups } from "@/components/hotels/HotelGroups";
import { FilterCheck, FilterSection } from "@/components/shared/FilterControls";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { Hotel } from "@/data/hotels";
import { hasAmenity, hotelAmenities, knownBoard } from "@/lib/hotel-filters";
import { cn } from "@/lib/utils";

export interface ExplorerHotel extends Hotel { region: string }
interface Props {
  hotels: ExplorerHotel[];
  title: string;
  whatsappUrl: string;
  /** Yıldıza veya bölgeye göre başlıklar; `none`: tek liste. */
  groupBy: "star" | "region" | "none";
  /** Yıldızsız tesislerin başlığı. */
  noStarLabel?: string;
  /** Bölge sayfasında bölgeler arası geçiş bağlantıları. */
  regionNav?: { href: string; label: string; current: boolean }[];
}

const norm = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
const uniq = <T,>(arr: T[]) => [...new Set(arr)];

/** Otel listesi: masaüstünde solda sabit filtre paneli, mobilde alttan açılan panel. */
export function HotelExplorer({ hotels, title, whatsappUrl, groupBy, noStarLabel = "Yıldız Sınıfı Belirtilmeyen Oteller", regionNav }: Props) {
  const [q, setQ] = useState("");
  const [stars, setStars] = useState<number[]>([]);
  const [regions, setRegions] = useState<string[]>([]);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [boards, setBoards] = useState<string[]>([]);
  const [open, setOpen] = useState(false);

  const list = hotels.filter((h) =>
    (!q || norm(`${h.name} ${h.area}`).includes(norm(q.trim()))) &&
    (!stars.length || stars.includes(h.stars ?? 0)) &&
    (!regions.length || regions.includes(h.region)) &&
    (!boards.length || boards.includes(knownBoard(h) ?? "")) &&
    amenities.every((a) => hasAmenity(h, a)));

  const starOptions = [5, 4, 3, 0].filter((s) => hotels.some((h) => (h.stars ?? 0) === s));
  const regionOptions = uniq(hotels.map((h) => h.region));
  const boardOptions = uniq(hotels.flatMap((h) => knownBoard(h) ?? []));
  const amenityOptions = hotelAmenities.map((a) => ({ ...a, n: hotels.filter((h) => hasAmenity(h, a.id)).length })).filter((a) => a.n > 0);
  const chips = [
    ...(q.trim() ? [{ label: `“${q.trim()}”`, clear: () => setQ("") }] : []),
    ...stars.map((s) => ({ label: s ? `${s} yıldız` : "Yıldızsız", clear: () => setStars((x) => toggle(x, s)) })),
    ...regions.map((r) => ({ label: r, clear: () => setRegions((x) => toggle(x, r)) })),
    ...boards.map((b) => ({ label: b, clear: () => setBoards((x) => toggle(x, b)) })),
    ...amenities.map((a) => ({ label: hotelAmenities.find((x) => x.id === a)?.label ?? a, clear: () => setAmenities((x) => toggle(x, a)) })),
  ];
  const reset = () => { setQ(""); setStars([]); setRegions([]); setBoards([]); setAmenities([]); };

  const groups = (groupBy === "star"
    ? [5, 4, 3, 0].map((s) => ({ id: s ? `yildiz-${s}` : "diger", label: s ? `${s} Yıldızlı Oteller` : noStarLabel, hotels: list.filter((h) => (h.stars ?? 0) === s) }))
    : groupBy === "region"
      ? regionOptions.map((r) => ({ id: norm(r).replace(/[^a-z0-9]+/g, "-"), label: r, hotels: list.filter((h) => h.region === r) }))
      : [{ id: "tumu", label: "Tüm Bölgelerden", hotels: list }]
  ).filter((g) => g.hotels.length > 0);

  const filters = (
    <div>
      <label className="relative mt-4 block">
        <span className="sr-only">Otel adı ara</span>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} maxLength={60} placeholder="Otel adı ara" className="h-11 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-base text-slate-800 placeholder:text-slate-500 lg:text-sm" />
      </label>
      {starOptions.length > 1 && (
        <FilterSection title="Yıldız">
          {starOptions.map((s) => (
            <FilterCheck key={s} name="yildiz" checked={stars.includes(s)} onChange={() => setStars((x) => toggle(x, s))} count={hotels.filter((h) => (h.stars ?? 0) === s).length}
              label={s ? <><span className="inline-flex gap-0.5" aria-hidden>{Array.from({ length: s }, (_, i) => <Star key={i} className="size-4 fill-amber-400 text-amber-400" />)}</span><span className="sr-only">{s} yıldızlı</span></> : "Belirtilmemiş"} />
          ))}
        </FilterSection>
      )}
      {regionNav && (
        <FilterSection title="Bölge">
          <ul className="max-h-56 overflow-y-auto lg:max-h-64">
            {regionNav.map((r) => (
              <li key={r.href}>
                <Link href={r.href} aria-current={r.current ? "page" : undefined} className={cn("flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm lg:min-h-9", r.current ? "bg-navy font-bold text-white" : "text-slate-700 hover:bg-slate-100")}>
                  <MapPin className={cn("size-4 shrink-0", !r.current && "text-sky-600")} aria-hidden /> {r.label}
                </Link>
              </li>
            ))}
          </ul>
        </FilterSection>
      )}
      {!regionNav && regionOptions.length > 1 && (
        <FilterSection title="Bölge">
          {regionOptions.map((r) => <FilterCheck key={r} name="bolge" checked={regions.includes(r)} onChange={() => setRegions((x) => toggle(x, r))} label={r} count={hotels.filter((h) => h.region === r).length} />)}
        </FilterSection>
      )}
      <FilterSection title="Olanaklar">
        {amenityOptions.map((a) => <FilterCheck key={a.id} name="olanak" checked={amenities.includes(a.id)} onChange={() => setAmenities((x) => toggle(x, a.id))} label={a.label} count={a.n} />)}
      </FilterSection>
      {boardOptions.length > 1 && (
        <FilterSection title="Konaklama Tipi">
          {boardOptions.map((b) => <FilterCheck key={b} name="konaklama" checked={boards.includes(b)} onChange={() => setBoards((x) => toggle(x, b))} label={b} count={hotels.filter((h) => knownBoard(h) === b).length} />)}
        </FilterSection>
      )}
      {chips.length > 0 && <button type="button" onClick={reset} className="mt-3 min-h-11 text-sm font-semibold text-navy underline">Filtreleri temizle</button>}
    </div>
  );

  return (
    <div className="grid gap-8 lg:grid-cols-[268px_minmax(0,1fr)]">
      <aside aria-label="Otel filtreleri" className="hidden h-fit rounded-2xl bg-white shadow-md ring-1 ring-black/5 lg:sticky lg:top-32 lg:block">
        <div className="flex items-center gap-2 rounded-t-2xl bg-navy px-5 py-3 font-bold text-white"><SlidersHorizontal className="size-5" aria-hidden /> Otelleri Filtrele</div>
        <div className="max-h-[calc(100vh-12rem)] overflow-y-auto px-5 pb-4">{filters}</div>
      </aside>
      <section aria-labelledby="oteller" className="min-w-0">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="oteller" className="text-2xl font-extrabold text-navy">{title}</h2>
          <div className="flex items-center gap-3">
            <p role="status" className="text-sm text-slate-700"><strong className="text-navy">{list.length}</strong> tesis bulundu</p>
            <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-navy lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden /> Filtrele{chips.length > 0 && <span className="rounded-full bg-navy px-2 text-xs text-white">{chips.length}</span>}
            </button>
          </div>
        </div>
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2" aria-label="Seçili filtreler">
            {chips.map((c) => <li key={c.label}><button type="button" onClick={c.clear} aria-label={`${c.label} filtresini kaldır`} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-sky-50 px-4 text-sm font-semibold text-navy ring-1 ring-sky-200 hover:bg-sky-100">{c.label} <X className="size-4" aria-hidden /></button></li>)}
          </ul>
        )}
        {list.length > 0
          ? <HotelGroups groups={groups} whatsappUrl={whatsappUrl} />
          : (
            <div className="mt-8 rounded-2xl border border-dashed p-10 text-center">
              <p className="mb-4 text-slate-600">Seçtiğiniz filtrelere uygun tesis bulunamadı.</p>
              <button type="button" onClick={reset} className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Filtreleri Temizle</button>
            </div>
          )}
      </section>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto p-5">
          <SheetTitle className="text-lg font-bold text-navy">Otelleri Filtrele</SheetTitle>
          {filters}
          <button type="button" onClick={() => setOpen(false)} className="h-12 shrink-0 rounded-xl bg-navy font-bold text-white">{list.length} Tesisi Göster</button>
        </SheetContent>
      </Sheet>
    </div>
  );
}
