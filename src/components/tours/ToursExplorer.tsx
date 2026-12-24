"use client";

import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { useEffect, useMemo, useState } from "react";
import { Bus, CalendarDays, ChevronDown, ChevronLeft, ChevronRight, Clock, Globe2, LayoutGrid, List, MapPin, Plane, RotateCcw, Route, SlidersHorizontal, Wallet, type LucideIcon } from "lucide-react";
import { getGroupOfCategory, isRegularTour, groups, transportLabels, type GroupId, type Tour, type Transport } from "@/data/tours";
import { continentOf, geoRegionOf } from "@/lib/geo";
import { hasPrice } from "@/lib/format";
import { TourCard } from "./TourCard";
import { CompactTourCard } from "./CompactTourCard";
import { TourRowCard } from "./TourRowCard";
import { DualRange } from "./DualRange";
import { FilterCheck, FilterSection } from "@/components/shared/FilterControls";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

interface Initial { grup?: string; ulke?: string; bolge?: string; q?: string; tarih?: string; kategori?: string; ay?: string; kisi?: string; sehir?: string; sure?: string; ulasim?: string; fiyat?: string; fmin?: string; sirala?: string }
type Sort = "onerilen" | "fiyat-artan" | "fiyat-azalan" | "puan";
type Duration = "gunubirlik" | "kisa" | "orta" | "uzun";
interface Dur { id: Duration; label: string; test: (t: Tour) => boolean }

const PAGE = 8;
const durationsDomestic: Dur[] = [
  { id: "gunubirlik", label: "Günübirlik", test: (t) => t.nights === 0 },
  { id: "kisa", label: "2 - 3 Gün", test: (t) => t.nights > 0 && t.days <= 3 },
  { id: "orta", label: "4 - 5 Gün", test: (t) => t.days >= 4 && t.days <= 5 },
  { id: "uzun", label: "6 Gün ve Üzeri", test: (t) => t.days >= 6 },
];
const durationsForeign: Dur[] = [
  { id: "kisa", label: "3 - 5 Gün", test: (t) => t.days <= 5 },
  { id: "orta", label: "6 - 8 Gün", test: (t) => t.days >= 6 && t.days <= 8 },
  { id: "uzun", label: "9 Gün ve Üzeri", test: (t) => t.days >= 9 },
];
const sorts: [Sort, string][] = [["onerilen", "Önerilen"], ["fiyat-artan", "Fiyat: Artan"], ["fiyat-azalan", "Fiyat: Azalan"], ["puan", "Puana göre"]];
const transportIcons: Record<Transport, { Icon: LucideIcon; label: string }> = { ucak: { Icon: Plane, label: "Uçak" }, otobus: { Icon: Bus, label: "Otobüs" }, karma: { Icon: Route, label: "Karma" } };
const norm = (s: string) => s.toLocaleLowerCase("tr").replace(/ı/g, "i").normalize("NFD").replace(/[̀-ͯ]/g, "");
const monthLabel = (m: string) => new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric" }).format(new Date(`${m}-01`));
const toggle = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);
const countryOf = (t: Tour) => t.country || t.region;
const csv = (v?: string) => (v ? v.split(",").slice(0, 12) : []);

/** "Çıkış şehri" filtresinde yalnızca acentenin hizmet verdiği çıkış şehirleri listelenir. */
const EXIT_CITIES = ["Niğde", "Nevşehir", "Kayseri"];

