"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Minus, Plus, ShoppingCart } from "lucide-react";
import { addToCart } from "@/lib/cart";
import { categories, hotelPrice, type Tour } from "@/data/tours";
import { HotelPicker } from "@/components/tours/HotelPicker";
import { formatDeparture, formatPrice, tourPrice } from "@/lib/format";
import { FacebookIcon, InstagramIcon } from "@/components/shared/SocialIcons";
import { GoogleRating } from "@/components/shared/GoogleRating";
import { DEFAULT_CHILD_PERCENT } from "@/lib/pricing";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

const input = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium outline-none focus:border-action focus:ring-4 focus:ring-action/15";
const social = "group flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50 text-sm font-bold text-navy shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md focus-visible:ring-2 focus-visible:ring-navy";

/** Tur sayfasındaki kısa rezervasyon kutusu: tarih ve kişi seçilir, tam form /rezervasyon/[slug] sayfasındadır. */
export function BookingPanel({ tour, seats, anchorId = "rezervasyon", instagram = "", facebook = "" }: { tour: Tour; seats: Record<string, number>; anchorId?: string; instagram?: string; facebook?: string }) {
  const firstOpen = tour.departures.find((d) => (seats[d] ?? 0) > 0) ?? tour.departures[0];
  const [date, setDate] = useState(firstOpen);
  const [wanted, setWanted] = useState(2);
  const [wantedKids, setWantedKids] = useState(0);
  const [added, setAdded] = useState(false);
  const [hotel, setHotel] = useState<number | null>(null);
  const [tries, setTries] = useState(0);
  const hotels = tour.hotelOptions ?? [];
  const left = seats[date] ?? 0;
  const max = Math.min(10, left);
  const people = Math.max(1, Math.min(wanted, max || 1)); // yetişkin
  const kids = Math.max(0, Math.min(wantedKids, max - people));
  const childRate = (tour.childPercent ?? DEFAULT_CHILD_PERCENT) / 100;
  const single = people + kids === 1;
  const unit = hotelPrice(tour, hotels.length ? hotel : null, single);
  const domestic = categories.find((c) => c.id === tour.category)?.group === "yurtici";
  const needHotel = hotels.length > 0 && hotel === null;
  const askHotel = () => setTries((n) => n + 1);

  useEffect(() => {
    const h = (e: Event) => setDate((e as CustomEvent<string>).detail);
    window.addEventListener("tour-date", h);
    return () => window.removeEventListener("tour-date", h);
  }, []);

  return (
    <div id={anchorId} className="space-y-4 rounded-2xl border bg-white p-5 shadow-lg">
      <div>
        {tour.oldPrice && <p className="text-sm text-slate-400 line-through">{formatPrice(tour.oldPrice)}</p>}
        <p className="text-3xl font-extrabold text-action">{hotels.length > 0 && <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">başlayan fiyatlarla</span>}{tourPrice(tour)} <span className="text-sm font-medium text-slate-500">/ {tour.priceUnit ?? "kişi başı"}</span></p>
      </div>
      {tour.extraInfo?.priceBox && (
        <div className="rounded-xl border-2 border-action/40 bg-action/10 p-3">
          <p className="text-xs font-extrabold uppercase tracking-wide text-action-dark">{tour.extraInfo.title}</p>
          <ul className="mt-1.5 list-disc space-y-0.5 pl-4 text-xs font-medium text-slate-800">{tour.extraInfo.items.map((x) => <li key={x}>{x}</li>)}</ul>
          {tour.extraInfo.note && <p className="mt-2 text-sm font-extrabold text-action-dark">{tour.extraInfo.note}</p>}
        </div>
      )}
      <div>
        <label htmlFor={`${anchorId}-tarih`} className="mb-1 block text-xs font-bold uppercase text-slate-500">Hareket tarihi</label>
        <select id={`${anchorId}-tarih`} value={date} onChange={(e) => setDate(e.target.value)} className={input}>
          {tour.departures.map((d) => <option key={d} value={d} disabled={(seats[d] ?? 0) === 0}>{formatDeparture(d, tour)}{tour.departureLabel ? ` (${tour.departureLabel})` : ""}{(seats[d] ?? 0) === 0 ? " (dolu)" : ""}</option>)}
        </select>
        {left === 0 ? <p className="mt-1 text-xs font-semibold text-slate-600">Bu tarihte kontenjan dolmuştur.</p> : left <= 5 && <p className="mt-1 text-xs font-semibold text-rose-600">Bu tarihte son {left} kişilik yer kaldı!</p>}
        {hotels.length > 0 && <HotelPicker options={hotels} value={hotel} onChange={setHotel} single={single} openKey={`${date}|${tries}`} className="mt-3" />}
        {needHotel && tries > 0 && <p role="alert" className="mt-1 text-xs font-semibold text-rose-600">Devam etmek için lütfen otel seçin.</p>}
      </div>
      <div>
        <span className="mb-1 block text-xs font-bold uppercase text-slate-500">Yetişkin sayısı</span>
        <div className="flex h-11 items-center justify-between rounded-lg border px-2">
          <button type="button" aria-label="Yetişkin azalt" disabled={people <= 1} onClick={() => setWanted(people - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 active:bg-slate-200 disabled:opacity-40 sm:size-9"><Minus className="size-4" /></button>
          <span className="font-semibold" aria-live="polite">{people}</span>
          <button type="button" aria-label="Yetişkin artır" disabled={people + kids >= max} onClick={() => setWanted(people + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 active:bg-slate-200 disabled:opacity-40 sm:size-9"><Plus className="size-4" /></button>
        </div>
      </div>
      <div>
        <span className="mb-1 block text-xs font-bold uppercase text-slate-500">Çocuk sayısı <span className="font-semibold normal-case">({tour.childAges ?? "2-12"} yaş)</span></span>
        <div className="flex h-11 items-center justify-between rounded-lg border px-2">
          <button type="button" aria-label="Çocuk azalt" disabled={kids <= 0} onClick={() => setWantedKids(kids - 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 active:bg-slate-200 disabled:opacity-40 sm:size-9"><Minus className="size-4" /></button>
          <span className="font-semibold" aria-live="polite">{kids}</span>
          <button type="button" aria-label="Çocuk artır" disabled={people + kids >= max} onClick={() => setWantedKids(kids + 1)} className="inline-flex size-11 touch-manipulation items-center justify-center rounded-full bg-slate-100 active:bg-slate-200 disabled:opacity-40 sm:size-9"><Plus className="size-4" /></button>
        </div>
        {tour.price > 0 && <p className="mt-1 text-xs text-slate-600">Çocuk kişi başı: {tourPrice(unit, childRate)}</p>}
      </div>
      <div className="border-t pt-3 text-sm">
        <div className="flex items-center justify-between" aria-live="polite"><span className="text-slate-600">{domestic ? "Toplam" : tour.priceEur ? "Tahmini toplam" : "Tahmini toplam (KDV dahil)"}</span><strong className="text-lg text-action">{tourPrice(unit, people + kids * childRate)}</strong></div>
      </div>
      {left === 0 ? <span className={cn(actionButton, "w-full cursor-not-allowed opacity-50")} aria-disabled>Kontenjan dolu</span>
        : <div className="space-y-2">{needHotel ? <button type="button" onClick={askHotel} className={cn(actionButton, "w-full")}>Rezervasyona Devam Et</button>
            : <Link href={`/rezervasyon/${tour.slug}?tarih=${date}&kisi=${people}${kids ? `&cocuk=${kids}` : ""}${hotel !== null ? `&otel=${hotel}` : ""}`} className={cn(actionButton, "w-full")}>Rezervasyona Devam Et</Link>}
          <button type="button" onClick={() => { if (needHotel) { askHotel(); return; } addToCart({ slug: tour.slug, date, people, children: kids }); setAdded(true); }} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-navy text-sm font-bold text-navy hover:bg-navy/5"><ShoppingCart className="size-4" aria-hidden /> Sepete Ekle</button>
          {added && <p role="status" className="flex items-center justify-center gap-1 text-xs font-semibold text-emerald-700"><Check className="size-3.5" aria-hidden /> Sepete eklendi · <Link href="/sepetim" className="underline">Sepetim</Link></p>}</div>}
      {(instagram || facebook) && (
        <div>
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-widest text-slate-500"><span className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-300" aria-hidden />Bizi takip edin<span className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-300" aria-hidden /></p>
          <div className="mt-3 flex gap-2">
            {instagram && <a href={instagram} target="_blank" rel="noopener noreferrer" className={social}><InstagramIcon className="size-7 transition-transform group-hover:rotate-6 group-hover:scale-110" />Instagram</a>}
            {facebook && <a href={facebook} target="_blank" rel="noopener noreferrer" className={social}><FacebookIcon className="size-7 transition-transform group-hover:-rotate-6 group-hover:scale-110" />Facebook</a>}
          </div>
        </div>
      )}
      <GoogleRating light className="w-full justify-center" />
    </div>
  );
}
