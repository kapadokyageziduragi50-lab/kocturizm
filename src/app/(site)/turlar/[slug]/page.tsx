import type { Metadata } from "next";
import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle, Bus, Heart, Route, CarFront, Fish, Motorbike, ExternalLink, Check, Clock, Hotel, MapPin, Sailboat, ShieldCheck, Star, Users, Waves, X } from "lucide-react";
import { categories, cancellationTiers, dayTripTiers, isDayTrip } from "@/data/tours";
import { getRelatedTours, getTourBySlug, allSlugs } from "@/lib/tour-store";
import { seatsMap } from "@/lib/seats";
import { getCompany, waUrlOf } from "@/lib/site-settings";
import { TrackView } from "@/components/tours/TrackView";
import { Gallery } from "@/components/tours/Gallery";
import { TourActions } from "@/components/tours/TourActions";
import { SectionNav } from "@/components/tours/SectionNav";
import { DepartureTable } from "@/components/tours/DepartureTable";
import { ShareButtons } from "@/components/tours/ShareButtons";
import { RealReviews } from "@/components/tours/RealReviews";
import { TourReviews, TourInfoAndFaq } from "@/components/tours/TourExtras";
import { durationLabel, hasPrice, tourPrice } from "@/lib/format";
import { TransportBadge } from "@/components/shared/TransportBadge";
import { TursabBadge } from "@/components/shared/TursabBadge";
import { BookingPanel } from "@/components/tours/BookingPanel";
import { RentalQuote } from "@/components/tours/RentalQuote";
import { TourInquiry } from "@/components/tours/TourInquiry";
import { isRental } from "@/data/tours";
import { waLink } from "@/lib/wa";
import { TourCard } from "@/components/tours/TourCard";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";
import { RevealGroup } from "@/components/shared/RevealGroup";
import { getTourPhotos } from "@/data/tour-images";
import { ExtraPackage } from "@/components/tours/ExtraPackage";
import { SendProgram } from "@/components/tours/SendProgram";

export const dynamic = "force-dynamic"; // kalan kontenjan veritabanından okunur
export function generateStaticParams() {
  return allSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/turlar/[slug]">): Promise<Metadata> {
  const tour = getTourBySlug((await params).slug);
  if (!tour) return {};
  const title = tour.seoTitle ?? tour.title;
  const description = tour.seoDescription ?? tour.summary;
  const cover = getTourPhotos(tour.slug, tour.category, tour.photos, tour.title)[0];
  const url = `/turlar/${tour.slug}`;
  return {
    title: tour.seoTitle ? { absolute: tour.seoTitle } : title, description,
    ...(tour.seoKeywords?.length ? { keywords: tour.seoKeywords } : {}),
    alternates: { canonical: url },
    openGraph: { type: "website", locale: "tr_TR", url, title, description, ...(cover ? { images: [{ url: cover.src, alt: cover.alt }] } : {}) },
    twitter: { card: "summary_large_image", title, description },
  };
}

const h2 = "mb-4 text-xl font-extrabold text-navy";

