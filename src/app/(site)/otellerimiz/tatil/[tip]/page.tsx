import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HotelContact } from "@/components/hotels/HotelContact";
import { HotelExplorer } from "@/components/hotels/HotelExplorer";
import { HotelTypeCircles } from "@/components/hotels/HotelTypeCircles";
import { PageHero } from "@/components/shared/PageHero";
import { hotelTypeHref, hotelTypes } from "@/data/hotel-types";
import { getHotelsByType } from "@/data/hotels";
import { getSiteInfo } from "@/lib/site-settings";

export const generateStaticParams = () => hotelTypes.map((t) => ({ tip: t.id }));
/** Listede olmayan tip adresi doğrudan 404 döner. */
export const dynamicParams = false;

const find = (tip: string) => hotelTypes.find((t) => t.id === tip);

export async function generateMetadata({ params }: PageProps<"/otellerimiz/tatil/[tip]">): Promise<Metadata> {
  const t = find((await params).tip);
  return t ? { title: t.name, description: `${t.name}: ${t.intro}`, alternates: { canonical: hotelTypeHref(t.id) } } : {};
}

export default async function HotelTypePage({ params }: PageProps<"/otellerimiz/tatil/[tip]">) {
  const t = find((await params).tip);
  if (!t) notFound();
  const info = getSiteInfo();
  // Az otel varsa bölge başlıklarına bölünmez.
  const hotels = getHotelsByType(t.id).flatMap((g) => g.hotels.map((h) => ({ ...h, region: g.label.replace(/ (Otelleri|Bungalovları)$/, "") })));
  return (
    <>
      <PageHero title={t.name} crumb={t.name} description={t.intro} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        <nav aria-label="Tatil seçenekleri"><HotelTypeCircles current={t.id} /></nav>
        <div>
          <HotelExplorer key={t.id} hotels={hotels} title={t.name} whatsappUrl={info.whatsappUrl} groupBy={hotels.length > 6 ? "region" : "none"} />
          <p className="mt-4 text-sm text-slate-500">Olanaklar genel rezervasyon kaynaklarına göredir ve değişebilir; güncel bilgi, fiyat ve müsaitlik için WhatsApp üzerinden bize ulaşın. Fotoğraflar kırpılmıştır, çekildikleri tarihten sonra tesiste değişiklik yapılmış olabilir. <Link href="/otellerimiz" className="font-semibold text-navy underline">Bölgeye göre oteller</Link></p>
        </div>
        <HotelContact whatsappUrl={info.whatsappUrl} telefon={info.telefon} />
      </div>
    </>
  );
}
