"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tr } from "react-day-picker/locale";
import { ArrowRight, CalendarDays, ChevronDown, MapPin, Minus, Plus, Search, Users } from "lucide-react";
import { formatDate, formatDayMonthWeekday } from "@/lib/format";
import { officialHolidayDates2027, specialDays2027, specialOnlyDates2027 } from "@/data/special-days";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/* Tek parça premium arama çubuğu: masaüstünde yuvarlak beyaz şerit (bölmeler ince çizgiyle ayrılır, sağda turuncu "Tur Ara"),
   mobilde alt alta dizilen beyaz kart. Kalkış şehri sekmeleri kaldırıldı; öneri listesi tüm turları gösterir. */

const box = "relative flex h-[72px] min-w-0 items-center gap-3 rounded-2xl px-4 text-left transition hover:bg-slate-50 focus-within:bg-slate-50 lg:rounded-full lg:px-5";
/** Bölmeler arası ayırıcı: mobilde üst çizgi, masaüstünde dikey kısa çizgi */
const sep = "border-t border-slate-100 lg:border-t-0 lg:before:absolute lg:before:left-0 lg:before:top-1/2 lg:before:h-9 lg:before:w-px lg:before:-translate-y-1/2 lg:before:bg-slate-200";
const iconCls = "inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy";
const labelCls = "block text-[11px] font-bold uppercase tracking-wider text-slate-400";
const valueCls = "block h-6 w-full truncate bg-transparent text-base font-semibold leading-6 text-navy outline-none placeholder:font-normal placeholder:text-slate-400";
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };

/** Öneri listesi için turun özeti (kalkış şehri ve grubuna göre sekmede süzülür). */
export type SearchTour = { slug: string; title: string; destination: string; city: string; group: string };

