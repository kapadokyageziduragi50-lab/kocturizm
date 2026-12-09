import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Hero } from "@/components/home/Hero";
import { CategoryCards } from "@/components/home/CategoryCards";
import { CityBanners } from "@/components/home/CityBanners";
import { TrustFeatures } from "@/components/home/TrustFeatures";
import { FeaturedTours } from "@/components/home/FeaturedTours";
import { CampaignSlider } from "@/components/home/CampaignSlider";
import { getCampaigns } from "@/lib/content-store";
import { DealTours } from "@/components/home/DealTours";
import { Testimonials } from "@/components/home/Testimonials";
import { Agencies } from "@/components/home/Agencies";
import { Faq } from "@/components/home/Faq";
import { Newsletter } from "@/components/home/Newsletter";
import { RecentlyViewed } from "@/components/home/RecentlyViewed";
import { PopularDestinations } from "@/components/home/PopularDestinations";
import { MoreForYou } from "@/components/home/MoreForYou";
import { TursabTrust } from "@/components/home/TursabTrust";
import { TourCard } from "@/components/tours/TourCard";
import { categories, isRegularTour } from "@/data/tours";
import { getToursByCategory, getTours } from "@/lib/tour-store";


export default function Home() {
  return (
    <>
      <Hero destinations={getTours().filter(isRegularTour).map((t) => t.destination)} />
      <TrustFeatures />
      <CategoryCards />
      <FeaturedTours />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-12">
        {getCampaigns().length > 0 && <CampaignSlider campaigns={getCampaigns()} />}
        <PopularDestinations />
        <CityBanners />
        <DealTours />
        <RecentlyViewed tours={getTours()} />
        {categories.filter((c) => isRegularTour({ category: c.id }) && getToursByCategory(c.id).length > 0).map((c) => (
          <section key={c.id} aria-labelledby={`k-${c.id}`}>
            <div className="mb-5 flex items-end justify-between gap-4">
              <div>
                <h2 id={`k-${c.id}`} className="text-2xl font-extrabold text-navy">{c.name}</h2>
                <p className="text-sm text-slate-600">{c.tagline}</p>
              </div>
              <Link href={`/turlar?kategori=${c.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">Tümünü gör <ArrowRight className="size-4" aria-hidden /></Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {getToursByCategory(c.id).slice(0, 3).map((t) => <TourCard key={t.slug} tour={t} />)}
            </div>
          </section>
        ))}
        <TursabTrust />
        <Testimonials />
        <Agencies />
        <Faq />
        <Newsletter />
      </div>
      <MoreForYou />
    </>
  );
}
