import { SearchBar } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";
import { RotatingHeadline } from "./RotatingHeadline";
import { HeroVideo } from "./HeroVideo";

export function Hero({ destinations }: { destinations: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <HeroVideo />
      <div className="mx-auto flex max-w-5xl flex-col items-center gap-6 px-4 pb-6 pt-12 sm:pt-10">
        <RotatingHeadline />
        <SearchBar className="w-full max-w-4xl" destinations={destinations} />
      </div>
    </section>
  );
}
