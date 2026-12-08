import { Star } from "lucide-react";

// ÖRNEK İÇERİK — yayından önce gerçek müşteri yorumlarıyla değiştirilmelidir.
const reviews = [
  { name: "Ayşe K.", tour: "Kapadokya Turu", text: "Rehberimiz çok ilgiliydi, program tam zamanında işledi. Balon turu unutulmazdı." },
  { name: "Mehmet D.", tour: "Doğu Karadeniz Turu", text: "Ayder ve Uzungöl harikaydı. Otel ve transferler beklentimizin üstündeydi." },
  { name: "Elif S.", tour: "GAP Turu", text: "Mardin ve Göbeklitepe için doğru tercihti. Sözleşme ve fiyat şeffaftı." },
];

export function Testimonials() {
  return (
    <section aria-labelledby="yorumlar">
      <h2 id="yorumlar" className="mb-5 text-2xl font-extrabold text-navy">Misafirlerimiz Ne Diyor?</h2>
      <div className="grid gap-4 md:grid-cols-3">
        {reviews.map((r) => (
          <figure key={r.name} className="rounded-2xl border bg-white p-5 shadow-sm">
            <div className="mb-2 flex" aria-label="5 yıldız">{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden />)}</div>
            <blockquote className="text-sm text-slate-700">“{r.text}”</blockquote>
            <figcaption className="mt-3 text-sm"><strong className="text-navy">{r.name}</strong> <span className="text-slate-500">· {r.tour}</span></figcaption>
          </figure>
        ))}
      </div>
      <p className="mt-3 text-xs text-slate-400">Örnek yorumlardır; yayın öncesinde gerçek müşteri yorumlarıyla değiştirilecektir.</p>
    </section>
  );
}
