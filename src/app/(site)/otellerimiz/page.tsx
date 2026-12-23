import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { HotelContact } from "@/components/hotels/HotelContact";
import { HotelTypeCircles } from "@/components/hotels/HotelTypeCircles";
import { PageHero } from "@/components/shared/PageHero";
import { hotelRegionLabel, hotelRegionMenu } from "@/data/hotel-regions";
import { getHotelRegion } from "@/data/hotels";
import { hotelPhotos, hotelsHeroPhoto } from "@/data/tour-images";
import { cn } from "@/lib/utils";
import { getSiteInfo } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Otellerimiz | Türkiye'nin Gözde Tatil Bölgeleri",
  description: "Alanya, Belek, Side, Kemer, Bodrum, Marmaris, Fethiye, Kuşadası, Çeşme, Kapadokya, İstanbul ve Mardin'de oteller: konum, konaklama tipi ve olanaklar.",
};

export default function HotelsPage() {
  const info = getSiteInfo();
  const credits = hotelRegionMenu.flatMap((m) => { const c = getHotelRegion(m.id)?.photoCredit; return c ? [{ ...c, name: m.name }] : []; });
  return (
    <>
      <PageHero title="Otellerimiz" crumb="Otellerimiz" description="Tatil yapmak istediğiniz bölgeyi seçin; otelleri kendi fotoğraflarıyla görün." image={hotelsHeroPhoto} />
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-10">
        <section aria-labelledby="secenekler">
          <h2 id="secenekler" className="mb-6 text-2xl font-extrabold text-navy">Her İhtiyaca Uygun Tatil Seçenekleri</h2>
          <HotelTypeCircles />
        </section>
        <section aria-labelledby="bolgeler">
          <h2 id="bolgeler" className="text-2xl font-extrabold text-navy">Hangi bölgede tatil yapmak istersiniz?</h2>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {hotelRegionMenu.map((m, i) => {
              const photo = hotelPhotos[m.id], region = getHotelRegion(m.id), count = region?.hotels.length ?? 0;
              // Son satırda tek kalan bölge satır boyunca uzar.
              const last = i === hotelRegionMenu.length - 1, sm = last && i % 2 === 0, lg = last && i % 3 === 0;
              return (
                <li key={m.id} className={cn(sm && "sm:col-span-2", last && (lg ? "lg:col-span-3" : "lg:col-span-1"))}>
                  <Link href={`/otellerimiz/${m.id}`} className={cn("group relative isolate flex aspect-[4/3] flex-col justify-end overflow-hidden rounded-2xl bg-navy p-5 text-white shadow-md focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-sky-400", sm && "sm:aspect-[8/3]", last && (lg ? "lg:aspect-[4/1]" : "lg:aspect-[4/3]"))}>
                    {photo && <Image src={photo.src} alt="" fill loading={i < 3 ? "eager" : "lazy"} sizes={last ? "(min-width:1152px) 1120px, 100vw" : "(min-width:1024px) 370px, (min-width:640px) 50vw, 100vw"} className="-z-10 object-cover transition duration-500 group-hover:scale-105 motion-reduce:transition-none" style={{ objectPosition: photo.position }} />}
                    <span aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy/95 via-navy/40 to-transparent" />
                    <span className="text-xl font-extrabold drop-shadow">{hotelRegionLabel(m)}</span>
                    <span className="mt-1 flex items-center justify-between text-sm font-semibold text-white/90">{count > 0 && `${count} ${region?.kind ? "tesis" : "otel"}`} <span className="inline-flex items-center gap-1">{count > 0 ? (region?.kind ? "Bungalovları gör" : "Otelleri gör") : "Bilgi ve fiyat alın"} <ArrowRight className="size-4 transition group-hover:translate-x-1 motion-reduce:transition-none" aria-hidden /></span></span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <p className="mt-4 text-[11px] text-slate-500">Bölge fotoğrafları (kırpılmıştır): {credits.map((c, i) => <span key={c.url}>{i > 0 && " · "}{c.name}: <a href={c.url} target="_blank" rel="noopener noreferrer" className="underline">{c.author}, {c.license}</a></span>)}</p>
        </section>
        <HotelContact whatsappUrl={info.whatsappUrl} telefon={info.telefon} />
      </div>
    </>
  );
}
