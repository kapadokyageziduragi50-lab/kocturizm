import Link from "next/link";
import { Clock, MapPin, Star } from "lucide-react";
import { isRental, type Tour } from "@/data/tours";
import { durationLabel, formatPrice, hasPrice, tourPrice, formatShortDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import { TourImage } from "@/components/shared/TourImage";
import { TransportBadge } from "@/components/shared/TransportBadge";
import { TourActions } from "./TourActions";

export function TourCard({ tour, layout = "grid" }: { tour: Tour; layout?: "grid" | "list" }) {
  const discount = tour.oldPrice ? Math.round((1 - tour.price / tour.oldPrice) * 100) : 0;
  const list = layout === "list";
  return (
    <div className="relative h-full">
      <Link href={`/turlar/${tour.slug}`} className={cn("group flex h-full overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg", list ? "flex-col sm:flex-row" : "flex-col")}>
        <div className={cn("relative", list && "sm:w-80 sm:shrink-0")}>
          <TourImage category={tour.category} label={tour.destination} slug={tour.slug} uploaded={tour.photos} className={cn("aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105", list && "sm:h-full")} />
          {tour.category !== "kiralama" && <TransportBadge transport={tour.transport} className="absolute left-3 top-3 bg-white" />}
          {discount > 0 && <span className="absolute right-3 top-3 rounded-full bg-action px-2.5 py-1 text-xs font-bold text-white">%{discount} indirim</span>}
        </div>
        <div className="flex flex-1 flex-col gap-3 p-4">
          <p className="flex items-center gap-1 text-xs font-medium text-slate-500"><MapPin className="size-3.5" aria-hidden /> {tour.category === "kiralama" ? tour.destination : `${tour.destination} · ${tour.departureCity} çıkışlı`}</p>
          <h3 className="line-clamp-2 text-base font-bold leading-snug text-navy">{tour.title}</h3>
          {tour.tourCode && <p className="mt-0.5 font-mono text-xs text-slate-500">{tour.tourCode}</p>}
          {tour.category !== "kiralama" && <div className="flex items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 font-semibold"><Clock className="size-3.5" aria-hidden /> {durationLabel(tour.nights, tour.days, tour.durationText)}</span>
            {tour.reviewCount > 0 && <span className="inline-flex items-center gap-1"><Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden /> {tour.rating} ({tour.reviewCount})</span>}
          </div>}
          {tour.category !== "kiralama" && <p className="text-xs text-slate-500">Yakın tarih: <strong className="text-slate-700">{tour.departures[0] ? formatShortDate(tour.departures[0]) : "Tarih için arayın"}</strong></p>}
          <div className="mt-auto flex items-end justify-between border-t pt-3">
            <div>
              {tour.oldPrice && <p className="text-xs text-slate-400 line-through">{formatPrice(tour.oldPrice)}</p>}
              {tour.priceFrom && hasPrice(tour) && <p className="text-[11px] text-slate-500">başlayan fiyatlarla</p>}
              <p className="text-xl font-extrabold text-action">{tourPrice(tour)}</p>
              {!isRental(tour) && hasPrice(tour) && <p className="text-[11px] text-slate-500">{tour.priceUnit ?? "kişi başı"}, KDV dahil</p>}
            </div>
            <span className="rounded-lg bg-gradient-to-r from-[#004fc7] to-[#0178cc] px-3 py-2 text-xs font-semibold text-white shadow-sm transition group-hover:brightness-110">{tour.category === "kiralama" ? "Kirala" : "İncele"}</span>
          </div>
        </div>
      </Link>
      <TourActions slug={tour.slug} title={tour.title} className="left-3 top-14" />
    </div>
  );
}
