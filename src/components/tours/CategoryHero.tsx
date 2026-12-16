import Image from "next/image";
import type { ReactNode } from "react";
import { ShieldCheck, Compass } from "lucide-react";

/** Kategori / tüm turlar sayfasının üst alanı: tam genişlik fotoğraf, solda başlık bloğu, altta beyaz kavis. */
export function CategoryHero({ photo, title, text, icon, eyebrow, count, tall }: {
  photo: { src: string; alt?: string }; title: string; text: string; icon: ReactNode; eyebrow?: string; count?: number; tall?: boolean; // tall: görselin daha fazlası görünsün (şehir sayfaları)
}) {
  return (
    <section className={`relative isolate flex flex-col justify-center overflow-hidden bg-navy text-white ${tall ? "sm:min-h-80 lg:min-h-96" : ""}`}>
      <Image src={photo.src} alt="" fill priority unoptimized={photo.src.endsWith(".svg")} sizes="100vw" className={`-z-10 object-cover ${tall ? "object-[center_20%]" : ""}`} />
      {/* Sol taraftaki yazı alanı bulanık: sağa doğru yumuşakça kaybolan buzlu cam katmanı */}
      <div aria-hidden className="absolute inset-y-0 left-0 -z-10 w-full backdrop-blur-md [mask-image:linear-gradient(to_right,black_45%,transparent_80%)] sm:w-3/4" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/55 to-navy/5" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-navy/50 to-transparent" />

      <div className="mx-auto w-full max-w-[1520px] px-4 pb-9 pt-6 sm:pb-11 sm:pt-7 lg:pb-12 lg:pt-7">
        <div className="max-w-2xl">
          {eyebrow && (
            <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/30 backdrop-blur-md">
              <Compass className="size-4" aria-hidden /> {eyebrow}
            </p>
          )}
          <h1 className="mt-2 flex items-center gap-3 text-3xl font-extrabold leading-tight drop-shadow-lg sm:text-4xl">
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur-md sm:size-12 [&_svg]:size-6 sm:[&_svg]:size-7">{icon}</span>
            {title}
          </h1>
          <p className="mt-2 max-w-xl text-base text-white/90 drop-shadow sm:text-lg">{text}</p>
          <ul className="mt-3 flex flex-wrap gap-2 text-sm font-semibold">
            {count !== undefined && count > 0 && (
              <li className="rounded-full bg-white px-4 py-2 text-navy shadow-md">{count} tur listeleniyor</li>
            )}
            <li className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-4 py-2 ring-1 ring-white/30 backdrop-blur-md"><ShieldCheck className="size-4" aria-hidden /> TÜRSAB güvencesi</li>
          </ul>
        </div>
      </div>

      {/* Alt kenar: ana sayfadaki gibi beyaz kavis */}
      <svg aria-hidden viewBox="0 0 1440 120" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 -bottom-px h-6 w-full text-white sm:h-9 lg:h-10">
        <path d="M0,20 Q720,190 1440,20 L1440,120 L0,120 Z" fill="currentColor" />
      </svg>
    </section>
  );
}
