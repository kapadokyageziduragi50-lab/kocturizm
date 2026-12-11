"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { tr } from "react-day-picker/locale";
import { ArrowRight, CalendarDays, ChevronDown, Globe2, MapPin, MapPinned, Minus, Plus, Search, Users } from "lucide-react";
import { formatDate, formatDayMonthWeekday } from "@/lib/format";
import { officialHolidayDates2027, specialDays2027 } from "@/data/special-days";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

/* Acenta sitelerindeki yaygın düzen: üstte kalkış şehri sekmeleri, altta beyaz kart içinde
   çerçeveli alanlar ve sağda büyük turuncu arama düğmesi. */
const TABS = [
  { id: "nigde", param: ["sehir", "Niğde"], label: "Niğde Kalkışlı Turlar", short: "Niğde", icon: MapPinned },
  { id: "nevsehir", param: ["sehir", "Nevşehir"], label: "Nevşehir Çıkışlı Turlar", short: "Nevşehir", icon: MapPinned },
  { id: "kayseri", param: ["sehir", "Kayseri"], label: "Kayseri Çıkışlı Turlar", short: "Kayseri", icon: MapPinned },
  { id: "yurtdisi", param: ["grup", "yurtdisi"], label: "Yurt Dışı Turlar", short: "Yurt Dışı", icon: Globe2 },
] as const;
type TabId = (typeof TABS)[number]["id"];

const box = "relative flex h-16 min-w-0 items-center gap-3 rounded-2xl bg-white px-4 text-left shadow-sm ring-1 ring-black/5 transition hover:ring-navy/25 focus-within:ring-2 focus-within:ring-navy/40";
const labelCls = "block text-xs font-medium text-slate-500";
const valueCls = "block h-6 w-full truncate bg-transparent text-[15px] font-semibold leading-6 text-navy outline-none placeholder:font-normal placeholder:text-slate-400";
const toIso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fromIso = (s: string) => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const startOfToday = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
/** Hızlı seçimler: bu hafta sonu (cumartesi), gelecek hafta sonu, bir ay sonra */
function quickPicks() {
  const t = startOfToday();
  const sat = new Date(t); sat.setDate(t.getDate() + ((6 - t.getDay() + 7) % 7 || 7));
  const next = new Date(sat); next.setDate(sat.getDate() + 7);
  const month = new Date(t); month.setMonth(t.getMonth() + 1);
  return [{ label: "Bu hafta sonu", d: sat }, { label: "Gelecek hafta sonu", d: next }, { label: "1 ay sonra", d: month }];
}

/** Öneri listesi için turun özeti (kalkış şehri ve grubuna göre sekmede süzülür). */
export type SearchTour = { slug: string; title: string; destination: string; city: string; group: string };

