import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Metadata } from "next";
import Link from "next/link";
import { Download, Phone } from "lucide-react";
import { Card, PageTitle, Stat, th } from "@/components/admin/ui";
import { requirePerm } from "@/lib/auth";
import { removeOptout } from "@/lib/admin-notify";
import { optoutSet } from "@/lib/optout";
import { fmtPhone, listCustomers, memberOnlyUsers, waLink } from "@/lib/customers";
import { formatRecordDate } from "@/lib/passenger-export";
import { formatMoney } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Müşteriler", robots: { index: false, follow: false } };

export default async function CustomersPage({ searchParams }: PageProps<"/yonetim/musteriler">) {
  await requirePerm("musteri");
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q.slice(0, 60) : "";
  const list = listCustomers(q);
  const blocked = optoutSet();
  const members = q ? [] : memberOnlyUsers();
  const total = list.reduce((a, c) => a + c.paidTry, 0);
  return (
    <>
      <PageTitle title="Müşteriler" sub="Rezervasyon yapanların iletişim bilgileri ve geçmişi" actions={<a href={`/yonetim/musteriler/export${q ? `?q=${encodeURIComponent(q)}` : ""}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"><Download className="size-4" aria-hidden /> Excel / CSV</a>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Müşteri" value={list.length} />
        <Stat label="Toplam rezervasyon" value={list.reduce((a, c) => a + c.reservations, 0)} tone="sky" />
        <Stat label="Tahsil edilen" value={formatMoney(total, "TRY")} tone="emerald" />
      </div>
      <form method="get" className="mb-4 flex flex-wrap items-end gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5">
        <div><label htmlFor="q" className="mb-1 block text-xs font-bold uppercase text-slate-500">Ara</label><input id="q" name="q" defaultValue={q} placeholder="Ad, telefon veya e-posta" className="h-11 w-80 max-w-full rounded-lg border px-3 text-sm" /></div>
        <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Ara</button>
        {q && <Link href="/yonetim/musteriler" className="inline-flex h-11 items-center text-sm font-semibold text-slate-600 underline">Temizle</Link>}
      </form>
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[960px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Müşteri</th><th className={th}>Telefon</th><th className={th}>E-posta</th><th className={th}>Rez.</th><th className={th}>Yolcu</th><th className={th}>Tahsil edilen</th><th className={th}>Son işlem</th></tr></thead>
        <tbody className="divide-y">{list.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-500">Müşteri bulunamadı.</td></tr>}
          {list.map((c) => (
            <tr key={c.phone}>
              <td className="p-3"><Link href={`/yonetim/musteriler/${c.phone}`} className="font-semibold text-navy underline">{c.name}</Link>{c.member && <span className="ml-2 rounded-full bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-800">ÜYE</span>}{blocked.has(c.phone) && <span className="ml-2 inline-flex items-center gap-1"><span title="Bu numara mesaj almak istemiyor" className="rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700">RED</span><form action={removeOptout} className="inline"><input type="hidden" name="phone" value={c.phone} /><input type="hidden" name="next" value="/yonetim/musteriler" /><button className="text-[11px] font-semibold text-slate-600 underline">Engeli kaldır</button></form></span>}</td>
              <td className="p-3"><div className="flex items-center gap-2"><span className="font-mono">{fmtPhone(c.phone)}</span><a href={`tel:+${c.phone}`} aria-label={`${c.name} ara`} className="inline-flex size-8 items-center justify-center rounded-full bg-slate-100 text-navy hover:bg-slate-200"><Phone className="size-4" /></a><a href={waLink(c.phone)} target="_blank" rel="noopener noreferrer" aria-label={`${c.name} WhatsApp`} className="inline-flex size-8 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 hover:bg-emerald-200"><WhatsAppIcon className="size-4" /></a></div></td>
              <td className="p-3 text-xs">{c.emails.map((e) => <a key={e} href={`mailto:${e}`} className="block underline">{e}</a>)}</td>
              <td className="p-3">{c.reservations}{c.active !== c.reservations && <span className="text-xs text-slate-500"> ({c.active} aktif)</span>}</td>
              <td className="p-3">{c.passengers}</td><td className="p-3 font-semibold">{formatMoney(c.paidTry, "TRY")}</td><td className="p-3 text-xs text-slate-500">{formatRecordDate(c.last)}</td>
            </tr>))}</tbody></table></div></Card>
      {members.length > 0 && (
        <Card title="Rezervasyonu olmayan üyeler" className="mt-6"><ul className="divide-y">{members.map((m) => <li key={m.id} className="flex flex-wrap justify-between gap-2 p-4 text-sm"><span><b className="text-navy">{m.name}</b> · <a href={`mailto:${m.email}`} className="underline">{m.email}</a></span><span className="text-slate-500">üyelik: {formatRecordDate(m.created_at)} · telefon bilgisi yok</span></li>)}</ul></Card>
      )}
    </>
  );
}