export default async function TourDetail({ params }: PageProps<"/turlar/[slug]">) {
  const tour = getTourBySlug((await params).slug);
  if (!tour) notFound();
  const rental = isRental(tour);
  const ask = !rental && (!hasPrice(tour) || tour.departures.length === 0); // fiyatı veya tarihi girilmemiş tur: rezervasyon yerine bilgi alma kutusu
  // "23.30 – Yer" biçiminde saatli biniş noktaları varsa ayrı bölüm gösterilir
  const timedPoints = (tour.boardingPoints ?? []).flatMap((b) => { const m = /^(\d{1,2}[.:]\d{2})\s*[–-]\s*(.+)$/.exec(b); return m ? [{ time: m[1], place: m[2] }] : []; });
  const cat = categories.find((c) => c.id === tour.category)!;
  const related = getRelatedTours(tour);
  const seats = seatsMap(tour);

  const jsonLd = {
    "@context": "https://schema.org", "@type": "TouristTrip", name: tour.seoTitle ?? tour.title, description: tour.seoDescription ?? tour.summary,
    url: `${(process.env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/$/, "")}/turlar/${tour.slug}`,
    ...(getTourPhotos(tour.slug, tour.category, tour.photos)[0] ? { image: getTourPhotos(tour.slug, tour.category, tour.photos)[0].src } : {}),
    provider: { "@type": "TravelAgency", name: getCompany().agencyName },
    touristType: "Paket tur", itinerary: tour.itinerary.map((d) => ({ "@type": "TouristDestination", name: d.title })),
    ...(!hasPrice(tour) ? {} : { offers: { "@type": "Offer", priceCurrency: "TRY", price: tour.price, availability: "https://schema.org/InStock" } }),
    ...(!rental && tour.reviewCount > 0 ? { aggregateRating: { "@type": "AggregateRating", ratingValue: tour.rating, reviewCount: tour.reviewCount } } : {}),
  };
  const pink = tour.importantNoticeTone === "pink";
  const noticeBox = tour.importantNotice && tour.importantNotice.length > 0 ? (pink ? (
            <section id="onemli-bilgilendirme" aria-labelledby="onemli-b" className="scroll-mt-44">
              <div className="overflow-hidden rounded-2xl border-2 border-pink-300 bg-gradient-to-br from-pink-50 via-rose-50 to-white shadow-md">
                <div className="flex items-center gap-3 bg-gradient-to-r from-pink-500 to-rose-500 px-5 py-3 text-white">
                  <Heart className="size-6 shrink-0 animate-pulse fill-white" aria-hidden />
                  <h2 id="onemli-b" className="text-lg font-extrabold tracking-wide">{tour.importantNoticeTitle ?? "Tur Hakkında"}</h2>
                </div>
                <ul className="space-y-3 p-5 text-base leading-relaxed text-slate-800">
                  {tour.importantNotice.map((t) => (
                    <li key={t} className="flex gap-3"><Heart className="mt-1 size-4 shrink-0 fill-pink-500 text-pink-500" aria-hidden /><span className="font-semibold">{t}</span></li>
                  ))}
                </ul>
              </div>
            </section>
  ) : (
            <section id="onemli-bilgilendirme" aria-labelledby="onemli-b" className="scroll-mt-44">
              <div className={cn("overflow-hidden rounded-2xl border-2 shadow-md", tour.importantNoticeTone === "orange" ? "border-action bg-action/10" : "border-amber-400 bg-amber-50")}>
                <div className={cn("flex items-center gap-3 px-5 py-3", tour.importantNoticeTone === "orange" ? "bg-action text-white" : "bg-amber-400 text-amber-950")}>
                  <AlertTriangle className={cn("size-6 shrink-0", tour.importantNoticeTone === "orange" && "animate-pulse")} aria-hidden />
                  <h2 id="onemli-b" className="text-lg font-extrabold uppercase tracking-wide">{tour.importantNoticeTitle ?? "Tur Hakkında Önemli Bilgilendirme"}</h2>
                </div>
                {tour.importantNoticeIcons && tour.importantNoticeIcons.length > 0 && (
                  <div className="flex flex-wrap justify-center gap-4 px-5 pt-5 sm:justify-start">
                    {tour.importantNoticeIcons.map((k) => {
                      const I = k === "plaj" ? Waves : Sailboat;
                      return (
                        <span key={k} className="flex flex-col items-center gap-1.5">
                          <span className="inline-flex size-16 items-center justify-center rounded-full bg-action text-white shadow-lg ring-4 ring-action/20"><I className="size-8" aria-hidden /></span>
                          <span className="text-xs font-extrabold uppercase tracking-wide text-action-dark">{k === "plaj" ? "Plajda Deniz Keyfi" : "Tekne Turu"}</span>
                        </span>
                      );
                    })}
                  </div>
                )}
                <ul className={cn("space-y-3 p-5 text-sm leading-relaxed", tour.importantNoticeTone === "orange" ? "text-slate-900" : "text-amber-950")}>
                  {tour.importantNotice.map((t) => (
                    <li key={t} className="flex gap-3"><span className={cn("mt-1.5 size-2 shrink-0 rounded-full", tour.importantNoticeTone === "orange" ? "bg-action" : "bg-amber-500")} aria-hidden /><span className={tour.importantNoticeTone === "orange" ? "text-base font-bold" : "font-semibold"}>{t}</span></li>
                  ))}
                </ul>
              </div>
            </section>
  )) : null;
  const boardingBox = timedPoints.length > 0 && (
            <section id="hareket-noktalari" aria-labelledby="hareket-b" className="scroll-mt-44">
              <h2 id="hareket-b" className={h2}>{tour.boardingTitle ?? "Tur Hareket Noktaları"}</h2>
              <div className="overflow-hidden rounded-2xl border border-navy/15 bg-gradient-to-br from-navy to-navy/90 p-5 text-white shadow-md sm:p-6">
                {!tour.hideBoardingIntro && <p className="mb-4 flex items-center gap-2 text-sm text-white/80"><Bus className="size-4" aria-hidden /> Aracımız aşağıdaki nokta ve saatlerde sizleri bekleyecektir.</p>}
                <ol className="grid gap-3 sm:grid-cols-2">
                  {timedPoints.map((p, i) => (
                    <li key={p.place} className="flex items-center gap-4 rounded-xl bg-white/10 p-4 ring-1 ring-white/15">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-sm font-extrabold text-navy">{i + 1}</span>
                      <div className="min-w-0">
                        <p className="flex items-center gap-1.5 text-2xl font-extrabold leading-none tabular-nums"><Clock className="size-5 text-white/70" aria-hidden />{p.time}</p>
                        <p className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-white/90"><MapPin className="size-4 shrink-0" aria-hidden />{p.place}</p>
                        {tour.boardingLinks?.[p.place] && <a href={tour.boardingLinks[p.place]} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-white px-3 text-xs font-bold text-navy hover:bg-white/90">Konumu aç <ExternalLink className="size-3.5" aria-hidden /><span className="sr-only"> (yeni sekmede haritada açılır)</span></a>}
                      </div>
                    </li>
                  ))}
                </ol>
                {tour.boardingNote && <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-400 px-4 py-3 text-sm font-bold text-amber-950"><AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden />{tour.boardingNote}</p>}
              </div>
            </section>
          );
  const highlightsBox = (tour.highlights.length > 0 && <section id="one-cikanlar" aria-labelledby="one-cikanlar-b" className="scroll-mt-44">
            <h2 id="one-cikanlar-b" className={h2}>{tour.highlightsTitle ?? "Tur Öne Çıkanlar"}</h2>
            <ul className="grid gap-2 sm:grid-cols-2">
              {tour.highlights.map((h) => <li key={h} className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-3 text-sm">{tour.highlightIcon === "pin" ? <MapPin className="size-4 shrink-0 text-navy" aria-hidden /> : <Check className="size-4 shrink-0 text-emerald-600" aria-hidden />} {h}</li>)}
            </ul>
          </section>);
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 pb-28 lg:pb-10">
      <TrackView slug={tour.slug} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <nav aria-label="Konum" className="mb-4 text-sm text-slate-500">
        <Link href="/" className="hover:underline">Ana Sayfa</Link> / <Link href={`/turlar?kategori=${cat.id}`} className="hover:underline">{cat.name}</Link> / <span className="text-slate-800">{tour.destination}</span>
      </nav>
      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0 space-y-10">
          <div>
            <div className="relative">
              <Gallery tour={tour} />
              <TourActions slug={tour.slug} title={tour.title} className="right-3 top-3" hideCompare={rental} />
            </div>
            {!rental && <div className="mt-5 flex flex-wrap items-center gap-2">
              <TransportBadge transport={tour.transport} />
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"><Clock className="size-3.5" aria-hidden /> {durationLabel(tour.nights, tour.days, tour.durationText)}</span>
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"><MapPin className="size-3.5" aria-hidden /> {tour.departureCity} çıkışlı</span>
              {!rental && tour.reviewCount > 0 && <span className="inline-flex items-center gap-1 text-sm"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /> <strong>{tour.rating}</strong> <span className="text-slate-500">({tour.reviewCount} değerlendirme)</span></span>}
            </div>}
            <h1 className="tour-title mt-3 text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              {tour.title.split(" ").map((word, i) => <Fragment key={i}>{i > 0 && " "}<span className="title-word" style={{ "--i": i } as React.CSSProperties}>{word}</span></Fragment>)}
            </h1>
            <span className="tour-title-line" aria-hidden />
            {tour.tourCode && <p className="mt-1 text-sm font-semibold text-slate-500">Tur Kodu: <span className="font-mono text-navy">{tour.tourCode}</span></p>}
            <p className="mt-3 text-slate-600">{tour.summary}</p>
            <div className="mt-4"><ShareButtons title={tour.title} whatsappUrl={rental ? waLink(getCompany().kiralamaTelefon) : waUrlOf(getCompany())} telefon={rental ? getCompany().kiralamaTelefon : getCompany().whatsapp} /></div>
          </div>
          <SectionNav hide={[...(rental ? ["tarihler", "yorumlar", "sozlesme", "sss"] : [...(tour.hideContract ? ["sozlesme"] : []), ...(tour.hideFaq ? ["sss"] : [])]), ...(tour.highlights.length ? [] : ["one-cikanlar"])]} extra={tour.extraInfo && !tour.extraInfo.priceBox ? { id: "ozel-kurallar", label: tour.extraInfo.navLabel ?? "Önemli Kurallar" } : undefined} />

          {!tour.importantNoticeAfterDates && noticeBox}
          {!tour.boardingAfterProgram && boardingBox}

          <section id="program" aria-labelledby="program-b" className="scroll-mt-44">
            <h2 id="program-b" className={h2}>{tour.programTitle ?? "Gün Gün Tur Programı"}</h2>
            <ol className="space-y-4 border-l-2 border-navy/15 pl-6">
              {tour.itinerary.map((d) => (
                <li key={d.day} className="relative rounded-xl border bg-white p-4 shadow-sm">
                  <span className="absolute -left-[39px] top-4 inline-flex size-7 items-center justify-center rounded-full bg-navy text-xs font-bold text-white">{d.day}</span>
                  <h3 className="font-bold text-navy">{d.day}. Gün: {d.title}</h3>
                  <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{d.description.split(/(^Ekstra Tur\b.*$|^.*DAHİL!$|^\((?:Atv|Buggy|Dalış)\s.*\)$)/im).map((part, i) => {
                    if (i % 2 === 0) return part;
                    if (!part.startsWith("(")) return <strong key={i} className="font-semibold text-navy">{part}</strong>;
                    const Icon = /^\(buggy/i.test(part) ? CarFront : /^\(dalış/i.test(part) ? Fish : Motorbike;
                    return <span key={i} className="inline-flex items-center gap-2 rounded-lg bg-action/10 px-3 py-1.5 font-semibold text-slate-800 ring-1 ring-action/25"><Icon className="size-4 shrink-0 text-action" aria-hidden />{part.slice(1, -1)}</span>;
                  })}</p>
                </li>
              ))}
            </ol>
            {tour.routeStops && tour.routeStops.length >= 2 && (
              <div className="mt-4 overflow-hidden rounded-xl border-2 border-navy/15 bg-white shadow-sm">
                <iframe title={`${tour.title} güzergâh haritası`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-64 w-full sm:h-72"
                  src={`https://www.google.com/maps?output=embed&hl=tr&saddr=${encodeURIComponent(tour.routeStops[0])}&daddr=${tour.routeStops.slice(1).map(encodeURIComponent).join("+to:")}`} />
                <p className="border-t px-4 py-2 text-xs text-slate-600">{tour.routeStops.join(" → ")}</p>
              </div>
            )}
            {tour.routeUrl && /^https:\/\/(maps\.app\.goo\.gl|(www\.)?google\.[a-z.]+\/maps)\//.test(tour.routeUrl) && (
              <a href={tour.routeUrl} target="_blank" rel="noopener noreferrer" className="mt-4 flex min-h-12 items-center gap-3 rounded-xl border-2 border-navy/15 bg-white p-4 text-sm font-bold text-navy shadow-sm hover:border-navy/40 hover:bg-slate-50">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-navy text-white"><Route className="size-5" aria-hidden /></span>
                <span className="flex-1"><span className="block">Tur Güzergâhını Haritada Gör</span><span className="block text-xs font-medium text-slate-600">Google Haritalar’da açılır</span></span>
                <ExternalLink className="size-4 shrink-0" aria-hidden />
              </a>
            )}
            {tour.programNote && (
              <p className="mt-4 flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50 p-4 text-sm font-semibold text-sky-900"><Bus className="size-5 shrink-0 text-sky-600" aria-hidden />{tour.programNote}</p>
            )}
          </section>

          {highlightsBox}
          {tour.boardingAfterProgram && boardingBox}
          {tour.extraPackage && <ExtraPackage pkg={tour.extraPackage} />}
          {!rental && <SendProgram slug={tour.slug} />}

          <section id="dahil" aria-labelledby="dahil-b" className="scroll-mt-44">
          <RevealGroup threshold={0} className="grid items-start gap-4 md:grid-cols-2">
            {[
              { title: "Fiyata Dahil Olanlar", items: tour.included, Icon: Check, head: "from-navy-light to-navy", chip: "bg-navy/10 text-navy", card: "border-navy/15", id: "dahil-b" },
              { title: "Fiyata Dahil Olmayanlar", items: tour.excluded, Icon: X, head: "from-orange-400 to-action-dark", chip: "bg-orange-100 text-action-dark", card: "border-orange-200/80", id: "haric-b" },
            ].map(({ title, items, Icon, head, chip, card, id }) => (
              <div key={id} className={cn("overflow-hidden rounded-3xl border bg-white shadow-sm", "rv-quick", card)}>
                <div className={cn("flex items-center gap-3 bg-gradient-to-r px-5 py-4 text-white", head)}>
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30"><Icon className="size-5 stroke-[3]" aria-hidden /></span>
                  <h2 id={id} className="flex-1 text-base font-extrabold leading-tight sm:text-lg">{title}</h2>
                </div>
                <ul className="divide-y divide-slate-100 px-5 py-1 text-sm">
                  {items.map((x) => (
                    <li key={x} className="flex items-start gap-3 py-3">
                      <span className={cn("mt-px inline-flex size-6 shrink-0 items-center justify-center rounded-full", chip)}><Icon className="size-3.5 stroke-[3]" aria-hidden /></span>
                      <span className="leading-relaxed text-slate-700">{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </RevealGroup>
          </section>

          {!rental && !tour.hideLodging && <section aria-labelledby="konaklama" className={cn("grid gap-4", !tour.hideCapacity && !tour.hotel.includes("\n") && "md:grid-cols-[1.4fr_1fr]")}>
            <div className="rounded-3xl border border-navy/15 bg-gradient-to-br from-white to-navy/5 p-5 shadow-sm">
              <h2 id="konaklama" className="flex items-center gap-3 text-lg font-extrabold text-navy"><span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-navy-light to-navy text-white shadow-md"><Hotel className="size-5" aria-hidden /></span>{tour.lodgingTitle ?? "Konaklama"}</h2>
              {!tour.hideHotelText && (tour.hotel.includes("\n") ? (
                <div className="mt-4 text-sm text-slate-700">
                  {tour.hotel.split("\n").filter(Boolean).map((l, i) => l.endsWith(":") ? <p key={i} className="mb-3 font-semibold">{l}</p> : (
                    <p key={i} className="mb-2 flex items-center gap-3 rounded-xl border bg-white px-4 py-3 font-bold text-navy"><Hotel className="size-4 shrink-0 text-navy/60" aria-hidden />{l}</p>
                  ))}
                </div>
              ) : <p className="mt-4 text-sm font-medium leading-relaxed text-slate-700">{tour.hotel}</p>)}
            </div>
            {!tour.hideCapacity && <div className="rounded-3xl border border-orange-200/80 bg-gradient-to-br from-white to-orange-50 p-5 shadow-sm">
              <h3 className="flex items-center gap-3 text-lg font-extrabold text-navy"><span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-action-dark text-white shadow-md"><Users className="size-5" aria-hidden /></span>Kontenjan</h3>
              <dl className="mt-4 grid grid-cols-2 gap-3 text-center">
                {([["Asgari", tour.minPeople], ["Azami", tour.maxPeople]] as const).map(([label, n]) => (
                  <div key={label} className="flex flex-col-reverse rounded-2xl bg-white px-3 py-2 ring-1 ring-orange-200/80">
                    <dt className="text-xs font-semibold text-slate-600">{label} kişi</dt>
                    <dd className="text-2xl font-extrabold text-action-dark">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>}
          </section>}

          {!rental && <section id="tarihler" aria-labelledby="tarihler-b" className="scroll-mt-44">
            <h2 id="tarihler-b" className={h2}>Hareket Tarihleri ve Kontenjan</h2>
            {tour.departures.length > 0 ? <DepartureTable tour={tour} seats={seats} /> : <p className="rounded-xl border bg-white p-4 text-sm text-slate-700">Hareket tarihleri için bizi arayın veya WhatsApp&apos;tan yazın.</p>}
          </section>}
          {tour.importantNoticeAfterDates && noticeBox}

          {!rental && !tour.hideContract && <section id="sozlesme" aria-labelledby="sozlesme-b" className="scroll-mt-44 rounded-2xl border-2 border-navy/15 bg-slate-50 p-5">
            <h2 id="sozlesme-b" className="mb-3 flex items-center gap-2 text-lg font-extrabold text-navy"><ShieldCheck className="size-5" aria-hidden /> Paket Tur Sözleşmesi ve Ön Bilgilendirme</h2>
            <p className="mb-3 text-sm text-slate-700">Bu tur, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Paket Tur Sözleşmeleri Yönetmeliği kapsamında düzenlenir. Rezervasyon öncesinde sözleşme ve ön bilgilendirme formu onayınıza sunulur.</p>
            <h3 className="font-bold text-navy">İptal ve İade Koşulları</h3>
            <div className="mb-3 mt-1 space-y-2 text-sm text-slate-700">{tour.cancellationPolicy.split("\n\n").map((para, i) => <p key={i}>{para}</p>)}</div>
            <table className="mb-4 w-full max-w-md overflow-hidden rounded-lg border bg-white text-sm"><caption className="sr-only">Kademeli iade tablosu</caption><thead className="bg-slate-100 text-left text-xs uppercase text-slate-500"><tr><th className="p-2">Hareketten önce</th><th className="p-2">İade</th></tr></thead><tbody className="divide-y">{(tour.cancellationTiers ?? (isDayTrip(tour) ? dayTripTiers : cancellationTiers)).map((t) => <tr key={t.range}><td className="p-2">{t.range}</td><td className="p-2 font-semibold text-navy">{t.refund}</td></tr>)}</tbody></table>
            <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700">
              <li>Fiyatlar KDV dahildir; fiyata dahil olmayan hizmetler yukarıda ayrıca belirtilmiştir.</li>
              <li>Asgari katılımcı sayısı {tour.minPeople} kişidir. Bu sayıya ulaşılamazsa tur iptali en geç {tour.cancelNoticeDays ?? 20} gün önce bildirilir ve ödemeniz iade edilir.</li>
              <li>Program; hava, yol ve resmi kurum koşullarına göre sırası değiştirilerek uygulanabilir.</li>
            </ul>
            <Link href="/bilgilendirme/paket-tur-sozlesmesi" className="mt-3 inline-flex min-h-11 items-center text-sm font-bold text-navy underline">Sözleşme metninin tamamını okuyun</Link>
            <div className="mt-2"><TursabBadge /></div>
          </section>}

          {!rental && <RealReviews slug={tour.slug} />}
          {!rental && <TourReviews tour={tour} />}
          <TourInfoAndFaq tour={tour} hideInfo={rental} />
        </div>

        <aside className="lg:sticky lg:top-32 lg:h-fit"><div className="hidden lg:block">{rental ? <RentalQuote tour={tour} telefon={getCompany().kiralamaTelefon} id="teklif-masaustu" /> : ask ? <TourInquiry tour={tour} telefon={getCompany().telefon} whatsappUrl={waUrlOf(getCompany())} id="bilgi-masaustu" /> : <BookingPanel tour={tour} seats={seats} instagram={getCompany().instagram} facebook={getCompany().facebook} anchorId="rezervasyon-masaustu" />}</div></aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14" aria-labelledby="benzer">
          <h2 id="benzer" className={h2}>{rental ? "Diğer Otobüsler" : "Benzer Turlar"}</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{related.map((t) => <TourCard key={t.slug} tour={t} />)}</div>
        </section>
      )}

      {/* Mobil: rezervasyon formu + sabit alt çubuk */}
      <div className="mt-10 lg:hidden">{rental ? <RentalQuote tour={tour} telefon={getCompany().kiralamaTelefon} /> : ask ? <TourInquiry tour={tour} telefon={getCompany().telefon} whatsappUrl={waUrlOf(getCompany())} /> : <BookingPanel tour={tour} seats={seats} instagram={getCompany().instagram} facebook={getCompany().facebook} />}</div>
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 border-t bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,.08)] lg:hidden">
        <div>{!rental && hasPrice(tour) && <p className="text-[11px] text-slate-500">{tour.priceFrom ? "başlayan fiyatlarla, " : ""}{tour.priceUnit ?? "kişi başı"}</p>}<p className="text-xl font-extrabold text-action">{tourPrice(tour)}</p></div>
        <a href={rental ? "#teklif" : ask ? "#bilgi" : "#rezervasyon"} className={cn(actionButton, "px-8")}>{rental ? "Teklif Al" : ask ? "Bilgi Al" : "Rezervasyon Yap"}</a>
      </div>
    </div>
  );
}
