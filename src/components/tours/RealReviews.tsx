import { Star } from "lucide-react";
import { reviewStats, tourReviews } from "@/lib/content-store";
import { formatDate } from "@/lib/format";

/** Gerçek (onaylanmış) müşteri yorumları; yoksa hiçbir şey göstermez. */
export function RealReviews({ slug }: { slug: string }) {
  const list = tourReviews(slug);
  if (!list.length) return null;
  const st = reviewStats(slug);
  return (
    <section aria-labelledby="gy" className="scroll-mt-44">
      <h2 id="gy" className="mb-1 text-xl font-extrabold text-navy">Doğrulanmış Misafir Yorumları</h2>
      <p className="mb-4 flex items-center gap-1 text-sm text-slate-600"><Star className="size-4 fill-amber-400 text-amber-400" aria-hidden /><strong>{st.avg.toFixed(1)}</strong> · {st.count} yorum (turu tamamlayan müşteriler)</p>
      <ul className="space-y-3">{list.map((r) => (
        <li key={r.id} className="rounded-xl border bg-white p-4 text-sm"><p className="font-bold text-navy">{r.name} <span className="font-normal text-amber-500">{"★".repeat(r.rating)}</span></p><p className="mt-1 whitespace-pre-line text-slate-700">{r.body}</p><p className="mt-1 text-xs text-slate-400">{formatDate(r.created_at.slice(0, 10))}</p></li>))}</ul>
    </section>
  );
}
