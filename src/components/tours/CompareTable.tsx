"use client";

import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { ArrowRight, BedDouble, Bus, CalendarDays, Check, Clock, FileText, GitCompareArrows, MapPin, Plane, Plus, Route, Search, Sparkles, Star, Trash2, Users, Wallet, X } from "lucide-react";
import { isDayTrip, isRegularTour, isRental, transportLabels, type Tour } from "@/data/tours";
import { compare } from "@/lib/local-list";
import { durationLabel, formatDate, tourPrice } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TourImage } from "@/components/shared/TourImage";
import { TourBadge, tourBadgeLabel } from "./TourBadge";

const transportIcon = { ucak: Plane, otobus: Bus, karma: Route };

/** key: "yalnızca farkları göster" için satırın karşılaştırma değeri (tüm turlarda aynıysa satır gizlenir). */
type Row = { label: string; Icon: typeof Clock; cell: (t: Tour) => ReactNode; key: (t: Tour) => string };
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
  const [onlyDiff, setOnlyDiff] = useState(false);
  // Depoda en yeni başta tutulur; ekranda ilk seçilen solda, sonra seçilen sağında görünür
  const list = [...slugs].reverse().map((s) => tours.find((t) => t.slug === s)).filter((t): t is Tour => !!t);

  if (list.length < 1)
    return (
      <Layout tours={tours} selected={slugs}>
      <div className="mx-auto max-w-xl rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <span className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-navy/5 text-navy"><GitCompareArrows className="size-8" aria-hidden /></span>
        <h2 className="text-xl font-extrabold text-navy">Karşılaştırma listeniz boş</h2>
        <p className="mt-2 text-slate-600"><span className="hidden lg:inline">Sağdaki</span><span className="lg:hidden">Aşağıdaki</span> listeden bir tur seçin, ardından karşılaştırmak istediğiniz diğer turu ekleyin (en fazla {compare.max} tur). Fiyat, süre, konaklama ve hizmetler burada yan yana görünür.</p>
        <a href="#tur-sec" className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-navy px-6 font-bold text-white hover:bg-navy/90 lg:hidden">Tur Seç <ArrowRight className="size-4" aria-hidden /></a>
      </div>
      </Layout>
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
        { label: "Kişi başı fiyat", Icon: Wallet, key: (t) => `${t.price}|${t.priceEur ?? ""}`, cell: (t) => (
          <div className="flex flex-col">
            {t.oldPrice && <span className="text-xs text-slate-400 line-through">{tourPrice({ price: t.oldPrice })}</span>}
            <span className="text-xl font-extrabold text-action">{tourPrice(t)}</span>
            <span className="text-xs text-slate-500">{t.priceUnit ?? "kişi başı"}</span>
            {multi && t.price === minPrice && <Best>En uygun fiyat</Best>}
          </div>
        ) },
        { label: "Çocuk fiyatı", Icon: Users, key: (t) => isDayTrip(t) ? "100" : `${t.childPercent ?? 75}|${t.childAges ?? ""}`, cell: (t) => isRental(t) ? <span className="text-slate-400">—</span> : isDayTrip(t) ? "Yetişkinle aynı" : `Yetişkin fiyatının %${t.childPercent ?? 75}'i (${t.childAges ?? "2-12"} yaş)` },
      ],
    },
    {
      title: "Genel Bilgiler",
      rows: [
        { label: "Süre", Icon: Clock, key: (t) => durationLabel(t.nights, t.days, t.durationText), cell: (t) => <span className="font-semibold text-navy">{durationLabel(t.nights, t.days, t.durationText)}</span> },
        { label: "Ulaşım", Icon: Bus, key: (t) => t.transport, cell: (t) => { const I = transportIcon[t.transport]; return <span className="inline-flex items-center gap-1.5"><I className="size-4 text-slate-500" aria-hidden /> {transportLabels[t.transport]}</span>; } },
        { label: "Çıkış şehri", Icon: MapPin, key: (t) => t.departureCity, cell: (t) => t.departureCity },
        { label: "En yakın tarih", Icon: CalendarDays, key: (t) => `${t.departures[0] ?? ""}|${t.departures.length}`, cell: (t) => t.departures[0] ? (
          <div className="flex flex-col">
            <span className="font-semibold text-navy">{formatDate(t.departures[0])}</span>
            {t.departures.length > 1 && <span className="text-xs text-slate-500">+{t.departures.length - 1} tarih daha</span>}
            {multi && t.departures[0] === soonest && <Best>En yakın hareket</Best>}
          </div>
        ) : <span className="text-slate-500">{isRental(t) ? "Tarihi siz belirleyin" : "Tarih için arayın"}</span> },
        { label: "Konaklama", Icon: BedDouble, key: (t) => t.nights > 0 ? t.hotel : "", cell: (t) => t.nights > 0 ? t.hotel : <span className="text-slate-500">Konaklama yok</span> },
        { label: "Grup", Icon: Users, key: (t) => String(t.minPeople), cell: (t) => isRental(t) ? <span className="text-slate-400">—</span> : `En az ${t.minPeople} kişi` },
        { label: "Puan", Icon: Star, key: (t) => t.reviewCount > 0 ? `${t.rating}|${t.reviewCount}` : "", cell: (t) => t.reviewCount > 0 ? (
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
        { label: "Öne çıkanlar", Icon: Sparkles, key: (t) => t.highlights.slice(0, 5).join("|"), cell: (t) => <List items={t.highlights.slice(0, 5)} ok /> },
        { label: "Fiyata dahil", Icon: Check, key: (t) => t.included.join("|"), cell: (t) => <List items={t.included} ok /> },
        { label: "Fiyata dahil değil", Icon: X, key: (t) => t.excluded.join("|"), cell: (t) => <List items={t.excluded} ok={false} /> },
      ],
    },
  ];
  if (list.some((t) => t.documents)) sections.push({ title: "Belgeler", rows: [{ label: "Gerekli belgeler", Icon: FileText, key: (t) => t.documents ?? "", cell: (t) => t.documents ?? <span className="text-slate-500">Kimlik kartı yeterli</span> }] });

  const cols = list.length;
  const labelW = "w-28 min-w-28 sm:w-44 sm:min-w-44";
  // "Yalnızca farkları göster": tüm turlarda aynı olan satırlar ve boşalan bölümler gizlenir
  const visible = sections
    .map((s) => ({ ...s, rows: onlyDiff && multi ? s.rows.filter((r) => new Set(list.map(r.key)).size > 1) : s.rows }))
    .filter((s) => s.rows.length);

  return (
    <Layout tours={tours} selected={slugs}>
    <div className={cn("space-y-4", cols === 1 ? "sm:max-w-[calc(11rem+302px)]" : cols === 2 ? "sm:max-w-[calc(11rem+562px)]" : "")}>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white p-3 pl-4 shadow-sm ring-1 ring-black/5">
        <div>
          <p className="font-extrabold text-navy">{list.length} tur karşılaştırılıyor</p>
          <p className="text-xs text-slate-500">{multi ? `Farklar yeşil etiketle vurgulanır · en fazla ${compare.max} tur` : <><span className="hidden lg:inline">Sağdaki</span><span className="lg:hidden">Aşağıdaki</span> listeden karşılaştırılacak turu seçin</>}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
        {multi && (
          <label className="inline-flex h-11 cursor-pointer items-center gap-2.5 rounded-full px-3 text-sm font-semibold text-navy hover:bg-slate-50">
            <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="peer sr-only" />
            <span aria-hidden className="relative h-6 w-11 rounded-full bg-slate-300 transition peer-checked:bg-navy peer-focus-visible:ring-2 peer-focus-visible:ring-navy/40 peer-focus-visible:ring-offset-2 after:absolute after:left-0.5 after:top-0.5 after:size-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:after:translate-x-5" />
            Yalnızca farkları göster
          </label>
        )}
        <button type="button" onClick={() => compare.clear()} className="inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50"><Trash2 className="size-4" aria-hidden /> Listeyi temizle</button>
        </div>
      </div>

      {/* 1-2 turda sütunlar sayfayı doldurmaz; tablo kendi genişliğinde kalır (tek tur dev görünmesin) */}
      <div className={cn("overflow-x-auto rounded-3xl bg-white shadow-sm ring-1 ring-black/5", cols < 3 && "sm:w-fit")}>
        <table className={cn("table-fixed border-separate border-spacing-0 text-sm", cols === 1 ? "w-full sm:w-[calc(11rem+300px)]" : cols === 2 ? "w-full sm:w-[calc(11rem+560px)]" : "w-full")} style={{ minWidth: `calc(7rem + ${cols} * 240px)` }}>
          <caption className="sr-only">Seçilen turların karşılaştırması</caption>
          <colgroup><col className={labelW} />{list.map((t) => <col key={t.slug} />)}</colgroup>
          <thead>
            <tr>
              <th scope="col" className={cn(labelW, "sticky left-0 z-10 bg-white p-3 pb-4 text-left align-bottom")}>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Özellikler</span>
              </th>
              {list.map((t) => {
                const badge = tourBadgeLabel(t);
                return (
                  <th key={t.slug} scope="col" className="min-w-[240px] p-3 text-left align-top font-normal">
                    <div className="flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
                      <div className="relative">
                        <TourImage category={t.category} label={t.destination} slug={t.slug} uploaded={t.photos} sizes="(min-width:1024px) 25vw, 240px" className="aspect-[16/10] w-full" />
                        {badge && <TourBadge label={badge} className="absolute left-2 top-2" />}
                        <button type="button" onClick={() => compare.toggle(t.slug)} aria-label={`${t.title} — karşılaştırmadan çıkar`} className="absolute right-2 top-2 inline-flex size-10 items-center justify-center rounded-full bg-white/95 text-slate-700 shadow hover:bg-white hover:text-rose-600"><X className="size-5" aria-hidden /></button>
                      </div>
                      <div className="flex flex-1 flex-col gap-3 p-3">
                        <div>
                          {/* Başlık her zaman 2 satırlık yer kaplar: tüm kartlar aynı boyda kalır */}
                          <Link href={`/turlar/${t.slug}`} className="line-clamp-2 min-h-[2.75rem] text-base font-bold leading-snug text-navy hover:underline">{t.title}</Link>
                          <p className="mt-1 truncate text-xs text-slate-500">{durationLabel(t.nights, t.days, t.durationText)} · {t.departureCity} çıkışlı</p>
                        </div>
                        <div className="grid gap-2">
                          <Link href={isRental(t) ? `/turlar/${t.slug}` : `/rezervasyon/${t.slug}`} className="inline-flex h-11 items-center justify-center rounded-full bg-action px-4 text-sm font-bold text-white hover:bg-action-dark">{isRental(t) ? "Teklif Al" : "Rezervasyon Yap"}</Link>
                          <Link href={`/turlar/${t.slug}`} className="inline-flex h-10 items-center justify-center gap-1 rounded-full text-sm font-semibold text-navy ring-1 ring-navy/20 hover:bg-navy/5">Turu İncele <ArrowRight className="size-4" aria-hidden /></Link>
                        </div>
                      </div>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          {visible.map((s) => (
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
                </tr>
              ))}
            </tbody>
          ))}
        </table>
        {!visible.length && <p className="p-8 text-center text-sm text-slate-500">Seçilen turlar arasında listelenen özelliklerde fark yok.</p>}
      </div>
      <p className="text-xs text-slate-500">Fiyatlar KDV dahildir; tarih ve kontenjan bilgisi anlıktır. Ayrıntılı program, iptal koşulları ve paket tur sözleşmesi için tur sayfasına bakın.</p>
    </div>
    </Layout>
  );
}

/** Sol: karşılaştırma; sağ (mobilde altta): tur seçme listesi. */
function Layout({ tours, selected, children }: { tours: Tour[]; selected: string[]; children: ReactNode }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0">{children}</div>
      <TourPicker tours={tours} selected={selected} />
    </div>
  );
}

