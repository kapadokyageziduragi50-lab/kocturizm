import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { categories } from "@/data/tours";
import { toggleTour } from "@/lib/admin-actions";
import { bulkPrice, duplicateTour } from "@/lib/admin-tour-ops";
import { getAdmin, requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import { one } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { listAdminTours } from "@/lib/tour-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Turlar", robots: { index: false, follow: false } };

export default async function ToursAdminPage({ searchParams }: PageProps<"/yonetim/turlar">) {
  await requirePerm("tur");
  const canEdit = can((await getAdmin())?.role, "tur.yaz");
  const sp = await searchParams;
  const tours = listAdminTours();
  return (
    <>
      <PageTitle title="Turlar" sub={`${tours.length} tur · ${tours.filter((t) => t.active).length} yayında`} actions={canEdit && <Link href="/yonetim/turlar/yeni" className="inline-flex h-11 items-center gap-2 rounded-xl bg-action px-5 text-sm font-bold text-white hover:bg-action-dark"><Plus className="size-4" aria-hidden /> Yeni Tur</Link>} />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Değişiklik kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      {canEdit && (
        <div className="mb-4 grid gap-4 lg:grid-cols-2">
          <Card title="Tur kopyala (pasif taslak olarak)"><form action={duplicateTour} className="flex flex-wrap items-center gap-2 p-4">
            <label htmlFor="dup" className="sr-only">Kopyalanacak tur</label>
            <select id="dup" name="slug" className="h-11 min-w-0 flex-1 rounded-lg border bg-white px-3 text-sm">{tours.map(({ raw }) => <option key={raw.slug} value={raw.slug}>{raw.title}</option>)}</select>
            <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Kopyala</button></form></Card>
          <Card title="Toplu fiyat değişikliği"><form action={bulkPrice} className="flex flex-wrap items-center gap-2 p-4">
            <label htmlFor="pct" className="sr-only">Yüzde</label>
            <input id="pct" name="pct" inputMode="decimal" placeholder="% (örn. 10 veya -5)" required className="h-11 w-40 rounded-lg border px-3 text-sm" />
            <label htmlFor="scope" className="sr-only">Kapsam</label>
            <select id="scope" name="scope" className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="all">Tüm turlar</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="onay" className="size-4" /> Onaylıyorum</label>
            <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Uygula</button></form></Card>
        </div>)}
      {sp.guncellenen && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{String(sp.guncellenen)} turun fiyatı güncellendi.</p>}
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[980px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Tur</th><th className={th}>Kategori</th><th className={th}>Fiyat</th><th className={th}>Hareket</th><th className={th}>Rezerve yolcu</th><th className={th}>Yayın</th><th className={th}></th></tr></thead>
        <tbody className="divide-y">{tours.map(({ raw: t, tour, active }) => {
          const booked = Number(one<{ n: number | null }>("SELECT SUM(people) AS n FROM reservations WHERE tour_slug = ? AND status != 'iptal'", t.slug)?.n ?? 0);
          return (<tr key={t.slug} className={active ? "" : "bg-slate-50 text-slate-500"}><td className="p-3"><p className="font-semibold text-navy">{t.title}</p><p className="text-xs text-slate-500">{t.destination} · {t.nights} Gece / {t.days} Gün</p></td><td className="p-3">{categories.find((c) => c.id === t.category)?.name}</td><td className="p-3">{formatPrice(t.price)}</td><td className="p-3">{tour.departures.length} tarih{t.capacity ? ` · ${t.capacity} koltuk` : " · örnek kontenjan"}</td><td className="p-3 font-bold text-navy">{booked}</td>
            <td className="p-3">{!canEdit ? <span className="text-xs font-bold">{active ? "Yayında" : "Pasif"}</span> : <form action={toggleTour}><input type="hidden" name="slug" value={t.slug} /><input type="hidden" name="active" value={active ? "0" : "1"} /><button className={`rounded-full px-3 py-1 text-xs font-bold ${active ? "bg-emerald-100 text-emerald-800" : "bg-slate-200 text-slate-600"}`}>{active ? "Yayında" : "Pasif"}</button></form>}</td>
            <td className="space-x-3 whitespace-nowrap p-3 text-right">{canEdit && <Link href={`/yonetim/turlar/${t.slug}`} className="font-semibold text-navy underline">Düzenle</Link>}{active && <Link href={`/turlar/${t.slug}`} target="_blank" className="font-semibold text-slate-600 underline">Gör</Link>}<Link href={`/admin/yolcular?tur=${t.slug}`} className="font-semibold text-emerald-700 underline">Yolcular</Link></td></tr>);
        })}</tbody></table></div></Card>
    </>
  );
}
