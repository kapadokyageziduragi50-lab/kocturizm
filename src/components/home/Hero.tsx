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
      {/* Kavis boyunca degradeli mavi kenarlık + ince beyaz parlama çizgisi (çizgi kalınlığı ekran genişliğinden bağımsız) */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full overflow-visible sm:h-20 lg:h-24">
        <defs>
          <linearGradient id="hero-edge" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#004fc7" />
            <stop offset="0.5" stopColor="#00a6e6" />
            <stop offset="1" stopColor="#004fc7" />
          </linearGradient>
        </defs>
        <path d="M0,20 Q720,190 1440,20" fill="none" stroke="url(#hero-edge)" strokeWidth="6" strokeLinecap="round" vectorEffect="non-scaling-stroke" style={{ filter: "drop-shadow(0 2px 6px rgba(0,80,207,.45))" }} />
        <path d="M0,20 Q720,190 1440,20" fill="none" stroke="#fff" strokeOpacity=".9" strokeWidth="1.5" strokeLinecap="round" vectorEffect="non-scaling-stroke" transform="translate(0,-2.2)" />
      </svg>
    </section>
  );
}