export function ToursExplorer({ tours, initial, eurRate, heading, headingIcon, whatsappUrl }: { tours: Tour[]; initial: Initial; eurRate?: number; heading?: string; headingIcon?: React.ReactNode; whatsappUrl: string }) {
  const foreign = initial.grup === "yurtdisi";
  const durations = foreign ? durationsForeign : durationsDomestic;
  const MAX_PRICE = foreign ? 150000 : 20000;
  const STEP = foreign ? 1000 : 500;
  const money = (v: number) => (foreign && eurRate ? `€${new Intl.NumberFormat("tr-TR").format(Math.round(v / eurRate))}` : `₺${new Intl.NumberFormat("tr-TR").format(v)}`);
  const cities = EXIT_CITIES;
  const [group] = useState<GroupId | "">(groups.some((g) => g.id === initial.grup) ? (initial.grup as GroupId) : "");
  const [regions, setRegions] = useState<string[]>(csv(initial.bolge));
  const [countries, setCountries] = useState<string[]>(csv(initial.ulke));
  const [q, setQ] = useState((initial.q ?? "").slice(0, 60));
  const [tarih, setTarih] = useState(/^\d{4}-\d{2}-\d{2}$/.test(initial.tarih ?? "") ? initial.tarih! : "");
  const [transports, setTransports] = useState<Transport[]>(csv(initial.ulasim).filter((t): t is Transport => t in transportLabels));
  const [month, setMonth] = useState(/^\d{4}-\d{2}$/.test(initial.ay ?? "") ? initial.ay! : "");
  const [lo, setLo] = useState(Math.max(0, Math.min(MAX_PRICE - STEP, Number(initial.fmin) || 0)));
  const [hi, setHi] = useState(Math.min(MAX_PRICE, Math.max(STEP, Number(initial.fiyat) || MAX_PRICE)));
  const [city, setCity] = useState(cities.includes(initial.sehir ?? "") ? initial.sehir! : "");
  const [durs, setDurs] = useState<Duration[]>(csv(initial.sure).filter((d): d is Duration => durations.some((x) => x.id === d)));
  const [sort, setSort] = useState<Sort>(sorts.some(([s]) => s === initial.sirala) ? (initial.sirala as Sort) : "onerilen");
  const [view, setView] = useState<"grid" | "list">(initial.grup === "yurtici" ? "list" : "grid");
  const [allCountries, setAllCountries] = useState(false);
  const [open, setOpen] = useState(false);
  const people = Number(initial.kisi) || 0;
  const sig = JSON.stringify([regions, countries, q, tarih, transports, month, lo, hi, city, durs, sort]);
  const [pg, setPg] = useState({ sig: "", n: 1 });
  const setPage = (n: number) => setPg({ sig, n });

  // Üst arama kutusundan gelindiyse sonuçlar ekranda görünsün
  useEffect(() => {
    if (initial.q || initial.tarih) document.getElementById("sonuclar")?.scrollIntoView();
  }, [initial.q, initial.tarih]);

  // Filtreleri URL'ye yaz (paylaşılabilir bağlantı)
  useEffect(() => {
    const p = new URLSearchParams();
    if (group) p.set("grup", group);
    if (q) p.set("q", q);
    if (tarih) p.set("tarih", tarih);
    if (regions.length) p.set("bolge", regions.join(","));
    if (countries.length) p.set("ulke", countries.join(","));
    if (month) p.set("ay", month);
    if (people) p.set("kisi", String(people));
    if (city) p.set("sehir", city);
    if (durs.length) p.set("sure", durs.join(","));
    if (transports.length) p.set("ulasim", transports.join(","));
    if (lo > 0) p.set("fmin", String(lo));
    if (hi < MAX_PRICE) p.set("fiyat", String(hi));
    if (sort !== "onerilen") p.set("sirala", sort);
    const qs = p.toString();
    window.history.replaceState(null, "", (qs ? `?${qs}` : window.location.pathname) + window.location.hash);
  }, [group, regions, countries, q, tarih, month, people, city, durs, transports, lo, hi, sort, MAX_PRICE]);

  const regionOf = (t: Tour) => (foreign ? continentOf(countryOf(t)) : geoRegionOf(t));
  const inGroup = useMemo(() => tours.filter((t) => { const cats = [t.category, ...(t.extraCategories ?? [])]; return (group ? true : isRegularTour(t)) && (!group || cats.some((c) => getGroupOfCategory(c) === group)) && (!initial.kategori || cats.some((c) => initial.kategori!.split(",").includes(c))); }), [tours, group, initial.kategori]);
  const list = useMemo(() => {
    const r = inGroup.filter((t) =>
      (!q || norm([t.title, t.destination, t.region, t.departureCity, t.summary, ...t.highlights, ...t.itinerary.map((d) => `${d.title} ${d.description}`)].join(" ")).includes(norm(q))) &&
      (!tarih || t.departures.some((x) => x >= tarih)) &&
      (!regions.length || regions.includes(foreign ? continentOf(countryOf(t)) : geoRegionOf(t))) && (!countries.length || countries.includes(countryOf(t))) &&
      (!transports.length || transports.includes(t.transport)) &&
      (!month || t.departures.some((x) => x.startsWith(month))) &&
      (!city || t.departureCity === city) && (!t.cityOnly || city === t.departureCity) && (!durs.length || durs.some((d) => durations.find((x) => x.id === d)?.test(t))) &&
      (t.price >= lo || (!hasPrice(t) && lo === 0)) && (hi >= MAX_PRICE || t.price <= hi) && (!people || t.maxPeople >= people));
    const s = [...r];
    if (sort === "fiyat-artan") s.sort((a, b) => (a.price || Infinity) - (b.price || Infinity) || 0);
    if (sort === "fiyat-azalan") s.sort((a, b) => b.price - a.price);
    if (sort === "puan") s.sort((a, b) => b.rating - a.rating);
    return s;
  }, [inGroup, durations, foreign, regions, countries, q, tarih, transports, month, lo, hi, MAX_PRICE, city, durs, sort, people]);

  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const cur = Math.min(pg.sig === sig ? pg.n : 1, pages);
  const popularSlug = useMemo(() => [...tours].sort((a, b) => b.reviewCount - a.reviewCount)[0]?.slug, [tours]);

  const chips: { label: string; clear: () => void }[] = [
    ...(q ? [{ label: `“${q}”`, clear: () => setQ("") }] : []),
    ...(tarih ? [{ label: `${monthLabel(tarih.slice(0, 7))} ve sonrası`, clear: () => setTarih("") }] : []),
    ...regions.map((c) => ({ label: c, clear: () => setRegions((x) => x.filter((y) => y !== c)) })),
    ...countries.map((c) => ({ label: c, clear: () => setCountries((x) => x.filter((y) => y !== c)) })),
    ...transports.map((t) => ({ label: transportLabels[t], clear: () => setTransports((x) => x.filter((y) => y !== t)) })),
    ...durs.map((d) => ({ label: durations.find((x) => x.id === d)?.label ?? d, clear: () => setDurs((x) => x.filter((y) => y !== d)) })),
    ...(month ? [{ label: monthLabel(month), clear: () => setMonth("") }] : []),
    ...(city ? [{ label: `${city} çıkışlı`, clear: () => setCity("") }] : []),
    ...(lo > 0 || hi < MAX_PRICE ? [{ label: `${money(lo)} - ${money(hi)}${hi >= MAX_PRICE ? "+" : ""}`, clear: () => { setLo(0); setHi(MAX_PRICE); } }] : []),
  ];
  const reset = () => { setRegions([]); setCountries([]); setQ(""); setTarih(""); setTransports([]); setMonth(""); setLo(0); setHi(MAX_PRICE); setCity(""); setDurs([]); setPage(1); };

  const regionList = [...new Set(inGroup.map(regionOf))].sort((a, b) => a.localeCompare(b, "tr"));
  const nOf = (c: string) => inGroup.filter((t) => countryOf(t) === c).length;
  const countryList = [...new Set(inGroup.map(countryOf))].sort((a, b) => nOf(b) - nOf(a) || a.localeCompare(b, "tr"));
  const shownCountries = allCountries ? countryList : countryList.slice(0, 5);

  const filters = (
    <div className="space-y-3">
      <FilterSection icon={MapPin} title={foreign ? "Kıta / Bölge" : "Bölge"}>
        {regionList.map((r) => <FilterCheck pill key={r} name="bolge" checked={regions.includes(r)} onChange={() => setRegions((x) => toggle(x, r))} label={r} count={inGroup.filter((t) => regionOf(t) === r).length} />)}
      </FilterSection>
      {foreign && (
        <FilterSection icon={Globe2} title="Ülke">
          {shownCountries.map((c) => <FilterCheck pill key={c} name="ulke" checked={countries.includes(c)} onChange={() => setCountries((x) => toggle(x, c))} label={c} count={inGroup.filter((t) => countryOf(t) === c).length} />)}
          {countryList.length > 5 && <button type="button" onClick={() => setAllCountries((v) => !v)} className="flex min-h-9 items-center gap-1 text-sm font-semibold text-navy">{allCountries ? "Daha Az Göster" : "Tümünü Göster"} <ChevronDown className={cn("size-4", allCountries && "rotate-180")} aria-hidden /></button>}
        </FilterSection>
      )}
      <FilterSection icon={Clock} title="Süre">
        {durations.map((d) => <FilterCheck pill key={d.id} name="sure" checked={durs.includes(d.id)} onChange={() => setDurs((x) => toggle(x, d.id))} label={d.label} count={inGroup.filter((t) => d.test(t)).length} />)}
      </FilterSection>
      {!foreign && (
        <FilterSection icon={Bus} title="Ulaşım">
          {(Object.keys(transportLabels) as Transport[]).map((t) => { const { Icon, label } = transportIcons[t]; return <FilterCheck pill key={t} name="ulasim" checked={transports.includes(t)} onChange={() => setTransports((x) => toggle(x, t))} label={<><Icon className="size-4 text-navy" aria-hidden />{label}</>} count={inGroup.filter((x) => x.transport === t).length} />; })}
        </FilterSection>
      )}
      <FilterSection icon={Wallet} title="Fiyat Aralığı">
        <DualRange min={0} max={MAX_PRICE} step={STEP} low={lo} high={hi} onChange={(a, b) => { setLo(a); setHi(b); }} labelLow="En düşük fiyat" labelHigh="En yüksek fiyat" />
        <div className="flex justify-between gap-2 text-xs font-extrabold text-navy"><span className="rounded-lg bg-slate-100 px-2.5 py-1.5">{money(lo)}</span><span className="rounded-lg bg-slate-100 px-2.5 py-1.5">{money(hi)}{hi >= MAX_PRICE ? "+" : ""}</span></div>
      </FilterSection>
      <FilterSection icon={CalendarDays} title="Çıkış ve Tarih">
        <label htmlFor="sehir" className="block pt-1 text-xs font-bold text-slate-500">Çıkış şehri</label>
        <select id="sehir" value={city} onChange={(e) => setCity(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-navy">
          <option value="">Tüm şehirler</option>{cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <label htmlFor="ay" className="block pt-2 text-xs font-bold text-slate-500">Hareket ayı</label>
        <input id="ay" type="month" value={month} min={new Date().toISOString().slice(0, 7)} onChange={(e) => setMonth(e.target.value)} className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-medium text-navy" />
      </FilterSection>
      {chips.length > 0 && <button type="button" onClick={reset} className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-navy/15 bg-white text-sm font-bold text-navy hover:bg-navy/5"><RotateCcw className="size-4" aria-hidden />Filtreleri temizle</button>}
    </div>
  );
  const header = (
    <div className="relative overflow-hidden rounded-t-3xl bg-gradient-to-br from-orange-400 via-action to-action-dark px-4 py-4 text-white">
      <div aria-hidden className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full border border-white/10" />
      <div aria-hidden className="pointer-events-none absolute -right-2 -top-4 size-16 rounded-full bg-white/10" />
      <div className="relative flex items-center gap-3">
        <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/25"><SlidersHorizontal className="size-5" aria-hidden /></span>
        <span><span className="block text-base font-extrabold leading-tight">Turları Filtrele</span><span className="block text-xs text-white/90">{list.length} tur bulundu</span></span>
      </div>
      <span aria-hidden className="mt-3 block h-1 w-12 rounded-full bg-white/80" />
    </div>
  );
  const start = Math.max(1, Math.min(cur - 2, pages - 4));
  const nums = Array.from({ length: Math.min(5, pages) }, (_, i) => start + i);

  return (
    <div className="grid gap-8 lg:grid-cols-[268px_1fr]">
      <aside className="hidden h-fit rounded-3xl bg-slate-50 shadow-md ring-1 ring-black/5 lg:sticky lg:top-32 lg:block">{header}<div className="p-3">{filters}</div></aside>
      <div>
        <div className={cn("mb-4 flex flex-wrap items-center justify-between gap-3", heading && "rounded-2xl bg-white p-2 pl-3 shadow-sm ring-1 ring-black/5")}>
          {heading ? <h2 className="flex items-center gap-3 text-xl font-extrabold text-navy"><span className="inline-flex size-10 items-center justify-center rounded-full bg-sky-50">{headingIcon}</span>{heading}</h2> : <span />}
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-sm text-slate-700" role="status">Toplam <strong className="text-navy">{list.length}</strong> tur bulundu{people ? ` · ${people} kişi için` : ""}</p>
            <button type="button" onClick={() => setOpen(true)} className="inline-flex h-11 items-center gap-2 rounded-lg border bg-white px-4 text-sm font-semibold text-navy lg:hidden">
              <SlidersHorizontal className="size-4" aria-hidden /> Filtrele{chips.length > 0 && <span className="rounded-full bg-action px-2 text-xs text-white">{chips.length}</span>}
            </button>
            <label className="sr-only" htmlFor="sirala">Sırala</label>
            <select id="sirala" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-11 rounded-xl border bg-white px-3 text-sm font-medium text-navy shadow-sm">
              {sorts.map(([s, l]) => <option key={s} value={s}>Sıralama: {l}</option>)}
            </select>
            <div className="hidden gap-2 sm:flex" role="group" aria-label="Görünüm">
              {(["grid", "list"] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} aria-label={v === "grid" ? "Izgara görünümü" : "Liste görünümü"} onClick={() => setView(v)} className={cn("inline-flex size-11 items-center justify-center rounded-xl shadow-sm", view === v ? "bg-navy text-white" : "bg-white text-slate-600 ring-1 ring-black/10")}>
                  {v === "grid" ? <LayoutGrid className="size-5" /> : <List className="size-5" />}
                </button>
              ))}
            </div>
          </div>
        </div>
        {list.length ? (
          <>
            <div className={cn("grid gap-5", view === "grid" ? "sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : "sm:grid-cols-1")}>
              {list.slice((cur - 1) * PAGE, cur * PAGE).map((t) => view === "grid" ? <CompactTourCard key={t.slug} tour={t} popular={t.slug === popularSlug && !t.badge} compare eurRate={foreign ? eurRate : undefined} /> : (group === "yurtici" ? <TourRowCard key={t.slug} tour={t} popular={t.slug === popularSlug && !t.badge} compare /> : <TourCard key={t.slug} tour={t} layout="list" />))}
            </div>
            {pages > 1 && (
              <nav aria-label="Sayfalar" className="mt-8 flex flex-wrap items-center justify-center gap-2">
                <button type="button" aria-label="Önceki sayfa" disabled={cur === 1} onClick={() => setPage(cur - 1)} className="inline-flex size-11 items-center justify-center rounded-xl bg-white text-navy shadow-sm ring-1 ring-black/10 disabled:opacity-40"><ChevronLeft className="size-5" /></button>
                {nums.map((n) => <button key={n} type="button" aria-current={n === cur ? "page" : undefined} aria-label={`Sayfa ${n}`} onClick={() => setPage(n)} className={cn("inline-flex size-11 items-center justify-center rounded-xl font-bold shadow-sm", n === cur ? "bg-action text-white" : "bg-white text-navy ring-1 ring-black/10")}>{n}</button>)}
                {nums[nums.length - 1] < pages && <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white font-bold text-navy shadow-sm ring-1 ring-black/10" aria-hidden>…</span>}
                <button type="button" disabled={cur === pages} onClick={() => setPage(cur + 1)} className="inline-flex h-11 items-center gap-1 rounded-xl bg-white px-4 font-bold text-navy shadow-sm ring-1 ring-black/10 disabled:opacity-40">Sonraki <ChevronRight className="size-4" aria-hidden /></button>
              </nav>
            )}
          </>
        ) : (
          <div className="rounded-2xl border border-dashed p-10 text-center">
            <p className="mb-4 text-slate-600">{city && !tours.some((t) => t.departureCity === city) ? `Şu anda ${city} çıkışlı planlanmış tur bulunmuyor. Size özel program için bize yazabilir veya diğer çıkış şehirlerindeki turlara bakabilirsiniz.` : "Kriterlere uygun tur bulunamadı."}</p>
            <button type="button" onClick={reset} className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Filtreleri Temizle</button>
          </div>
        )}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl bg-sky-50 p-6 sm:flex-row sm:items-center">
          <div><p className="font-bold text-navy">Aradığınız turu bulamadınız mı?</p><p className="text-sm text-slate-600">Size özel program ve fiyat için temsilcimize yazın.</p></div>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"><WhatsAppIcon className="size-4" variant="mono" /> WhatsApp ile Yazın</a>
        </div>
      </div>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="bottom" className="max-h-[85vh] overflow-y-auto p-5">
          <SheetTitle className="text-lg font-bold text-navy">Filtreler</SheetTitle>
          {filters}
          <button type="button" onClick={() => setOpen(false)} className="h-12 rounded-xl bg-navy font-bold text-white">{list.length} Turu Göster</button>
        </SheetContent>
      </Sheet>
    </div>
  );
}
