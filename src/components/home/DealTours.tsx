import { Flame } from "lucide-react";
import { getTours } from "@/lib/tour-store";
import { isRegularTour } from "@/data/tours";
import { TourCard } from "@/components/tours/TourCard";

export function DealTours() {
  const deals = getTours().filter((t) => isRegularTour(t) && !t.cityOnly && t.oldPrice).sort((a, b) => 1 - b.price / b.oldPrice! - (1 - a.price / a.oldPrice!)).slice(0, 4);
  if (deals.length === 0) return null; // İndirimli tur yoksa bölüm boş görünmesin
  return (
    <section aria-labelledby="firsat">
      <div className="mb-5 flex items-center gap-2"><Flame className="size-6 text-action" aria-hidden /><h2 id="firsat" className="text-2xl font-extrabold text-navy">Fırsat Turları</h2></div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{deals.map((t) => <TourCard key={t.slug} tour={t} />)}</div>
    </section>
  );
}
