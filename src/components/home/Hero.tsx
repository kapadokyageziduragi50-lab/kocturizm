import { SearchBar } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";
import { RotatingHeadline } from "./RotatingHeadline";
import { HeroVideo } from "./HeroVideo";

export function Hero({ destinations, departureDates }: { destinations: string[]; departureDates?: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <HeroVideo />
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 pb-24 pt-12 sm:pb-32 sm:pt-10">
        <RotatingHeadline />
        <SearchBar className="w-full max-w-4xl" destinations={destinations} departureDates={departureDates} />
      </div>
      {/* Alt kenar: kenarlarda yükselen, ortada inen beyaz kavis; altındaki kart bunun üzerine biner */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full text-white sm:h-20 lg:h-24">
        <path d="M0,20 Q720,190 1440,20 L1440,120 L0,120 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
