import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HotelContact } from "@/components/hotels/HotelContact";
import { HotelGroups } from "@/components/hotels/HotelGroups";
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
  const byRegion = getHotelsByType(t.id);
  const all = byRegion.flatMap((g) => g.hotels);
  // Az otel varsa bölgelere bölünmez, yan yana dizilir.
  const groups = all.length > 6 ? byRegion : [{ id: "tumu", label: "Tüm Bölgelerden", hotels: all }];
  return (
    <>
      <PageHero title={t.name} crumb={t.name} description={t.intro} />
      <div className="mx-auto max-w-6xl space-y-12 px-4 py-10">
        <nav aria-label="Tatil seçenekleri"><HotelTypeCircles current={t.id} /></nav>
        <section aria-labelledby="oteller">
          <h2 id="oteller" className="text-2xl font-extrabold text-navy">{t.name} ({all.length})</h2>
          {groups.length > 1 && <ul className="mt-4 flex flex-wrap gap-2" aria-label="Bölgeye göre oteller">
            {groups.map((g) => <li key={g.id}><a href={`#${g.id}`} className="inline-flex min-h-11 items-center rounded-full border border-navy/20 bg-white px-4 text-sm font-semibold text-navy hover:bg-slate-100">{g.label.replace(" Otelleri", "")} ({g.hotels.length})</a></li>)}
          </ul>}
          <HotelGroups groups={groups} whatsappUrl={info.whatsappUrl} />
          <p className="mt-4 text-sm text-slate-500">Olanaklar genel rezervasyon kaynaklarına göredir ve değişebilir; güncel bilgi, fiyat ve müsaitlik için WhatsApp üzerinden bize ulaşın. Fotoğraflar kırpılmıştır. <Link href="/otellerimiz" className="font-semibold text-navy underline">Bölgeye göre oteller</Link></p>
        </section>
        <HotelContact whatsappUrl={info.whatsappUrl} telefon={info.telefon} />
      </div>
    </>
  );
}
