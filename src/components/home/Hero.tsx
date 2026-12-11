import { SearchBar } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";
import { RotatingHeadline } from "./RotatingHeadline";

export function Hero({ destinations }: { destinations: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-6 pt-12 sm:pt-10">
        <RotatingHeadline />
        <p className="mb-6 mt-2 -rotate-2 rounded-md bg-action px-5 py-1 text-center text-xl font-extrabold italic text-white shadow-lg sm:text-3xl">Yeni Rotanla Yola Çık!</p>
        <SearchBar className="w-full max-w-4xl" destinations={destinations} />
      </div>
    </section>
  );
}
