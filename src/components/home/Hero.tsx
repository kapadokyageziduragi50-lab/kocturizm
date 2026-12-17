import { SearchBar, type SearchTour } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";

export function Hero({ tours, departureDates }: { tours: SearchTour[]; departureDates?: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <div className="mx-auto flex min-h-[26rem] max-w-5xl flex-col items-center justify-center gap-6 px-4 py-14 sm:min-h-[30rem]">
        <h1 className="sr-only">Niğkoç Turizm: yurt içi ve yurt dışı turlar</h1>
        <SearchBar className="w-full max-w-4xl" tours={tours} departureDates={departureDates} />
      </div>
      {/* Alt kenar: kenarlarda yükselen, ortada inen beyaz kavis; kategori kartları bunun altında başlar */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full text-white sm:h-20 lg:h-24">
        <path d="M0,20 Q720,190 1440,20 L1440,120 L0,120 Z" fill="currentColor" />
      </svg>
      {/* Kavis boyunca, ortası kalın uçları sivrilen altı renkli hilal şeklinde kenarlık */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full sm:h-20 lg:h-24">
        <defs>
          <clipPath id="hero-crescent">
            <path d="M0,20 Q720,190 1440,20 Q720,142 0,20 Z" />
          </clipPath>
        </defs>
        <g clipPath="url(#hero-crescent)">
          <rect x="0" y="0" width="241" height="120" fill="#ff7f00" />
          <rect x="240" y="0" width="241" height="120" fill="#00479b" />
          <rect x="480" y="0" width="241" height="120" fill="#007ac2" />
          <rect x="720" y="0" width="241" height="120" fill="#00b7e0" />
          <rect x="960" y="0" width="241" height="120" fill="#5ecde0" />
          <rect x="1200" y="0" width="241" height="120" fill="#0db8cf" />
        </g>
      </svg>
    </section>
  );
}
