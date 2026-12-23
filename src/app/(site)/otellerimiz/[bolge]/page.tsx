import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { HotelContact } from "@/components/hotels/HotelContact";
import { HotelExplorer } from "@/components/hotels/HotelExplorer";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { PageHero } from "@/components/shared/PageHero";
import { hotelRegionMenu } from "@/data/hotel-regions";
import { getHotelRegion } from "@/data/hotels";
import { hotelPhotos } from "@/data/tour-images";
import { getSiteInfo } from "@/lib/site-settings";

export const generateStaticParams = () => hotelRegionMenu.map((r) => ({ bolge: r.id }));
/** Listede olmayan bölge adresi doğrudan 404 döner. */
export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/otellerimiz/[bolge]">): Promise<Metadata> {
  const r = getHotelRegion((await params).bolge);
  if (!r) return {};
  return { title: r.title, description: r.hotels.length > 1 ? `${r.title}: ${r.hotels.slice(0, 3).map((h) => h.name).join(", ")} ve diğerleri; konum, konaklama tipi ve olanaklar.` : `${r.title}: size uygun tesis ve fiyat için bize yazın.`, alternates: { canonical: `/otellerimiz/${r.id}` } };
}

export default async function HotelRegionPage({ params }: PageProps<"/otellerimiz/[bolge]">) {
  const r = getHotelRegion((await params).bolge);
  if (!r) notFound();
  const info = getSiteInfo();
  const ask = `${info.whatsappUrl}${info.whatsappUrl.includes("?") ? "&" : "?"}text=${encodeURIComponent(`Merhaba, ${r.title} için uygun tesis ve fiyat bilgisi almak istiyorum.`)}`;
  return (
    <>
      <PageHero title={r.title} crumb={r.title} description={r.intro} image={hotelPhotos[r.id]} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10">
        {r.hotels.length === 0 ? (
          <section aria-labelledby="oteller" className="rounded-2xl bg-slate-50 p-6 text-center ring-1 ring-black/5 sm:p-10">
            <h2 id="oteller" className="text-2xl font-extrabold text-navy">{r.kind ? "Size uygun bungalovu birlikte bulalım" : "Size uygun oteli birlikte bulalım"}</h2>
            <p className="mx-auto mt-3 max-w-2xl leading-relaxed text-slate-700">Bu bölge için tesis listemizi hazırlıyoruz. Tarihinizi ve kişi sayınızı yazın, size uygun seçenekleri ve fiyatları iletelim.</p>
            <a href={ask} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> Bilgi ve Fiyat Al</a>
            <nav aria-label="Diğer bölgeler" className="mt-8 border-t pt-6">
              <p className="text-sm font-bold text-navy">Diğer bölgeler</p>
              <ul className="mt-3 flex flex-wrap justify-center gap-2">
                {hotelRegionMenu.filter((m) => getHotelRegion(m.id)?.hotels.length).map((m) => <li key={m.id}><Link href={`/otellerimiz/${m.id}`} className="inline-flex min-h-11 items-center rounded-full bg-white px-4 text-sm font-semibold text-navy ring-1 ring-slate-200 hover:bg-sky-50">{m.name}</Link></li>)}
              </ul>
            </nav>
          </section>
        ) : <div>
          <HotelExplorer key={r.id} hotels={r.hotels.map((h) => ({ ...h, region: r.title }))} title={r.title} whatsappUrl={info.whatsappUrl} groupBy="star"
            noStarLabel={r.kind ? "Bungalov Tesisleri" : undefined} regionNav={hotelRegionMenu.map((m) => ({ href: `/otellerimiz/${m.id}`, label: m.name, current: m.id === r.id }))} />
          <p className="mt-4 text-sm text-slate-500">{r.kind ? "Olanaklar" : "Yıldız sınıfları Kültür ve Turizm Bakanlığı belgeli tesis listesine (Aralık 2026), olanaklar"} genel rezervasyon kaynaklarına göredir ve değişebilir; güncel bilgi, fiyat ve müsaitlik için WhatsApp üzerinden bize ulaşın.{r.photoCredit && <> Bölge fotoğrafı: <a href={r.photoCredit.url} target="_blank" rel="noopener noreferrer" className="underline">{r.photoCredit.author}, {r.photoCredit.license}</a>.</>} Fotoğraflar kırpılmıştır, çekildikleri tarihten sonra tesiste değişiklik yapılmış olabilir.</p>
        </div>}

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
