import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { getAdmin, requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import { cancelDeparture } from "@/lib/admin-departure-cancel";
import { all } from "@/lib/db";
import { daysUntil, formatDate } from "@/lib/format";
import { seatsLeft } from "@/lib/seats";
import { getTours } from "@/lib/tour-store";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Operasyon", robots: { index: false, follow: false } };

export default async function OperationsPage({ searchParams }: PageProps<"/yonetim/operasyon">) {
  await requirePerm("operasyon");
  const canCancel = can((await getAdmin())?.role, "rezervasyon.yaz");
  const sp = await searchParams;
  const tours = getTours();
  const counts = all<{ tour_slug: string; departure: string; people: number; paid: number; res: number }>(
    "SELECT tour_slug, departure, SUM(people) AS people, SUM(CASE WHEN payment_status = 'odendi' THEN people ELSE 0 END) AS paid, COUNT(*) AS res FROM reservations WHERE status != 'iptal' GROUP BY tour_slug, departure");
  const rows = tours.flatMap((t) => t.departures.map((d) => {
    const c = counts.find((x) => x.tour_slug === t.slug && x.departure === d);
    const days = daysUntil(d);
    const people = Number(c?.people ?? 0);
    return { t, d, days, people, paid: Number(c?.paid ?? 0), res: Number(c?.res ?? 0), left: seatsLeft(t, d), risk: people < t.minPeople && days <= 45 };
  })).sort((a, b) => a.d.localeCompare(b.d));
  const risky = rows.filter((r) => r.risk && r.days <= 20);
  return (
    <>
      <PageTitle title="Operasyon" sub="Hareket bazında doluluk, ödeme ve yolcu listeleri" />
      {risky.length > 0 && (
        <div role="alert" className="mb-5 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200">
          <AlertTriangle className="mt-0.5 size-5 shrink-0" aria-hidden />
          <p><b>Asgari katılımcı uyarısı:</b> {risky.map((r) => `${r.t.title} (${formatDate(r.d)}: ${r.people}/${r.t.minPeople})`).join("; ")}. Hareketten 20 gün öncesine kadar müşterilere iptal bildirimi yapılmalıdır.</p>
        </div>
      )}
      {sp.iptal && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Hareket iptal edildi; {String(sp.iptal)} rezervasyon iptal edildi, müşterilere e-posta gönderiliyor. Kartla ödenenlerin iadesini iyzico panelinden de yapın.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[960px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Tarih</th><th className={th}>Tur</th><th className={th}>Yolcu / asgari</th><th className={th}>Ödenen</th><th className={th}>Kalan koltuk</th><th className={th}></th></tr></thead>
        <tbody className="divide-y">{rows.map(({ t, d, days, people, paid, res, left, risk }) => (
          <tr key={`${t.slug}-${d}`} className={risk ? "bg-amber-50/60" : ""}>
            <td className="p-3 whitespace-nowrap"><p className="font-semibold">{formatDate(d)}</p><p className="text-xs text-slate-500">{days} gün sonra</p></td>
            <td className="p-3 text-navy">{t.title}</td>
            <td className={cn("p-3 font-semibold", risk && "text-amber-800")}>{people} / {t.minPeople}{risk && " ⚠"}</td>
            <td className="p-3">{paid}/{people}</td><td className={cn("p-3 font-semibold", left <= 3 ? "text-rose-600" : "text-emerald-700")}>{left}</td>
            <td className="space-y-2 p-3 text-right">{res > 0 && <Link href={`/yonetim/operasyon/${t.slug}/${d}`} className="block font-semibold text-navy underline">Yolcu listesi ({res})</Link>}{canCancel && risk && <form action={cancelDeparture} className="flex items-center justify-end gap-2 text-xs"><input type="hidden" name="slug" value={t.slug} /><input type="hidden" name="date" value={d} /><label className="flex items-center gap-1"><input type="checkbox" name="onay" className="size-4" /> Onay</label><button className="h-9 rounded-lg border border-rose-200 px-3 font-semibold text-rose-700">Hareketi iptal et</button></form>}</td>
          </tr>))}</tbody></table></div></Card>
    </>
  );
}
