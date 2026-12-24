import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Phone } from "lucide-react";
import { Card, PageTitle, StatusPill, th } from "@/components/admin/ui";
import { removeOptout } from "@/lib/admin-notify";
import { isOptedOut } from "@/lib/optout";
import { requirePerm } from "@/lib/auth";
import { all, type ReservationRow } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/pricing";
import { formatRecordDate } from "@/lib/passenger-export";
import { audit } from "@/lib/audit";
import { fmtPhone, waLink } from "@/lib/customers";
import { anonymizeCustomer } from "@/lib/admin-system";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Müşteri", robots: { index: false, follow: false } };

export default async function CustomerPage({ params, searchParams }: PageProps<"/yonetim/musteriler/[id]">) {
  const sp = await searchParams;
  const adm = await requirePerm("musteri");
  const { id } = await params;
  if (!/^90\d{10}$/.test(id)) notFound();
  const rows = all<ReservationRow>("SELECT * FROM reservations WHERE phone = ? ORDER BY id DESC", id);
  if (rows.length === 0) notFound();
  audit(adm.username, "musteri.goruntule", id);
  const emails = [...new Set(rows.map((r) => r.email))].filter(Boolean);
  return (
    <>
      <PageTitle title={rows[0].name} sub={`${rows.length} rezervasyon`} actions={<Link href="/yonetim/musteriler" className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">← Müşteriler</Link>} />
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <Card className="mb-6 p-5">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-mono text-lg font-bold text-navy">{fmtPhone(id)}</span>
          {isOptedOut(id) && <span className="inline-flex items-center gap-2"><span title="Bu numara mesaj almak istemiyor" className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">RED</span><form action={removeOptout}><input type="hidden" name="phone" value={id} /><input type="hidden" name="next" value={`/yonetim/musteriler/${id}`} /><button className="text-sm font-semibold text-slate-700 underline">Engeli kaldır</button></form></span>}
          <a href={`tel:+${id}`} className="inline-flex h-10 items-center gap-2 rounded-full bg-slate-100 px-4 text-sm font-semibold text-navy"><Phone className="size-4" aria-hidden /> Ara</a>
          <a href={waLink(id)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center gap-2 rounded-full bg-emerald-100 px-4 text-sm font-semibold text-emerald-800"><WhatsAppIcon className="size-4" aria-hidden /> WhatsApp</a>
          {emails.map((e) => <a key={e} href={`mailto:${e}`} className="text-sm underline">{e}</a>)}
        </div>
      </Card>
      <Card title="Rezervasyon geçmişi"><div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Kod</th><th className={th}>Tur / Tarih</th><th className={th}>Kişi</th><th className={th}>Tutar</th><th className={th}>Durum</th><th className={th}>Kayıt</th></tr></thead>
        <tbody className="divide-y">{rows.map((r) => (
          <tr key={r.id}><td className="p-3 font-mono text-xs"><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="underline">{r.code}</Link></td><td className="p-3"><p className="font-semibold text-navy">{r.tour_title}</p><p className="text-xs text-slate-500">{formatDate(r.departure)}</p></td><td className="p-3">{r.people}</td><td className="p-3">{formatMoney(r.total, r.currency)}</td><td className="space-x-1 p-3"><StatusPill value={r.status} /><StatusPill value={r.payment_status} /></td><td className="p-3 text-xs text-slate-500">{formatRecordDate(r.created_at)}</td></tr>))}</tbody></table></div></Card>
      {can(adm.role, "yedek") && (
        <Card title="KVKK: silme / anonimleştirme talebi" className="mt-6">
          <form action={anonymizeCustomer} className="flex flex-wrap items-end gap-3 p-5 text-sm">
            <input type="hidden" name="phone" value={id} />
            <p className="w-full text-slate-600">Müşterinin ad, telefon, e-posta, kimlik/pasaport, yolcu ve not bilgileri geri alınamaz biçimde silinir; üyelik, bülten ve mesaj kayıtları kaldırılır. Tutar/tarih gibi muhasebe kayıtları kalır.</p>
            <div><label htmlFor="onay" className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Onay için ANONIMLESTIR yazın</label><input id="onay" name="onay" autoComplete="off" className="h-11 rounded-lg border px-3" /></div>
            <button className="h-11 rounded-xl bg-rose-600 px-5 font-bold text-white">Anonimleştir</button>
          </form>
        </Card>
      )}
    </>
  );
}