const norm = (x: string) => x.toLocaleLowerCase("tr-TR");

/** Karşılaştırmaya tur ekleme listesi: arama + tıklayınca ekle/çıkar. */
function TourPicker({ tours, selected }: { tours: Tour[]; selected: string[] }) {
  const [q, setQ] = useState("");
  const all = useMemo(() => tours.filter(isRegularTour), [tours]);
  const shown = useMemo(() => {
    const n = norm(q.trim());
    return n ? all.filter((t) => norm(`${t.title} ${t.destination} ${t.departureCity}`).includes(n)) : all;
  }, [all, q]);
  const full = selected.length >= compare.max;
  return (
    <aside id="tur-sec" aria-labelledby="tur-sec-baslik" className="scroll-mt-44 overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-black/5 lg:sticky lg:top-44">
      <div className="border-b border-slate-100 p-4">
        <h2 id="tur-sec-baslik" className="text-lg font-extrabold text-navy">{selected.length ? "Karşılaştırılacak turu seçin" : "Bir tur seçin"}</h2>
        <p className="mt-1 text-xs text-slate-500">{full ? `En fazla ${compare.max} tur karşılaştırılabilir; yeni tur eklemek için birini çıkarın.` : selected.length ? "Seçtiğiniz tur, önceki turla yan yana karşılaştırılır." : "İlk turu seçin, ardından ikinci turu ekleyin."}</p>
        <label htmlFor="tur-ara" className="sr-only">Tur ara</label>
        <div className="relative mt-3">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <input id="tur-ara" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tur, şehir ara…" className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-9 pr-4 text-sm outline-none focus:border-navy focus:bg-white focus:ring-2 focus:ring-navy/20" />
        </div>
      </div>
      <ul className="max-h-[70vh] divide-y lg:max-h-[calc(100vh-22rem)] divide-slate-100 overflow-y-auto">
        {shown.map((t) => {
          const on = selected.includes(t.slug);
          const disabled = !on && full;
          return (
            <li key={t.slug}>
              <button type="button" aria-pressed={on} disabled={disabled} onClick={() => compare.toggle(t.slug)}
                className={cn("flex w-full items-center gap-3 p-3 text-left transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50", on && "bg-navy/5 hover:bg-navy/10")}>
                <TourImage category={t.category} label={t.destination} slug={t.slug} uploaded={t.photos} sizes="80px" className="aspect-[4/3] w-20 shrink-0 rounded-xl" />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-bold leading-snug text-navy">{t.title}</span>
                  <span className="mt-0.5 block text-xs text-slate-500">{durationLabel(t.nights, t.days, t.durationText)} · {t.departureCity}</span>
                  <span className="mt-0.5 block text-sm font-extrabold text-action">{tourPrice(t)}</span>
                </span>
                <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-full", on ? "bg-navy text-white" : "bg-slate-100 text-navy")}>
                  {on ? <Check className="size-4" aria-hidden /> : <Plus className="size-4" aria-hidden />}
                  <span className="sr-only">{on ? "Karşılaştırmadan çıkar" : "Karşılaştırmaya ekle"}</span>
                </span>
              </button>
            </li>
          );
        })}
        {!shown.length && <li className="p-6 text-center text-sm text-slate-500">Aramanıza uygun tur bulunamadı.</li>}
      </ul>
    </aside>
  );
}
