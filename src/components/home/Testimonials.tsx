import { Star } from "lucide-react";
import { latestReviews } from "@/lib/content-store";
import { getTourBySlug } from "@/lib/tour-store";
import { ReviewCarousel, type ReviewItem } from "./ReviewCarousel";

const GOOGLE_YORUM_URL = "https://g.page/r/CY18n7ysSP-NEAE/review";

// ÖRNEK İÇERİK — gerçek (onaylı) yorumlar önce gösterilir; örnekler kartta "Örnek yorum" diye etiketlenir.
const samples = [
  { name: "Ayşe K.", tour: "Kapadokya Turu", rating: 5, text: "Rehberimiz çok ilgiliydi, program tam zamanında işledi. Balon turu unutulmazdı." },
  { name: "Mehmet D.", tour: "Doğu Karadeniz Turu", rating: 5, text: "Ayder ve Uzungöl harikaydı. Otel ve transferler beklentimizin üstündeydi." },
  { name: "Elif S.", tour: "GAP Turu", rating: 5, text: "Mardin ve Göbeklitepe için doğru tercihti. Sözleşme ve fiyat şeffaftı." },
  { name: "Hasan T.", tour: "Safranbolu-Amasra Turu", rating: 5, text: "Günübirlik olmasına rağmen hiç yorulmadık; mola yerleri ve zamanlama çok iyi ayarlanmıştı." },
  { name: "Zeynep A.", tour: "Bursa - Çanakkale Turu", rating: 5, text: "Şehitlik gezisinde rehberin anlatımı hepimizi duygulandırdı. Otobüs temiz ve konforluydu." },
  { name: "Murat Y.", tour: "Batum & Doğu Karadeniz Turu", rating: 4, text: "Sınır geçişinde her şey önceden anlatıldığı için sorun yaşamadık. Tekrar katılırız." },
];

export function Testimonials() {
  const real: ReviewItem[] = latestReviews(12).map((r) => ({ key: `r${r.id}`, name: r.name, tour: getTourBySlug(r.tour_slug)?.title ?? "", rating: r.rating, text: r.body, verified: true }));
  const items: ReviewItem[] = [...real, ...samples.map((s, i) => ({ ...s, key: `s${i}`, verified: false }))];

  return (
    <section aria-labelledby="yorumlar">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-sky-600">Misafir deneyimleri</p>
          <h2 id="yorumlar" className="mt-1 text-2xl font-extrabold text-navy sm:text-3xl">Misafirlerimiz Ne Diyor?</h2>
          <p className="mt-1 text-sm text-slate-500">Bizimle yola çıkan misafirlerimizin tur sonrası paylaştığı deneyimler.</p>
        </div>
        <a href={GOOGLE_YORUM_URL} target="_blank" rel="noopener noreferrer"
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-white px-5 text-sm font-bold text-navy shadow-sm ring-1 ring-slate-200 transition hover:shadow-md hover:ring-navy/30 sm:self-auto">
          <Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /> Google&apos;da Yorum Yap
        </a>
      </div>
      <ReviewCarousel items={items} />
    </section>
  );
}
