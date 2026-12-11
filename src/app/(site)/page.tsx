import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { CategoryCards } from "@/components/home/CategoryCards";
import { TrustFeatures } from "@/components/home/TrustFeatures";
import { FeaturedTours } from "@/components/home/FeaturedTours";
import { CampaignSlider } from "@/components/home/CampaignSlider";
import { getCampaigns } from "@/lib/content-store";
import { DealTours } from "@/components/home/DealTours";
import { Testimonials } from "@/components/home/Testimonials";
import { BrandStrip } from "@/components/home/BrandStrip";
import { Awards } from "@/components/home/Awards";
import { Faq } from "@/components/home/Faq";
import { Newsletter } from "@/components/home/Newsletter";
import { RecentlyViewed } from "@/components/home/RecentlyViewed";
import { PopularDestinations } from "@/components/home/PopularDestinations";
import { MoreForYou } from "@/components/home/MoreForYou";
import { TursabTrust } from "@/components/home/TursabTrust";
import { TourCard } from "@/components/tours/TourCard";
import { categories, isRegularTour } from "@/data/tours";
import { getTours } from "@/lib/tour-store";


export default function Home() {
  return (
    <>
      <Hero tours={getTours().filter(isRegularTour).map((t) => ({ slug: t.slug, title: t.title, destination: t.destination, city: t.departureCity, group: categories.find((c) => c.id === t.category)?.group ?? "" }))} departureDates={[...new Set(getTours().filter(isRegularTour).flatMap((t) => t.departures))]} />
      <div className="relative z-10 -mt-12 sm:-mt-16"><CategoryCards /></div>
      <TrustFeatures />
      <FeaturedTours />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12">
        {getCampaigns().length > 0 && <CampaignSlider campaigns={getCampaigns()} />}
        <PopularDestinations />
        <DealTours />
        <RecentlyViewed tours={getTours()} />
        {(() => {
          // Kültür Turları: Niğde çıkışlı tüm yurt içi turlar tek bölümde
          const yurtici = new Set(categories.filter((c) => c.group === "yurtici").map((c) => c.id));
          const list = getTours().filter((t) => isRegularTour(t) && !t.cityOnly && t.departureCity === "Niğde" && yurtici.has(t.category));
          if (list.length === 0) return null;
          return (
            <section aria-labelledby="kultur-turlari">
              <div className="mb-5 flex items-end justify-between gap-4">
                <div>
                  <h2 id="kultur-turlari" className="text-2xl font-extrabold text-navy">Kültür Turları</h2>
                  <p className="text-sm text-slate-600">Niğde çıkışlı yurt içi turlarımız</p>
                </div>
                <Link href={`/turlar?grup=yurtici&sehir=${encodeURIComponent("Niğde")}`} className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">Tümünü gör <ArrowRight className="size-4" aria-hidden /></Link>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {list.map((t) => <TourCard key={t.slug} tour={t} />)}
              </div>
            </section>
          );
        })()}
        <TursabTrust />
        <Testimonials />
        <BrandStrip />
        <Awards />
        <Faq />
        <Newsletter />
      </div>
      <MoreForYou />
    </>
  );
}
