import type { Metadata } from "next";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { getTours } from "@/lib/tour-store";
import { addExpense, removeExpense } from "@/lib/admin-ops";
import { requirePerm } from "@/lib/auth";
import { all } from "@/lib/db";
import { EXPENSE_CATEGORIES } from "@/lib/expense-categories";
import { CURRENCIES, formatMoney } from "@/lib/pricing";
import { formatDate } from "@/lib/format";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Giderler", robots: { index: false, follow: false } };
type Row = { id: number; date: string; category: string; description: string; tour_slug: string | null; amount: number; currency: string; amount_try: number; created_by: string };
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";

export default async function ExpensesPage({ searchParams }: PageProps<"/yonetim/finans/giderler">) {
  const adm = await requirePerm("finans");
  const canWrite = can(adm.role, "finans.yaz");
  const sp = await searchParams;
  const rows = all<Row>("SELECT * FROM expenses ORDER BY date DESC, id DESC LIMIT 300");
  const tours = getTours();
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageTitle title="Giderler" sub="Otel, ulaşım, rehber, reklam gibi maliyetleri girin; kâr/zarar buna göre hesaplanır." actions={<Link href="/yonetim/finans" className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">← Kazanç / Zarar</Link>} />
      {sp.eklendi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Gider eklendi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      {canWrite && (
        <form action={addExpense} className="mb-6 grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:grid-cols-2 xl:grid-cols-4">
          <h2 className="font-bold text-navy md:col-span-2 xl:col-span-4">Yeni gider</h2>
          <div><label className={lab} htmlFor="date">Tarih</label><input id="date" name="date" type="date" required defaultValue={today} className={inp} /></div>
          <div><label className={lab} htmlFor="category">Gider türü</label><select id="category" name="category" required className={inp}>{EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="md:col-span-2"><label className={lab} htmlFor="description">Açıklama</label><input id="description" name="description" required minLength={2} maxLength={200} placeholder="Örn: Göreme otel 12 oda 3 gece" className={inp} /></div>
          <div><label className={lab} htmlFor="amount">Tutar</label><input id="amount" name="amount" required inputMode="decimal" placeholder="12500,00" className={inp} /></div>
          <div><label className={lab} htmlFor="currency">Para birimi</label><select id="currency" name="currency" className={inp}>{CURRENCIES.map((c) => <option key={c}>{c}</option>)}</select></div>
          <div><label className={lab} htmlFor="rate">Kur (EUR/USD için, ops.)</label><input id="rate" name="rate" inputMode="decimal" placeholder="boşsa güncel kur" className={inp} /></div>
          <div><label className={lab} htmlFor="tour">İlişkili tur (ops.)</label><select id="tour" name="tour" className={inp}><option value="">Genel gider</option>{tours.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}</select></div>
          <div><label className={lab} htmlFor="departure">Hareket tarihi (ops.)</label><input id="departure" name="departure" type="date" className={inp} /></div>
          <div className="flex items-end md:col-span-2 xl:col-span-3 xl:justify-end"><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white hover:bg-navy-light">Gideri Ekle</button></div>
        </form>
      )}
      <Card><div className="overflow-x-auto"><table className="w-full min-w-[880px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Tarih</th><th className={th}>Tür</th><th className={th}>Açıklama</th><th className={th}>Tur</th><th className={th}>Tutar</th><th className={th}>TL karşılığı</th><th className={th}>Giren</th><th className={th}></th></tr></thead>
        <tbody className="divide-y">{rows.length === 0 && <tr><td colSpan={8} className="p-8 text-center text-slate-500">Henüz gider girilmedi.</td></tr>}
          {rows.map((e) => (<tr key={e.id}><td className="p-3">{formatDate(e.date)}</td><td className="p-3">{e.category}</td><td className="p-3">{e.description}</td><td className="p-3 text-xs text-slate-600">{tours.find((t) => t.slug === e.tour_slug)?.title ?? (e.tour_slug ?? "Genel")}</td><td className="p-3">{formatMoney(e.amount, e.currency)}</td><td className="p-3 font-semibold">{formatMoney(e.amount_try, "TRY")}</td><td className="p-3 text-xs text-slate-500">{e.created_by}</td>
            <td className="p-3">{canWrite && <form action={removeExpense}><input type="hidden" name="id" value={e.id} /><button aria-label="Gideri sil" className="inline-flex size-9 items-center justify-center rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 className="size-4" /></button></form>}</td></tr>))}</tbody></table></div></Card>
    </>
  );
}