export function SearchBar({ className, defaults, tours = [], departureDates = [] }: { className?: string; tours?: SearchTour[]; departureDates?: string[]; defaults?: { q?: string; tarih?: string; kisi?: string } }) {
  const router = useRouter();
  const [q, setQ] = useState(defaults?.q ?? "");
  const [date, setDate] = useState(defaults?.tarih ?? "");
  const [calOpen, setCalOpen] = useState(false);
  const [calTab, setCalTab] = useState<"takvim" | "gunler">("takvim");
  const [month, setMonth] = useState<Date | undefined>(undefined);
  const holidays = useMemo(() => officialHolidayDates2027.map(fromIso), []);
  const specials = useMemo(() => specialOnlyDates2027.map(fromIso), []);
  const tourDays = useMemo(() => departureDates.map(fromIso), [departureDates]);
  const pick = (d: Date) => { setDate(toIso(d)); setCalOpen(false); };
  const [people, setPeople] = useState(Math.min(10, Math.max(1, Number(defaults?.kisi) || 2)));
  // "Nereye" öneri listesi: tüm turlar, yazılan metne göre süzülür
  const [sugOpen, setSugOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const boxRef = useRef<HTMLLabelElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabTours = useMemo(() => [...tours].sort((a, b) => a.title.localeCompare(b.title, "tr")), [tours]);
  const shown = useMemo(() => {
    const n = q.trim().toLocaleLowerCase("tr");
    return n ? tabTours.filter((t) => `${t.title} ${t.destination} ${t.city}`.toLocaleLowerCase("tr").includes(n)) : tabTours;
  }, [tabTours, q]);
  const place = useCallback(() => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.min(Math.max(r.width, 380), window.innerWidth - 24);
    setPos({ left: Math.min(r.left, window.innerWidth - width - 12) + window.scrollX, top: r.bottom + window.scrollY + 8, width });
  }, []);
  const openSug = () => { place(); setSugOpen(true); };
  useEffect(() => {
    if (!sugOpen) return;
    const onDown = (e: PointerEvent) => { const t = e.target as Node; if (!boxRef.current?.contains(t) && !panelRef.current?.contains(t)) setSugOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setSugOpen(false); };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("pointerdown", onDown); window.removeEventListener("keydown", onKey); window.removeEventListener("resize", place); };
  }, [sugOpen, place]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (date) p.set("tarih", date);
    p.set("kisi", String(people));
    router.push(`/turlar?${p.toString()}`);
  }

  return (
    <div className={cn("text-left", className)}>
      {/* Yarı saydam cam çerçeve içinde beyaz arama şeridi */}
      <div className="rounded-[28px] bg-white/15 p-1.5 shadow-2xl ring-1 ring-white/30 backdrop-blur-xl lg:rounded-full lg:p-2">
      <form onSubmit={submit} aria-label="Tur arama" className="grid items-center rounded-3xl bg-white p-1.5 sm:grid-cols-2 shadow-[0_24px_60px_-20px_rgba(11,42,91,0.55)] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1.1fr)_minmax(14rem,1fr)_auto] lg:rounded-full">
        <label ref={boxRef} className={cn(box, "sm:col-span-2 lg:col-span-1")}>
          <span className={iconCls}><MapPin className="size-5" aria-hidden /></span>
          <span className="min-w-0 flex-1"><span className={labelCls}>Nereye gitmek istersiniz?</span>
          <input value={q} onChange={(e) => { setQ(e.target.value); if (!sugOpen) openSug(); }} onFocus={openSug} onClick={openSug}
            role="combobox" aria-expanded={sugOpen} aria-controls="nereye-listesi" aria-autocomplete="list"
            placeholder="Şehir, bölge veya tur adı" autoComplete="off" className={valueCls} /></span>
        </label>
        {sugOpen && pos && createPortal(
          <div ref={panelRef} id="nereye-listesi" role="listbox" aria-label="Turlar"
            style={{ position: "absolute", left: pos.left, top: pos.top, width: pos.width }}
            className="z-50 overflow-hidden rounded-2xl bg-white text-left shadow-2xl ring-1 ring-black/5">
            <p className="border-b border-slate-100 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">Turlar <span className="font-semibold text-slate-400">({shown.length})</span></p>
            {shown.length ? (
              <ul className="max-h-80 overflow-y-auto p-1.5">
                {shown.map((t) => (
                  <li key={t.slug} role="option" aria-selected={false}>
                    <Link href={`/turlar/${t.slug}`} onClick={() => setSugOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-navy"><MapPin className="size-4" aria-hidden /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-action">{t.title}</span><span className="block truncate text-xs text-slate-500">{t.destination}{t.city ? ` · ${t.city} çıkışlı` : ""}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-6 text-center text-sm text-slate-500">Bu aramaya uygun tur bulunamadı.</p>}
            <button type="button" onClick={() => { setSugOpen(false); const p = new URLSearchParams(); if (q.trim()) p.set("q", q.trim()); router.push(`/turlar?${p.toString()}`); }}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 border-t border-slate-100 text-sm font-semibold text-navy hover:bg-slate-50">
              Tüm turları gör <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>, document.body)}

                    <Popover open={calOpen} onOpenChange={(o) => { setCalOpen(o); if (o) { setCalTab("takvim"); setMonth(date ? fromIso(date) : undefined); } }}>
              <PopoverTrigger render={<button type="button" aria-label={date ? `Gidiş tarihi: ${formatDate(date)}` : "Gidiş tarihi seçin"} className={cn(box, sep, "w-full cursor-pointer", calOpen && "bg-slate-50")} />}>
                <span className={iconCls}><CalendarDays className="size-5" aria-hidden /></span>
                <span className="min-w-0 flex-1"><span className={labelCls}>Gidiş tarihi</span>
                  <span className={cn(valueCls, !date && "font-normal text-slate-400")}>{date ? formatDate(date) : "Tarih seçin"}</span>
                </span>
                <ChevronDown className={cn("size-4 shrink-0 text-slate-400 transition", calOpen && "rotate-180")} aria-hidden />
              </PopoverTrigger>
              <PopoverContent align="start" sideOffset={8} className="w-auto max-w-[calc(100vw-1.5rem)] gap-3 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-black/5">
                <div role="tablist" aria-label="Tarih seçimi" className="grid grid-cols-2 gap-1 rounded-full bg-slate-100 p-1">
                  {([["takvim", "Takvim"], ["gunler", "Resmi ve Özel Günler"]] as const).map(([id, label]) => (
                    <button key={id} type="button" role="tab" aria-selected={calTab === id} onClick={() => setCalTab(id)}
                      className={cn("min-h-9 rounded-full px-3 text-xs font-semibold transition", calTab === id ? "bg-white text-navy shadow-sm" : "text-slate-500 hover:text-navy")}>{id === "gunler" ? <><span className="sm:hidden">Özel Günler</span><span className="hidden sm:inline">{label}</span></> : label}</button>
                  ))}
                </div>
                {calTab === "takvim" ? (<>
                <Calendar mode="single" locale={tr} weekStartsOn={1}
                  selected={date ? fromIso(date) : undefined}
                  onSelect={(d) => d && pick(d)}
                  month={month} onMonthChange={setMonth}
                  startMonth={startOfToday()}
                  disabled={{ before: startOfToday() }}
                  modifiers={{ hareket: tourDays, ozel: specials, tatil: holidays }}
                  modifiersClassNames={{ ozel: "[&_button]:bg-violet-50 [&_button]:font-bold [&_button]:text-violet-700", tatil: "[&_button]:bg-violet-50 [&_button]:font-bold [&_button]:text-violet-700", hareket: "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:z-20 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-action" }}
                  className="p-0 [--cell-size:--spacing(10)]" />
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="flex flex-wrap gap-x-3 gap-y-1"><span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-action" aria-hidden /> Tur hareketi</span><span className="inline-flex items-center gap-1.5"><span className="rounded bg-violet-50 px-1 font-bold text-violet-700">12</span> Resmi ve özel günler</span></span>
                  {date && <button type="button" onClick={() => { setDate(""); setCalOpen(false); }} className="min-h-9 rounded-full px-3 font-semibold text-navy hover:bg-slate-100">Tarihi temizle</button>}
                </div>
                </>) : (
                  <div className="w-[min(320px,calc(100vw-3.5rem))]">
                    <p className="mb-2 text-xs text-slate-500">2027 yılı resmi tatilleri ve özel günler. Bir güne dokunarak o tarihi seçebilirsiniz.</p>
                    <ul className="max-h-80 space-y-1 overflow-y-auto pr-1">
                      {specialDays2027.map((d) => {
                        const past = fromIso(d.date) < startOfToday();
                        return (
                          <li key={d.date + d.name}>
                            <button type="button" disabled={past} onClick={() => { pick(fromIso(d.date)); }}
                              className="flex w-full items-start gap-3 rounded-xl px-2 py-2 text-left transition hover:bg-sky-50 disabled:opacity-50">
                              <span className={cn("mt-0.5 inline-flex w-11 shrink-0 flex-col items-center rounded-lg py-1 text-[10px] font-semibold uppercase leading-tight", "bg-violet-50 text-violet-700")}>
                                <span className="text-base leading-none">{Number(d.date.slice(8))}</span>{formatDayMonthWeekday(d.date).split(" ")[1].slice(0, 3)}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-semibold text-navy">{d.name}</span>
                                <span className="block text-xs text-slate-500">
                                  {formatDayMonthWeekday(d.date)}{d.days ? ` · ${d.days} gün` : ""}{d.half ? " · yarım gün" : ""} · {d.kind === "resmi" ? "Resmi tatil" : "Özel gün"}
                                </span>
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                    <p className="mt-2 border-t border-slate-100 pt-2 text-[11px] text-slate-400">Dini bayram tarihleri Diyanet takvimine göredir.</p>
                  </div>
                )}
              </PopoverContent>
            </Popover>

            <div className={cn(box, sep)}>
              <span className={iconCls}><Users className="size-5" aria-hidden /></span>
              <span className="min-w-0 flex-1 whitespace-nowrap"><span className={labelCls}>Kişi sayısı</span>
                <span className="block text-[15px] font-semibold leading-6 text-navy" aria-live="polite">{people} Kişi</span></span>
              <span className="flex shrink-0 items-center gap-1.5">
                <button type="button" aria-label="Kişi sayısını azalt" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full border border-slate-200 text-navy transition hover:border-navy/30 hover:bg-white disabled:opacity-40 lg:size-8"><Minus className="size-4" /></button>
                <button type="button" aria-label="Kişi sayısını artır" disabled={people >= 10} onClick={() => setPeople((n) => n + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full border border-slate-200 text-navy transition hover:border-navy/30 hover:bg-white disabled:opacity-40 lg:size-8"><Plus className="size-4" /></button>
              </span>
            </div>

        <button type="submit" className="mt-1.5 inline-flex sm:col-span-2 lg:col-span-1 h-14 items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-action to-action-dark px-8 text-base font-bold text-white shadow-lg shadow-action/30 transition hover:brightness-110 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-action/30 lg:mt-0 lg:h-[60px] lg:rounded-full lg:px-9"><Search className="size-5" aria-hidden /> Tur Ara</button>
      </form>
      </div>
    </div>
  );
}
