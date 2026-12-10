import Link from "next/link";
import { ArrowRight, Bus, CalendarDays, Plane, Route } from "lucide-react";
import { isDayTrip, isRegularTour, type Tour } from "@/data/tours";
import { formatPrice, tourPrice } from "@/lib/format";
import { formatMoney } from "@/lib/pricing";
import { TourImage } from "@/components/shared/TourImage";
import { TourActions } from "./TourActions";
import { TourBadge } from "./TourBadge";

const transport = { ucak: { Icon: Plane, label: "Uçak ile" }, otobus: { Icon: Bus, label: "Otobüs" }, karma: { Icon: Route, label: "Karma" } };

/** Vitrin / liste kartı: geniş görsel, süre + ulaşım, fiyat ve "Turu İncele". */
export function CompactTourCard({ tour, popular, compare, eurRate }: { tour: Tour; popular?: boolean; compare?: boolean; eurRate?: number }) {
  const T = transport[tour.transport];
  // Tur tipi rozeti: konaklamasız turlar "Günübirlik", gecelemeli turlar "Konaklamalı" (eski "Günübirlik Tur"/"Butik Tur" etiketleri bunun yerine geçer)
  const typeBadge = isDayTrip(tour) ? "Günübirlik" : tour.nights > 0 && isRegularTour(tour) ? "Konaklamalı" : "";
  const own = tour.badge && !["Günübirlik Tur", "Butik Tur"].includes(tour.badge) ? tour.badge : "";
  const badge = own || typeBadge || (popular ? "Popüler Tur" : "");
  const money = (n: number) => (eurRate ? formatMoney(Math.round(n / eurRate), "EUR") : formatPrice(n));
  return (
    <div className="relative h-full">
      <Link href={`/turlar/${tour.slug}`} className="group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-md ring-1 ring-black/5 transition hover:-translate-y-0.5 hover:shadow-lg">
        <div className="relative">
          <TourImage category={tour.category} label={tour.destination} slug={tour.slug} uploaded={tour.photos} className="aspect-[2/1] w-full transition-transform duration-500 group-hover:scale-105" />
          {badge && <TourBadge label={badge} className="absolute left-3 top-3" />}
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-navy">{tour.title}</h3>
          {tour.category !== "kiralama" && <p className="flex items-center gap-4 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" aria-hidden /> {tour.nights === 0 ? "Günübirlik" : `${tour.days} Gün ${tour.nights} Gece`}</span>
            <span className="inline-flex items-center gap-1.5"><T.Icon className="size-3.5" aria-hidden /> {T.label}</span>
          </p>}
          <div className="mt-auto flex items-center justify-between gap-2 pt-2">
            <div>{tour.oldPrice && <p className="text-xs text-slate-400 line-through">{money(tour.oldPrice)}</p>}<p className="text-2xl font-extrabold text-action">{tour.priceEur ? tourPrice(tour) : money(tour.price)}</p>{tour.priceUnit && <p className="text-[11px] text-slate-500">/ {tour.priceUnit}</p>}</div>
            <span className="inline-flex h-10 shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-navy px-4 text-xs font-bold text-white">{tour.category === "kiralama" ? "Kirala" : "Turu İncele"} <ArrowRight className="size-3.5" aria-hidden /></span>
          </div>
        </div>
      </Link>
      <TourActions slug={tour.slug} title={tour.title} hideCompare={!compare} className="right-3 top-3" />
    </div>
  );
}
