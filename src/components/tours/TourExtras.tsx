import { Backpack, ChevronDown, Star } from "lucide-react";
import { isRental, type Tour } from "@/data/tours";

// ÖRNEK İÇERİK — yayından önce gerçek müşteri yorumlarıyla değiştirilmelidir.
const sample = [
  { name: "Zeynep A.", text: "Program dolu dolu ve düzenliydi. Rehber ve şoför çok ilgiliydi." },
  { name: "Burak T.", text: "Fiyat/performans olarak çok iyi. Otel temiz ve konumu güzeldi." },
  { name: "Selin Y.", text: "Sözleşme ve dahil olan hizmetler baştan netti, sürpriz ücret çıkmadı." },
];

export function TourReviews({ tour }: { tour: Tour }) {
  return (
    <section id="yorumlar" aria-labelledby="yorumlar-b" className="scroll-mt-44">
      <h2 id="yorumlar-b" className="mb-1 text-xl font-extrabold text-navy">Misafir Yorumları</h2>
      <p className="mb-4 flex items-center gap-1 text-sm text-slate-600"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /><strong>{tour.rating}</strong> · {tour.reviewCount} değerlendirme</p>
      <div className="grid gap-3 md:grid-cols-3">
        {sample.map((r) => (
          <figure key={r.name} className="rounded-xl border bg-white p-4 text-sm">
            <div className="mb-2 flex" aria-label="5 yıldız">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3.5 fill-amber-400 text-amber-400" aria-hidden />)}</div>
            <blockquote className="text-slate-700">“{r.text}”</blockquote>
            <figcaption className="mt-2 font-semibold text-navy">{r.name}</figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-2 text-xs text-slate-400">Örnek yorumlardır; yayın öncesinde gerçek müşteri yorumlarıyla değiştirilecektir.</p>
    </section>
  );
}

export function TourInfoAndFaq({ tour, hideInfo = false }: { tour: Tour; hideInfo?: boolean }) {
  const rental = isRental(tour);
  const faqs = [
    ...(rental ? [] : [{ q: "Tura kimler katılabilir?", a: "Her yaştan misafir katılabilir. Sağlık durumunuzla ilgili kısıtlamalar için rezervasyon sırasında temsilcimize bilgi verin." }]),
    { q: "Ödemeyi nasıl yapabilirim?", a: "Rezervasyon talebinden sonra temsilcimiz sözleşmeyi ve ödeme seçeneklerini sizinle paylaşır." },
    { q: "Program değişebilir mi?", a: "Hava, yol ve resmi kurum koşulları nedeniyle durakların sırası değişebilir; içerik ve kalite korunur." },
    { q: "Minimum kişi sayısına ulaşılmazsa?", a: rental ? "Kişi sayısına uygun olarak otobüs ayarlanmaktadır." : `${tour.hideCapacity ? "Asgari katılımcı sayısına ulaşılamazsa" : `Asgari katılımcı sayısı ${tour.minPeople} kişidir. Ulaşılamazsa`} tur en geç ${tour.cancelNoticeDays ?? 20} gün önce bildirilerek iptal edilir, Acenta tarafından yapılan iptallerde ücretin tamamı iade edilir.` },
  ];
  return (
    <>
      {!hideInfo && <section aria-labelledby="onemli" className="rounded-2xl border bg-white p-5">
        <h2 id="onemli" className="mb-3 flex items-center gap-2 text-lg font-extrabold text-navy"><Backpack className="size-5" aria-hidden /> Önemli Bilgiler</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-sm text-slate-700">
          <li>{tour.documents ?? "Kimlik (T.C. kimlik kartı veya pasaport) yanınızda bulunmalıdır."}</li>
          <li>Rahat yürüyüş ayakkabısı ve mevsime uygun giysi önerilir.</li>
          <li>Buluşma noktası ve saati, hareketten önce SMS veya WhatsApp grubu üzerinden iletilir.</li>
          <li>Rehber tarafından yol, hava durumu ve önemli bilgilendirmeler WhatsApp üzerinden duyurulacaktır.</li>
          {!tour.hideBaggage && <li>{tour.transport === "otobus" ? "Otobüste kişi başı bir valiz ve bir el çantası hakkı vardır." : "Uçuş bagaj hakkı havayolu kurallarına tabidir."}</li>}
        </ul>
        {tour.extraInfo && !tour.extraInfo.priceBox && (
          <div id="ozel-kurallar" className="mt-4 scroll-mt-44 rounded-xl border border-rose-200 bg-rose-50 p-4">
            <h3 className="mb-2 font-extrabold uppercase tracking-wide text-rose-800">{tour.extraInfo.title}</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm font-medium text-slate-800">{tour.extraInfo.items.map((x) => <li key={x}>{x}</li>)}</ul>
            {tour.extraInfo.note && <p className="mt-3 text-sm font-semibold text-rose-800">{tour.extraInfo.note}</p>}
          </div>
        )}
      </section>}
      <section id="sss" aria-labelledby="sss-b" className="scroll-mt-44">
        <h2 id="sss-b" className="mb-4 text-xl font-extrabold text-navy">Sık Sorulan Sorular</h2>
        <div className="space-y-3">
          {faqs.map((f) => (
            <details key={f.q} className="group rounded-xl border bg-white px-5 py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 font-semibold text-navy">{f.q}<ChevronDown className="size-5 shrink-0 transition-transform group-open:rotate-180" aria-hidden /></summary>
              <p className="pb-4 text-sm text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
