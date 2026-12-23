import type { Metadata } from "next";
import Image from "next/image";
import { BedDouble, Hotel as HotelIcon, MapPin, Mountain, Phone, Star, Utensils, Waves } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { hotelRegions } from "@/data/hotels";
import { hotelPhotos } from "@/data/tour-images";
import { getSiteInfo } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Otellerimiz | Türkiye'nin Gözde Tatil Bölgeleri",
  description: "Alanya, Belek, Side, Kemer, Bodrum, Marmaris, Fethiye, Kuşadası, Çeşme ve Kapadokya otelleri: konum, konaklama tipi ve olanaklar.",
};

export default function HotelsPage() {
  const info = getSiteInfo();
  const wa = (text: string) => `${info.whatsappUrl}${info.whatsappUrl.includes("?") ? "&" : "?"}text=${encodeURIComponent(text)}`;
  return (
    <>
      <PageHero title="Otellerimiz" crumb="Otellerimiz" description="Konaklama seçeneklerimiz: bölgelere göre otel önerilerimiz." />
      <div className="mx-auto max-w-6xl space-y-14 px-4 py-10">
        <nav aria-label="Tatil bölgeleri">
          <ul className="flex flex-wrap gap-2">
            {hotelRegions.map((r) => (
              <li key={r.id}><a href={`#${r.id}`} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-navy/20 bg-white px-4 text-sm font-semibold text-navy hover:bg-navy hover:text-white"><MapPin className="size-4" aria-hidden /> {r.title.replace(/ Otelleri$/, "")}</a></li>
            ))}
          </ul>
        </nav>

        {hotelRegions.map((r) => {
          const photo = hotelPhotos[r.id];
          return (
            <section key={r.id} id={r.id} aria-labelledby={`${r.id}-baslik`} className="scroll-mt-28">
              <div className="relative isolate overflow-hidden rounded-3xl bg-navy text-white shadow-lg">
                {photo && <Image src={photo.src} alt={photo.alt} fill loading={r.id === hotelRegions[0].id ? "eager" : "lazy"} sizes="(min-width:1152px) 1152px, 100vw" className="-z-10 object-cover" />}
                <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/60 to-navy/10" />
                <div className="max-w-2xl p-6 sm:p-10 lg:py-14">
                  <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider ring-1 ring-white/30 backdrop-blur-md">{r.id === "kapadokya" ? <Mountain className="size-4" aria-hidden /> : <Waves className="size-4" aria-hidden />} {r.tag}</p>
                  <h2 id={`${r.id}-baslik`} className="mt-3 text-3xl font-extrabold drop-shadow sm:text-4xl">{r.title}</h2>
                  <p className="mt-3 text-base leading-relaxed text-white/90 sm:text-lg">{r.intro}</p>
                </div>
              </div>

              <ul aria-label={`${r.title} gezilecek yerler`} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {r.highlights.map((h) => (
                  <li key={h.title} className="flex gap-3 rounded-2xl bg-slate-50 p-4 ring-1 ring-black/5">
                    <MapPin className="mt-0.5 size-5 shrink-0 text-sky-600" aria-hidden />
                    <span><b className="block text-sm text-navy">{h.title}</b><span className="text-sm text-slate-600">{h.text}</span></span>
                  </li>
                ))}
              </ul>

              <h3 className="mt-10 text-xl font-bold text-navy">{r.title} Seçenekleri</h3>
              <ul className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {r.hotels.map((h) => (
                  <li key={h.name} className="flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
                    {h.photo ? (
                      <div className="relative aspect-[3/2] w-full bg-slate-100">
                        <Image src={h.photo.src} alt={h.photo.alt} fill sizes="(min-width:1024px) 360px, (min-width:768px) 50vw, 100vw" className="object-cover" />
                        {h.stars && <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-navy shadow" aria-label={`${h.stars} yıldızlı`}>
                          {h.stars} <Star className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />
                        </span>}
                      </div>
                    ) : (
                      <div className="flex aspect-[3/2] items-center justify-center bg-slate-100 text-navy/40"><HotelIcon className="size-12" aria-hidden /></div>
                    )}
                    <div className="flex flex-1 flex-col p-5">
                      {h.sample && <span className="mb-2 w-fit rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">Örnek</span>}
                      <h4 className="text-lg font-bold text-navy">{h.name}</h4>
                      {h.stars && <p className="mt-1 flex items-center gap-1" role="img" aria-label={`${h.stars} yıldızlı`}>
                        {Array.from({ length: h.stars }, (_, i) => <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden />)}
                      </p>}
                      {h.description && <p className="mt-3 text-sm leading-relaxed text-slate-700">{h.description}</p>}
                      <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><MapPin className="size-4 shrink-0" aria-hidden /> {h.area}</p>
                      {h.board && <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><Utensils className="size-4 shrink-0" aria-hidden /> {h.board}</p>}
                      <ul className="mt-3 flex flex-wrap gap-2">
                        {h.features.map((f) => <li key={f} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{f}</li>)}
                      </ul>
                      {h.note && <p className="mt-3 text-xs text-slate-500">{h.note}</p>}
                      <a href={wa(`Merhaba, ${r.title} bölümündeki "${h.name}" hakkında bilgi ve fiyat almak istiyorum.`)} target="_blank" rel="noopener noreferrer"
                        className="mt-5 inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-action px-5 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> Bilgi ve Fiyat Al</a>
                      {h.photo && (
                        <p className="mt-3 text-[11px] text-slate-400">Fotoğraf: <a href={h.photo.credit.url} target="_blank" rel="noopener noreferrer" className="underline">{h.photo.credit.author}, {h.photo.credit.license}</a></p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm text-slate-500">Yıldız ve olanaklar genel rezervasyon kaynaklarına göredir ve değişebilir; güncel bilgi, fiyat ve müsaitlik için WhatsApp üzerinden bize ulaşın.{r.photoCredit && <> Bölge fotoğrafı: <a href={r.photoCredit.url} target="_blank" rel="noopener noreferrer" className="underline">{r.photoCredit.author}, {r.photoCredit.license}</a>.</>} Fotoğraflar kırpılmıştır.</p>
            </section>
          );
        })}

        <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-8 text-center shadow-sm">
          <BedDouble className="mx-auto size-10 text-navy" aria-hidden />
          <h2 className="mt-4 text-xl font-bold text-navy">Başka bir bölgede otel mi arıyorsunuz?</h2>
          <p className="mt-2 text-sm text-slate-600">Yeni bölgeler ve otellerimiz bu sayfaya eklenecek. Konaklama hakkında bilgi almak için bize ulaşabilirsiniz.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={info.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> WhatsApp ile Sorun</a>
            <a href={`tel:${info.telefon.replace(/\s/g, "")}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-navy px-6 text-sm font-bold text-navy hover:bg-navy hover:text-white"><Phone className="size-4" aria-hidden /> {info.telefon}</a>
          </div>
        </div>
      </div>
    </>
  );
}
