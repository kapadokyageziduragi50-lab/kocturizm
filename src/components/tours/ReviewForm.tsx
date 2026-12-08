import { submitReview } from "@/lib/review-actions";

const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";

/** Hareketi geçmiş rezervasyon için yorum formu (rezervasyon sayfasında). */
export function ReviewForm({ code, state, message }: { code: string; state?: string; message?: string }) {
  if (state === "ok") return <section id="yorum" className="mt-6 rounded-2xl border bg-emerald-50 p-5 text-sm font-semibold text-emerald-800" role="status">Teşekkürler! Yorumunuz onaylandıktan sonra tur sayfasında yayınlanacak.</section>;
  return (
    <section id="yorum" className="mt-6 rounded-2xl border bg-white p-5 print:hidden">
      <h2 className="text-lg font-extrabold text-navy">Turu değerlendirin</h2>
      {state === "hata" && <p role="alert" className="mt-2 rounded-lg bg-rose-50 p-3 text-sm font-semibold text-rose-700">{message}</p>}
      <form action={submitReview} className="mt-3 space-y-3">
        <input type="hidden" name="code" value={code} />
        <div><label htmlFor="rating" className={lab}>Puan</label><select id="rating" name="rating" required defaultValue="" className="h-11 w-full rounded-lg border bg-white px-3 text-sm"><option value="" disabled>Seçin</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} yıldız</option>)}</select></div>
        <div><label htmlFor="rbody" className={lab}>Yorumunuz</label><textarea id="rbody" name="body" required minLength={10} maxLength={800} rows={4} className="w-full rounded-lg border p-3 text-sm" /></div>
        <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Gönder</button>
      </form>
    </section>
  );
}
