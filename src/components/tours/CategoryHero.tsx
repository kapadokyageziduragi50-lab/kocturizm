import Image from "next/image";
import type { ReactNode } from "react";
import { ShieldCheck, Compass } from "lucide-react";

/** Kategori / tüm turlar sayfasının üst alanı: tam genişlik fotoğraf, solda başlık bloğu, ortalı yuvarlak kart. */
export function CategoryHero({ photo, title, text, icon, eyebrow, count }: {
  photo: { src: string; alt?: string }; title: string; text: string; icon: ReactNode; eyebrow?: string; count?: number;
}) {
  return (
    // Ekranın tamamına yayılmaz: ortalı, yuvarlak köşeli kart (görsel kendi çözünürlüğünün üstüne büyütülmez)
    <div className="mx-auto max-w-[1520px] px-4 pt-4">
    <section className="relative isolate overflow-hidden rounded-3xl bg-navy text-white shadow-sm">
      <Image src={photo.src} alt="" fill priority unoptimized={photo.src.endsWith(".svg")} sizes="(min-width:1520px) 1488px, 100vw" className="-z-10 object-cover" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/55 to-navy/5" />
      <div aria-hidden className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-navy/50 to-transparent" />

      <div className="px-5 py-7 sm:px-10 sm:py-9">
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
    </section>
    </div>
  );
}
