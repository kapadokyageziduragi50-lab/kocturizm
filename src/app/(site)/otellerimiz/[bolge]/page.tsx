import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MapPin } from "lucide-react";
import { HotelCard } from "@/components/hotels/HotelCard";
import { HotelContact } from "@/components/hotels/HotelContact";
import { PageHero } from "@/components/shared/PageHero";
import { hotelRegionMenu } from "@/data/hotel-regions";
import { getHotelRegion } from "@/data/hotels";
import { hotelPhotos } from "@/data/tour-images";
import { getSiteInfo } from "@/lib/site-settings";
import { cn } from "@/lib/utils";

export const generateStaticParams = () => hotelRegionMenu.map((r) => ({ bolge: r.id }));
/** Listede olmayan bölge adresi doğrudan 404 döner. */
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/otellerimiz/[bolge]">): Promise<Metadata> {
  const r = getHotelRegion((await params).bolge);
  if (!r) return {};
  return { title: r.title, description: `${r.title}: ${r.hotels.map((h) => h.name).join(", ")}. Konum, konaklama tipi ve olanaklar.`, alternates: { canonical: `/otellerimiz/${r.id}` } };
}

export default async function HotelRegionPage({ params }: PageProps<"/otellerimiz/[bolge]">) {
  const r = getHotelRegion((await params).bolge);
  if (!r) notFound();
  const info = getSiteInfo();
  const wa = (text: string) => `${info.whatsappUrl}${info.whatsappUrl.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`;
  const chip = "inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold";
  return (
    <>
      <PageHero title={r.title} crumb={r.title} description={r.intro} image={hotelPhotos[r.id]} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <nav aria-label="Tatil bölgeleri">
          <ul className="flex flex-wrap gap-2">
            <li><Link href="/otellerimiz" className={cn(chip, "border-navy/20 bg-white text-navy hover:bg-slate-100")}>Tüm Bölgeler</Link></li>
            {hotelRegionMenu.map((m) => (
              <li key={m.id}><Link href={`/otellerimiz/${m.id}`} aria-current={m.id === r.id ? "page" : undefined} className={cn(chip, m.id === r.id ? "border-navy bg-navy text-white" : "border-navy/20 bg-white text-navy hover:bg-slate-100")}>{m.name}</Link></li>
            ))}
          </ul>
        </nav>

        <section aria-labelledby="oteller">
          <h2 id="oteller" className="text-2xl font-extrabold text-navy">{r.title}</h2>
          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {r.hotels.map((h) => <HotelCard key={h.name} hotel={h} contactUrl={wa(`Merhaba, ${r.title} bölümündeki "${h.name}" hakkında bilgi ve fiyat almak istiyorum.`)} />)}
          </ul>
          <p className="mt-4 text-sm text-slate-500">Yıldız ve olanaklar genel rezervasyon kaynaklarına göredir ve değişebilir; güncel bilgi, fiyat ve müsaitlik için WhatsApp üzerinden bize ulaşın.{r.photoCredit && <> Bölge fotoğrafı: <a href={r.photoCredit.url} target="_blank" rel="noopener noreferrer" className="underline">{r.photoCredit.author}, {r.photoCredit.license}</a>.</>} Fotoğraflar kırpılmıştır.</p>
        </section>

        <section aria-labelledby="gezilecek">
          <h2 id="gezilecek" className="text-xl font-bold text-navy">Bölgede Gezilecek Yerler</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {r.highlights.map((h) => (
              <li key={h.title} className="flex gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-black/5">
                <MapPin className="mt-0.5 size-5 shrink-0 text-sky-600" aria-hidden />
                <span><b className="block text-sm text-navy">{h.title}</b><span className="text-sm text-slate-600">{h.text}</span></span>
              </li>
            ))}
          </ul>
        </section>
        <HotelContact whatsappUrl={info.whatsappUrl} telefon={info.telefon} />
      </div>
    </>
  );
}