export function SearchBar({ className, defaults, tours = [], departureDates = [] }: { className?: string; tours?: SearchTour[]; departureDates?: string[]; defaults?: { q?: string; tarih?: string; kisi?: string } }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("nigde");
  const [q, setQ] = useState(defaults?.q ?? "");
  const [date, setDate] = useState(defaults?.tarih ?? "");
  const [calOpen, setCalOpen] = useState(false);
  const [calTab, setCalTab] = useState<"takvim" | "gunler">("takvim");
  const [month, setMonth] = useState<Date | undefined>(undefined);
  const holidays = useMemo(() => officialHolidayDates2027.map(fromIso), []);
  const tourDays = useMemo(() => departureDates.map(fromIso), [departureDates]);
  const pick = (d: Date) => { setDate(toIso(d)); setCalOpen(false); };
  const [people, setPeople] = useState(Math.min(10, Math.max(1, Number(defaults?.kisi) || 2)));
  // "Nereye" öneri listesi: yalnızca seçili sekmenin (kalkış şehri / yurt dışı) turları, yazılan metne göre süzülür
  const activeTab = TABS.find((t) => t.id === tab)!;
  const [sugOpen, setSugOpen] = useState(false);
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const boxRef = useRef<HTMLLabelElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabTours = useMemo(() => {
    const [k, v] = activeTab.param;
    // Yurt dışı sekmesinde Batum/Gürcistan turları öneri listesinde gösterilmez
    const hidden = (t: SearchTour) => k === "grup" && /batum|gürcistan/i.test(`${t.title} ${t.destination}`);
    return tours.filter((t) => (k === "sehir" ? t.city === v : t.group === v) && !hidden(t)).sort((a, b) => a.title.localeCompare(b.title, "tr"));
  }, [tours, activeTab]);
  const shown = useMemo(() => {
    const n = q.trim().toLocaleLowerCase("tr");
    return n ? tabTours.filter((t) => `${t.title} ${t.destination}`.toLocaleLowerCase("tr").includes(n)) : tabTours;
  }, [tabTours, q]);
  const place = useCallback(() => {
    const r = boxRef.current?.getBoundingClientRect();
    if (!r) return;
    const width = Math.min(Math.max(r.width, 340), window.innerWidth - 24);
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
    const [k, v] = TABS.find((t) => t.id === tab)!.param;
    p.set(k, v);
    if (q.trim()) p.set("q", q.trim());
    if (date) p.set("tarih", date);
    p.set("kisi", String(people));
    router.push(`/turlar?${p.toString()}`);
  }

  return (
    <div className={cn("rounded-3xl bg-white/20 px-3 pb-3 text-left shadow-2xl ring-1 ring-white/40 backdrop-blur-2xl backdrop-saturate-150 sm:px-5 sm:pb-5", className)}>
      {/* Üstte ortalı yarı saydam mavi çentik: yanlardaki içbükey kıvrımlar kutuya yumuşakça bağlanır */}
      <div className="relative mx-auto mb-3 w-full rounded-b-3xl bg-[rgba(11,42,91,0.6)] px-1.5 py-1.5 sm:mb-4 sm:w-fit sm:rounded-b-[28px] sm:px-3 sm:py-2">
        <span aria-hidden className="absolute -left-7 top-0 hidden size-7 bg-[radial-gradient(circle_at_0_100%,transparent_27px,rgba(11,42,91,0.6)_28px)] sm:block" />
        <span aria-hidden className="absolute -right-7 top-0 hidden size-7 bg-[radial-gradient(circle_at_100%_100%,transparent_27px,rgba(11,42,91,0.6)_28px)] sm:block" />
      <div role="tablist" aria-label="Tur türü" className="grid grid-cols-4 gap-1 sm:flex sm:gap-1">
        {TABS.map((t) => {
          const on = tab === t.id;
          return (
            <button key={t.id} type="button" role="tab" aria-selected={on} onClick={() => setTab(t.id)}
              className={cn("flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-2xl px-1 text-xs font-semibold transition sm:min-h-11 sm:flex-row sm:gap-1.5 sm:rounded-full sm:px-4 sm:text-sm",
                on ? "bg-white/25 text-white shadow-md ring-1 ring-inset ring-white/50 backdrop-blur-md" : "text-white/90 hover:bg-white/10")}>
              <t.icon className="size-4" aria-hidden />
              <span className="sm:hidden">{t.short}</span><span className="hidden sm:inline">{t.label}</span>
            </button>
          );
        })}
      </div>
      </div>

      <form onSubmit={submit} aria-label="Tur arama" className={cn("grid gap-2.5",
        "md:grid-cols-[1.5fr_1fr_1fr_auto]")}>
        <label ref={boxRef} className={box}>
          <MapPin className="size-5 shrink-0 text-navy" aria-hidden />
          <span className="min-w-0 flex-1"><span className={labelCls}>Nereye gitmek istersiniz?</span>
          <input value={q} onChange={(e) => { setQ(e.target.value); if (!sugOpen) openSug(); }} onFocus={openSug} onClick={openSug}
            role="combobox" aria-expanded={sugOpen} aria-controls="nereye-listesi" aria-autocomplete="list"
            placeholder="Şehir, bölge veya tur adı" autoComplete="off" className={valueCls} /></span>
        </label>
        {sugOpen && pos && createPortal(
          <div ref={panelRef} id="nereye-listesi" role="listbox" aria-label={`${activeTab.label}`}
            style={{ position: "absolute", left: pos.left, top: pos.top, width: pos.width }}
            className="z-50 overflow-hidden rounded-2xl bg-white text-left shadow-2xl ring-1 ring-black/5">
            <p className="border-b border-slate-100 px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">{activeTab.label} <span className="font-semibold text-slate-400">({shown.length})</span></p>
            {shown.length ? (
              <ul className="max-h-80 overflow-y-auto p-1.5">
                {shown.map((t) => (
                  <li key={t.slug} role="option" aria-selected={false}>
                    <Link href={`/turlar/${t.slug}`} onClick={() => setSugOpen(false)} className="flex min-h-12 items-center gap-3 rounded-xl px-2.5 py-2 transition hover:bg-sky-50 focus-visible:bg-sky-50 focus-visible:outline-none">
                      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-sky-50 text-navy"><MapPin className="size-4" aria-hidden /></span>
                      <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-navy">{t.title}</span><span className="block truncate text-xs text-slate-500">{t.destination}</span></span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : <p className="px-4 py-6 text-center text-sm text-slate-500">Bu aramaya uygun tur bulunamadı.</p>}
            <button type="button" onClick={() => { setSugOpen(false); const p = new URLSearchParams(); p.set(activeTab.param[0], activeTab.param[1]); if (q.trim()) p.set("q", q.trim()); router.push(`/turlar?${p.toString()}`); }}
              className="flex min-h-11 w-full items-center justify-center gap-1.5 border-t border-slate-100 text-sm font-semibold text-navy hover:bg-slate-50">
              Tüm {activeTab.label.replace(" Turlar", "")} turlarını gör <ArrowRight className="size-4" aria-hidden />
            </button>
          </div>, document.body)}

                    <Popover open={calOpen} onOpenChange={(o) => { setCalOpen(o); if (o) { setCalTab("takvim"); setMonth(date ? fromIso(date) : undefined); } }}>
              <PopoverTrigger render={<button type="button" aria-label={date ? `Gidiş tarihi: ${formatDate(date)}` : "Gidiş tarihi seçin"} className={cn(box, "w-full cursor-pointer", calOpen && "ring-2 ring-navy/40")} />}>
                <CalendarDays className="size-5 shrink-0 text-navy" aria-hidden />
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
                <div className="flex flex-wrap gap-1.5">
                  {quickPicks().map((q) => (
                    <button key={q.label} type="button" onClick={() => pick(q.d)} className="min-h-9 rounded-full border border-slate-200 px-3 text-xs font-semibold text-navy transition hover:border-navy/40 hover:bg-sky-50">{q.label}</button>
                  ))}
                </div>
                <Calendar mode="single" locale={tr} weekStartsOn={1}
                  selected={date ? fromIso(date) : undefined}
                  onSelect={(d) => d && pick(d)}
                  month={month} onMonthChange={setMonth}
                  startMonth={startOfToday()}
                  disabled={{ before: startOfToday() }}
                  modifiers={{ hareket: tourDays, tatil: holidays }}
                  modifiersClassNames={{ tatil: "[&_button]:font-bold [&_button]:text-rose-600", hareket: "after:pointer-events-none after:absolute after:bottom-1 after:left-1/2 after:z-20 after:size-1.5 after:-translate-x-1/2 after:rounded-full after:bg-action" }}
                  className="p-0 [--cell-size:--spacing(10)]" />
                <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs text-slate-500">
                  <span className="flex flex-wrap gap-x-3 gap-y-1"><span className="inline-flex items-center gap-1.5"><span className="size-1.5 rounded-full bg-action" aria-hidden /> Tur hareketi</span><span className="inline-flex items-center gap-1.5"><span className="font-bold text-rose-600">12</span> Resmi tatil</span></span>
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
                              <span className={cn("mt-0.5 inline-flex w-11 shrink-0 flex-col items-center rounded-lg py-1 text-[10px] font-semibold uppercase leading-tight", d.kind === "resmi" ? "bg-orange-50 text-orange-600" : "bg-sky-50 text-navy")}>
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

            <div className={box}>
              <Users className="size-5 shrink-0 text-navy" aria-hidden />
              <span className="min-w-0 flex-1 whitespace-nowrap"><span className={labelCls}>Kişi sayısı</span>
                <span className="block text-[15px] font-semibold leading-6 text-navy" aria-live="polite">{people} Kişi</span></span>
              <span className="flex shrink-0 items-center gap-1.5">
                <button type="button" aria-label="Kişi sayısını azalt" disabled={people <= 1} onClick={() => setPeople((n) => n - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-lg border border-slate-200 text-navy hover:bg-slate-100 disabled:opacity-40 md:size-7"><Minus className="size-4" /></button>
                <button type="button" aria-label="Kişi sayısını artır" disabled={people >= 10} onClick={() => setPeople((n) => n + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-lg border border-slate-200 text-navy hover:bg-slate-100 disabled:opacity-40 md:size-7"><Plus className="size-4" /></button>
              </span>
            </div>

        <button type="submit" className={cn(actionButton, "h-16 rounded-2xl bg-gradient-to-r from-[#ff5400] to-[#ff5a00] text-base hover:brightness-110 md:px-8")}><Search className="size-5" aria-hidden /> Tur Ara</button>
      </form>
    </div>
  );
}
