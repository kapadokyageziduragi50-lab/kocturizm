import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle, Stat, th } from "@/components/admin/ui";
import { HBars, MonthlyChart } from "@/components/admin/Charts";
import { can } from "@/lib/roles";
import { requirePerm } from "@/lib/auth";
import { financeFor } from "@/lib/finance";
import { formatMoney } from "@/lib/pricing";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kazanç / Zarar", robots: { index: false, follow: false } };
const MONTHS = ["Ocak", "Şubat", "Mart", "Nisan", "Mayıs", "Haziran", "Temmuz", "Ağustos", "Eylül", "Ekim", "Kasım", "Aralık"];
const tl = (n: number) => formatMoney(n, "TRY");

export default async function FinancePage({ searchParams }: PageProps<"/yonetim/finans">) {
  const adm = await requirePerm("finans");
  const sp = await searchParams;
  const reqYear = Number(typeof sp.yil === "string" ? sp.yil : "");
  const year = Number.isInteger(reqYear) && reqYear > 2000 && reqYear < 2100 ? reqYear : new Date().getFullYear();
  const f = financeFor(year);
  const margin = f.income > 0 ? Math.round((f.net / f.income) * 100) : 0;
  return (
    <>
      <PageTitle title="Kazanç / Zarar" sub={`${year} yılı · tüm tutarlar TL (satış/gider anındaki kurla)`} actions={
        <div className="flex flex-wrap items-center gap-2">
          {f.years.map((y) => <Link key={y} href={`/yonetim/finans?yil=${y}`} className={cn("inline-flex h-10 items-center rounded-full px-4 text-sm font-semibold", y === year ? "bg-navy text-white" : "bg-white text-navy ring-1 ring-black/10")}>{y}</Link>)}
          {can(adm.role, "finans.yaz") && <Link href="/yonetim/finans/giderler" className="inline-flex h-10 items-center rounded-xl bg-action px-4 text-sm font-bold text-white hover:bg-action-dark">Gider Gir</Link>}
        </div>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Stat label="Gelir (tahsil edilen)" value={tl(f.income)} tone="emerald" hint={f.refunds ? `İadeler: ${tl(f.refunds)}` : undefined} />
        <Stat label="Gider" value={tl(f.expense)} tone="amber" />
        <Stat label={f.net >= 0 ? "Net kâr" : "Net zarar"} value={<span className={f.net >= 0 ? "text-emerald-700" : "text-rose-700"}>{tl(f.net)}</span>} hint={f.income ? `Kâr marjı %${margin}` : undefined} />
        <Stat label="Bekleyen tahsilat" value={tl(f.pending)} tone="sky" hint="Ödenmemiş aktif rezervasyonlar" />
        <Stat label="Para birimi dağılımı" value={<span className="text-lg">{(["TRY", "EUR", "USD"] as const).filter((c) => f.byCurrency[c] > 0).map((c) => formatMoney(f.byCurrency[c], c)).join(" · ") || "—"}</span>} tone="sky" />
      </div>
      <div className="mt-6 grid gap-6 2xl:grid-cols-3">
        <Card title={`${year} aylık gelir, gider ve net`} className="2xl:col-span-2"><div className="p-5"><MonthlyChart data={f.months} /></div></Card>
        <Card title="Tur bazında net kâr/zarar"><div className="p-5"><HBars rows={f.tours.map((t) => ({ label: t.title, value: t.net }))} /></div></Card>
      </div>
      <Card title="Aylık döküm" className="mt-6">
        <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
          <thead className="bg-slate-50"><tr><th className={th}>Ay</th><th className={th}>Gelir</th><th className={th}>Gider</th><th className={th}>Net</th></tr></thead>
          <tbody className="divide-y">
            {f.months.map((m) => (<tr key={m.month}><td className="p-3 font-medium">{MONTHS[m.month - 1]}</td><td className="p-3">{tl(m.income)}</td><td className="p-3">{tl(m.expense)}</td><td className={cn("p-3 font-bold", m.net >= 0 ? "text-emerald-700" : "text-rose-700")}>{tl(m.net)}</td></tr>))}
            <tr className="bg-slate-50 font-extrabold"><td className="p-3">Toplam</td><td className="p-3">{tl(f.income)}</td><td className="p-3">{tl(f.expense)}</td><td className={cn("p-3", f.net >= 0 ? "text-emerald-700" : "text-rose-700")}>{tl(f.net)}</td></tr>
          </tbody></table></div>
      </Card>
      <Card title="Tur kârlılığı" className="mt-6">
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50"><tr><th className={th}>Tur</th><th className={th}>Yolcu</th><th className={th}>Gelir</th><th className={th}>Gider (turla ilişkili)</th><th className={th}>Net</th></tr></thead>
          <tbody className="divide-y">{f.tours.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">Bu yıl için tur geliri veya gideri yok.</td></tr>}
            {f.tours.map((t) => (<tr key={t.slug}><td className="p-3 font-medium text-navy">{t.title}</td><td className="p-3">{t.passengers}</td><td className="p-3">{tl(t.income)}</td><td className="p-3">{tl(t.expense)}</td><td className={cn("p-3 font-bold", t.net >= 0 ? "text-emerald-700" : "text-rose-700")}>{tl(t.net)}</td></tr>))}</tbody></table></div>
        <p className="border-t p-3 text-xs text-slate-500">Genel giderler (kira, personel, reklam) tura bağlanmadıkça tur kârına yansımaz; yalnızca toplam net kâra dahildir. Gelir, ödeme tarihine göre sayılır; iptal ve iade edilen tutarlar düşülür.</p>
      </Card>
    </>
  );
}
