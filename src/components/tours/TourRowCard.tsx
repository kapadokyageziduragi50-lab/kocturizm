import Link from "next/link";
import { ArrowRight, Bus, CalendarDays, Hash, MapPin, Moon, Plane, Route } from "lucide-react";
import { type Tour } from "@/data/tours";
import { durationLabel, formatNumericDate, formatPrice, hasPrice, tourPrice } from "@/lib/format";
import { TourImage } from "@/components/shared/TourImage";
import { cn } from "@/lib/utils";
import { TourActions } from "./TourActions";
import { TourBadge, tourBadgeLabel } from "./TourBadge";

const transport = { ucak: { Icon: Plane, label: "Uçak ile gidiş dönüş" }, otobus: { Icon: Bus, label: "Otobüs ile gidiş dönüş" }, karma: { Icon: Route, label: "Karma ulaşım" } };

/** Yatay (dikdörtgen) liste kartı: solda fotoğraf, ortada tur bilgileri, sağda fiyat + "Turu İncele"; altta bölümlere kısayollar. */
export function TourRowCard({ tour, popular, compare }: { tour: Tour; popular?: boolean; compare?: boolean }) {
  const T = transport[tour.transport];
  const badge = tourBadgeLabel(tour, popular);
  const href = `/turlar/${tour.slug}`;
  const priced = hasPrice(tour);
  // En yakın (bugün ve sonrası) hareket tarihi
  const today = new Date().toISOString().slice(0, 10);
  const next = [...tour.departures].sort().find((d) => d.slice(0, 10) >= today);
  return (
    <div className="relative">
      <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
        <Link href={href} className="group grid outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-inset sm:grid-cols-[260px_1fr] lg:grid-cols-[300px_1fr_230px]">
          <div className="relative overflow-hidden sm:m-3 sm:rounded-xl">
            <TourImage category={tour.category} label={tour.destination} slug={tour.slug} uploaded={tour.photos} className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-105 sm:h-full sm:min-h-52 sm:aspect-auto" />
            {badge && <TourBadge label={badge} className="absolute bottom-3 left-3" />}
          </div>

          <div className="flex flex-col gap-2.5 p-4 sm:py-4 sm:pl-1 sm:pr-4 lg:pr-2">
            <h3 className="line-clamp-2 text-lg font-bold leading-snug text-navy">{tour.title}</h3>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 text-sky-600" aria-hidden />{tour.departureCity} kalkışlı</span>
              {tour.tourCode && <span className="inline-flex items-center gap-1.5"><Hash className="size-4 text-sky-600" aria-hidden />Tur Kodu: {tour.tourCode}</span>}
            </p>
            <p className="line-clamp-2 text-sm text-slate-600">{tour.summary}</p>
            <ul className="mt-auto flex flex-col gap-1.5 text-sm text-slate-700">
              <li className="flex flex-wrap items-center gap-x-5 gap-y-1.5">
                <span className="inline-flex items-center gap-1.5"><Moon className="size-4 text-sky-600" aria-hidden />{durationLabel(tour.nights, tour.days, tour.durationText)}</span>
                <span className="inline-flex items-center gap-1.5"><T.Icon className="size-4 text-sky-600" aria-hidden />{T.label}</span>
              </li>
              <li className="inline-flex items-center gap-1.5"><CalendarDays className="size-4 text-sky-600" aria-hidden />{next ? <>En Yakın Tarih: <strong className="font-semibold text-navy">{formatNumericDate(next)}</strong></> : "Hareket tarihi için bize ulaşın"}</li>
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-3 border-t p-4 lg:border-t-0 lg:pl-2">
            <div className="rounded-2xl bg-slate-50 p-4">
              {tour.oldPrice && priced && <p className="text-xs text-slate-400 line-through">{formatPrice(tour.oldPrice)}</p>}
              <p className={cn("font-extrabold leading-none text-navy", priced ? "text-2xl" : "text-lg")}>{tourPrice(tour)}</p>
              {priced && <p className="mt-1 text-xs text-slate-600">{tour.priceFrom ? "başlayan fiyatlarla" : `${tour.priceUnit ?? "kişi başı"}, KDV dahil`}</p>}
            </div>
            <span className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-400 via-action to-action-dark px-5 text-sm font-bold text-white shadow-sm transition group-hover:brightness-110">Turu İncele <ArrowRight className="size-4 transition group-hover:translate-x-0.5" aria-hidden /></span>
          </div>
        </Link>

        <nav aria-label={`${tour.title} bölümleri`} className="flex flex-wrap items-center gap-x-0.5 gap-y-0 border-t bg-slate-50 px-2 sm:px-3">
          {[["one-cikanlar", "Öne Çıkanlar"], ["program", "Tur Programı"], ["tarihler", "Tur Tarihleri"]].map(([id, label], i) => (
            <span key={id} className="flex items-center">
              {i > 0 && <span className="mr-1 size-1 rounded-full bg-slate-300" aria-hidden />}
              <Link href={`${href}#${id}`} className="inline-flex min-h-11 items-center px-2.5 text-[13px] font-semibold text-slate-700 sm:px-3 sm:text-sm hover:text-navy hover:underline focus-visible:rounded focus-visible:ring-2 focus-visible:ring-navy">{label}</Link>
            </span>
          ))}
        </nav>
      </article>
      <TourActions slug={tour.slug} title={tour.title} hideCompare={!compare} className="left-3 top-3 sm:left-6 sm:top-6" />
    </div>
  );
}
