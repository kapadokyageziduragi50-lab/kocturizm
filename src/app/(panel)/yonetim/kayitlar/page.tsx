import type { Metadata } from "next";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { recentAudit } from "@/lib/audit";
import { requirePerm } from "@/lib/auth";
import { formatRecordDate } from "@/lib/passenger-export";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "İşlem Kayıtları", robots: { index: false, follow: false } };

export default async function AuditPage({ searchParams }: PageProps<"/yonetim/kayitlar">) {
  await requirePerm("kayit");
  const sp = await searchParams;
  const actor = typeof sp.kullanici === "string" ? sp.kullanici.slice(0, 40) : undefined;
  const rows = recentAudit(400, actor);
  return (
    <>
      <PageTitle title="İşlem Kayıtları" sub="Kim, ne zaman, neyi yaptı (giriş, kimlik görüntüleme, değişiklikler, dışa aktarma)" />
      <form method="get" className="mb-4 flex items-end gap-3 rounded-2xl bg-white p-4 shadow-sm ring-1 ring-black/5"><div><label htmlFor="k" className="mb-1 block text-xs font-bold uppercase text-slate-500">Kullanıcı</label><input id="k" name="kullanici" defaultValue={actor} placeholder="kullanıcı adı" className="h-11 rounded-lg border px-3 text-sm" /></div><button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Filtrele</button></form>
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Zaman</th><th className={th}>Kullanıcı</th><th className={th}>İşlem</th><th className={th}>Hedef</th><th className={th}>Ayrıntı</th></tr></thead>
        <tbody className="divide-y">{rows.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">Kayıt yok.</td></tr>}
          {rows.map((a) => <tr key={a.id}><td className="whitespace-nowrap p-3 text-xs text-slate-500">{formatRecordDate(a.at)}</td><td className="p-3 font-semibold">{a.actor}</td><td className="p-3 font-mono text-xs">{a.action}</td><td className="p-3 font-mono text-xs">{a.target ?? "—"}</td><td className="p-3 text-slate-600">{a.detail ?? ""}</td></tr>)}</tbody></table></div></Card>
    </>
  );
}
