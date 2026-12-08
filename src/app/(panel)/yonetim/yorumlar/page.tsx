import type { Metadata } from "next";
import { Card, PageTitle } from "@/components/admin/ui";
import { requirePerm } from "@/lib/auth";
import { all } from "@/lib/db";
import type { Review } from "@/lib/content-store";
import { moderateReview } from "@/lib/review-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yorumlar", robots: { index: false, follow: false } };
const stat: Record<string, string> = { bekliyor: "Onay bekliyor", yayinda: "Yayında", red: "Reddedildi" };

export default async function ReviewsAdminPage({ searchParams }: PageProps<"/yonetim/yorumlar">) {
  await requirePerm("icerik");
  const sp = await searchParams;
  const rows = all<Review>("SELECT * FROM reviews ORDER BY CASE status WHEN 'bekliyor' THEN 0 ELSE 1 END, id DESC LIMIT 300");
  const btn = "h-10 rounded-lg border px-3 text-sm font-semibold";
  return (
    <>
      <PageTitle title="Müşteri Yorumları" sub="Yalnızca tamamlanmış rezervasyonlardan gelir; onaylananlar tur sayfasında görünür" />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Güncellendi.</p>}
      <Card><ul className="divide-y">{rows.length === 0 && <li className="p-8 text-center text-slate-500">Yorum yok.</li>}
        {rows.map((r) => (
          <li key={r.id} className="space-y-2 p-4 text-sm">
            <div className="flex flex-wrap justify-between gap-2"><p className="font-bold text-navy">{r.name} · {"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)} · {r.tour_slug}</p><span className="text-slate-500">{stat[r.status]} · {r.code}</span></div>
            <p className="whitespace-pre-line text-slate-700">{r.body}</p>
            <form action={moderateReview} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={r.id} />
              {r.status !== "yayinda" && <button name="act" value="yayinla" className={`${btn} text-emerald-700`}>Yayınla</button>}
              {r.status !== "red" && <button name="act" value="reddet" className={btn}>Reddet</button>}
              <button name="act" value="sil" className={`${btn} border-rose-200 text-rose-700`}>Sil</button></form>
          </li>))}</ul></Card>
    </>
  );
}
