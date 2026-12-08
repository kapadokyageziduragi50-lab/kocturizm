import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrintButton } from "@/components/shared/PrintButton";
import { PageTitle } from "@/components/admin/ui";
import { requirePerm } from "@/lib/auth";
import { all, type ReservationRow } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { fmtPhone } from "@/lib/customers";
import { toRecords } from "@/lib/passenger-export";
import { can } from "@/lib/roles";
import { getAdmin } from "@/lib/auth";
import { maskId } from "@/lib/validate";
import { getTourBySlug } from "@/lib/tour-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yolcu Listesi (Hareket)", robots: { index: false, follow: false } };

/** Rehber/otobüs için yazdırılabilir hareket listesi, biniş noktasına göre gruplu. */
export default async function DeparturePage({ params }: PageProps<"/yonetim/operasyon/[slug]/[date]">) {
  await requirePerm("operasyon");
  const { slug, date } = await params;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) notFound();
  const tour = getTourBySlug(slug);
  const rows = all<ReservationRow>("SELECT * FROM reservations WHERE tour_slug = ? AND departure = ? AND status != 'iptal' ORDER BY boarding, id", slug, date);
  if (rows.length === 0) notFound();
  const showIds = can((await getAdmin())?.role, "kimlik");
  const groups = new Map<string, { name: string; id: string; phone: string; paid: boolean; res: string }[]>();
  for (const r of rows) for (const rec of toRecords(r)) {
    const key = String(rec["Biniş Noktası"] || "—");
    (groups.get(key) ?? groups.set(key, []).get(key)!).push({ name: String(rec["Yolcu Adı Soyadı"]), id: showIds ? String(rec["TC/Pasaport No"]) : maskId(String(rec["TC/Pasaport No"])), phone: r.phone, paid: r.payment_status === "odendi", res: r.code });
  }
  const total = [...groups.values()].reduce((a, g) => a + g.length, 0);
  return (
    <>
      <div className="print:hidden"><PageTitle title="Hareket Yolcu Listesi" sub={`${tour?.title ?? slug} · ${formatDate(date)} · ${total} yolcu`} actions={<div className="flex gap-2"><Link href="/yonetim/operasyon" className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">← Operasyon</Link><PrintButton /></div>} /></div>
      <h1 className="hidden text-xl font-bold print:block">{tour?.title ?? slug} — {formatDate(date)} — {total} yolcu</h1>
      {[...groups.entries()].map(([point, list]) => (
        <section key={point} className="mb-6 break-inside-avoid rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 print:shadow-none print:ring-0">
          <h2 className="mb-3 font-extrabold text-navy">{point} <span className="text-sm font-medium text-slate-500">({list.length} yolcu)</span></h2>
          <table className="w-full text-sm"><thead><tr className="border-b text-left text-xs uppercase text-slate-500"><th className="py-2">#</th><th>Ad Soyad</th><th>TC/Pasaport</th><th>İletişim</th><th>Ödeme</th><th>Rez. kodu</th></tr></thead>
            <tbody className="divide-y">{list.map((p, i) => (<tr key={`${p.res}-${i}`}><td className="py-2 pr-2 text-slate-500">{i + 1}</td><td className="font-medium">{p.name}</td><td className="font-mono">{p.id}</td><td className="font-mono">{fmtPhone(p.phone)}</td><td>{p.paid ? "Ödendi" : "Bekliyor"}</td><td className="font-mono text-xs">{p.res}</td></tr>))}</tbody></table>
        </section>
      ))}
    </>
  );
}
