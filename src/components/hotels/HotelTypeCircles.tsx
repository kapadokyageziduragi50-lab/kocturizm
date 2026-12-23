import Link from "next/link";
import { hotelTypeHref, hotelTypes, type HotelTypeId } from "@/data/hotel-types";
import { cn } from "@/lib/utils";

/** Otel tiplerine giden yuvarlak kısayollar; `current` verilirse o tip seçili görünür. */
export function HotelTypeCircles({ current }: { current?: HotelTypeId }) {
  return (
    <ul className="grid grid-cols-3 gap-3 sm:gap-5 lg:grid-cols-6">
      {hotelTypes.map((t) => (
        <li key={t.id}>
          <Link href={hotelTypeHref(t.id)} aria-current={t.id === current ? "page" : undefined}
            className={cn("group mx-auto flex aspect-square w-full max-w-44 flex-col items-center justify-center gap-1 rounded-full p-2 text-center ring-1 transition hover:bg-sky-50 hover:shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400", t.id === current ? "bg-sky-50 ring-2 ring-navy" : "bg-slate-50 ring-black/5")}>
            <span aria-hidden className="text-3xl leading-none transition group-hover:scale-110 motion-reduce:transition-none sm:text-5xl">{t.emoji}</span>
            <span className="max-w-28 text-[13px] font-bold leading-tight text-navy sm:text-base">{t.name}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
