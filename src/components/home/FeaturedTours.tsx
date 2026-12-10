import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getTours } from "@/lib/tour-store";
import { isRegularTour } from "@/data/tours";
import { CompactTourCard } from "@/components/tours/CompactTourCard";

export function FeaturedTours() {
  const tours = getTours().filter((t) => isRegularTour(t) && !t.cityOnly).sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 4);
  return (
    <section aria-labelledby="kesfet" className="mx-auto max-w-7xl px-4 pt-8">
      <span className="mb-2 block h-1 w-16 rounded-full bg-action" aria-hidden />
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2 id="kesfet" className="text-3xl font-extrabold text-navy">Keşfedilecek Turlar</h2>
        <Link href="/turlar" className="inline-flex items-center gap-1 text-sm font-bold text-navy hover:underline">Tüm Turları Gör <ArrowRight className="size-4" aria-hidden /></Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {tours.map((t, i) => <CompactTourCard key={t.slug} tour={t} popular={i === 0} />)}
      </div>
    </section>
  );
}
