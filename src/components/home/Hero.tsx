import { SearchBar } from "./SearchBar";
import { HeroSlider } from "./HeroSlider";

export function Hero({ destinations }: { destinations: string[] }) {
  return (
    <section className="relative isolate overflow-hidden">
      <HeroSlider />
      <div className="mx-auto flex max-w-5xl flex-col items-center px-4 pb-6 pt-12 sm:pt-10">
        <h1 className="text-center text-3xl font-extrabold text-white drop-shadow-lg sm:text-5xl">Türkiye&apos;yi Keşfet,</h1>
        <p className="-mt-1 mb-6 -rotate-2 rounded-md bg-action px-5 py-1 text-center text-xl font-extrabold italic text-white shadow-lg sm:text-3xl">Yeni Rotanla Yola Çık!</p>
        <SearchBar className="w-full max-w-4xl" destinations={destinations} />
      </div>
    </section>
  );
}
