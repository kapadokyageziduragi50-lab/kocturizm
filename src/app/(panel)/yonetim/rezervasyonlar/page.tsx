import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { setReservationStatus } from "@/lib/admin-actions";
import { getAdmin, requirePerm } from "@/lib/auth";
import { can } from "@/lib/roles";
import { StatusPill } from "@/components/admin/ui";
import { all, type ReservationRow } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rezervasyonlar", robots: { index: false, follow: false } };

export default async function ReservationsPage({ searchParams }: PageProps<"/yonetim/rezervasyonlar">) {
  await requirePerm("rezervasyon");
  const canWrite = can((await getAdmin())?.role, "rezervasyon.yaz");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.trim().slice(0, 60) : "";
  const durum = ["beklemede", "onaylandi", "iptal"].includes(String(sp.durum)) ? String(sp.durum) : "";
  const like = `%${q}%`;
  const rows = all<ReservationRow>(
    `SELECT * FROM reservations WHERE (? = '' OR status = ?) AND (? = '' OR code LIKE ? OR name LIKE ? OR phone LIKE ? OR email LIKE ? OR tour_title LIKE ?) ORDER BY id DESC LIMIT 300`,
    durum, durum, q, like, like, like, like, like);
  return (
    <>
      <PageTitle title="Rezervasyonlar" sub={`${rows.length} kayıt gösteriliyor`} actions={canWrite ? <Link href="/yonetim/rezervasyonlar/yeni" className="inline-flex h-11 items-center rounded-xl bg-navy px-5 text-sm font-semibold text-white">+ Yeni rezervasyon</Link> : undefined} />
      <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
        <div><label htmlFor="q" className="mb-1 block text-xs font-bold uppercase text-slate-500">Ara</label><input id="q" name="q" defaultValue={q} placeholder="Kod, ad, telefon, tur…" className="h-11 w-72 max-w-full rounded-lg border px-3 text-sm" /></div>
        <div><label htmlFor="durum" className="mb-1 block text-xs font-bold uppercase text-slate-500">Durum</label><select id="durum" name="durum" defaultValue={durum} className="h-11 rounded-lg border bg-white px-3 text-sm"><option value="">Tümü</option><option value="beklemede">Beklemede</option><option value="onaylandi">Onaylandı</option><option value="iptal">İptal</option></select></div>
        <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Filtrele</button>
        {(q || durum) && <Link href="/yonetim/rezervasyonlar" className="inline-flex h-11 items-center text-sm font-semibold text-slate-600 underline">Temizle</Link>}
      </form>
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[1000px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Kod</th><th className={th}>Tur / Tarih</th><th className={th}>Kişi</th><th className={th}>Toplam</th><th className={th}>Müşteri</th><th className={th}>Durum</th></tr></thead>
        <tbody className="divide-y">{rows.length === 0 && <tr><td colSpan={6} className="p-8 text-center text-slate-500">Kayıt bulunamadı.</td></tr>}
          {rows.map((r) => (
            <tr key={r.id}><td className="p-3 font-mono text-xs"><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="underline">{r.code}</Link></td><td className="p-3"><p className="font-semibold text-navy">{r.tour_title}</p><p className="text-xs text-slate-500">{formatDate(r.departure)}</p></td><td className="p-3">{r.people}</td><td className="p-3">{formatMoney(r.total, r.currency)}</td><td className="p-3"><p>{r.name}</p><p className="text-xs text-slate-500">{r.phone} · {r.email}</p></td>
              <td className="p-3">{!canWrite ? <span className="space-x-1"><StatusPill value={r.status} /><StatusPill value={r.payment_status} /></span> : <form action={setReservationStatus} className="flex flex-wrap gap-2"><input type="hidden" name="id" value={r.id} /><select name="status" defaultValue={r.status} aria-label="Durum" className="h-9 rounded-lg border px-2"><option value="beklemede">Beklemede</option><option value="onaylandi">Onaylandı</option><option value="iptal">İptal</option></select><select name="payment" defaultValue={r.payment_status} aria-label="Ödeme durumu" className="h-9 rounded-lg border px-2"><option value="bekliyor">Ödeme bekliyor</option><option value="odendi">Ödendi</option><option value="iade">İade edildi</option></select><button className="h-9 rounded-lg bg-navy px-3 text-xs font-bold text-white">Kaydet</button></form>}</td></tr>))}</tbody></table></div></Card>
    </>
  );
}
