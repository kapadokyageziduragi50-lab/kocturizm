import { SearchBar, type SearchTour } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";
import { HeroVideo } from "./HeroVideo";

export function Hero({ tours, departureDates }: { tours: SearchTour[]; departureDates?: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <HeroVideo />
      <div className="mx-auto flex min-h-[26rem] max-w-5xl flex-col items-center justify-center gap-6 px-4 py-14 sm:min-h-[30rem]">
        <h1 className="sr-only">Niğkoç Turizm: yurt içi ve yurt dışı turlar</h1>
        <SearchBar className="w-full max-w-4xl" tours={tours} departureDates={departureDates} />
      </div>
      {/* Alt kenar: kenarlarda yükselen, ortada inen beyaz kavis; kategori kartları bunun altında başlar */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full text-white sm:h-20 lg:h-24">
        <path d="M0,20 Q720,190 1440,20 L1440,120 L0,120 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
