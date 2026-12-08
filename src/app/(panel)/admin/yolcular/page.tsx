import type { Metadata } from "next";
import { Download } from "lucide-react";
import { PageTitle } from "@/components/admin/ui";
import { listAdminTours } from "@/lib/tour-store";
import { requirePerm } from "@/lib/auth";
import { all, type ReservationRow } from "@/lib/db";
import { COLUMNS, toRecords } from "@/lib/passenger-export";
import { maskId } from "@/lib/validate";
import { formatMoney } from "@/lib/pricing";
import { resyncReservation } from "@/lib/admin-actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yolcu Listesi", robots: { index: false, follow: false } };

export default async function PassengersPage({ searchParams }: PageProps<"/admin/yolcular">) {
  await requirePerm("kimlik");
  const sp = await searchParams;
  const tur = typeof sp.tur === "string" && listAdminTours().some((t) => t.raw.slug === sp.tur) ? sp.tur : "";
  const rows = tur
    ? all<ReservationRow>("SELECT * FROM reservations WHERE tour_slug = ? ORDER BY departure, id", tur)
    : all<ReservationRow>("SELECT * FROM reservations ORDER BY tour_slug, departure, id");
  const tours = listAdminTours().map((t) => t.tour);
  const sheetsOn = !!process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  const people = rows.filter((r) => r.status !== "iptal").reduce((a, r) => a + r.people, 0);
  return (
    <>
      <PageTitle title="Yolcu Listesi" sub="Tura göre filtreleyin, Excel olarak indirin" />
      <div>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <form className="flex flex-wrap items-end gap-3" method="get">
            <div>
              <label htmlFor="tur" className="mb-1 block text-xs font-bold uppercase text-slate-500">Tura göre filtrele</label>
              <select id="tur" name="tur" defaultValue={tur} className="h-11 min-w-72 rounded-lg border bg-white px-3 text-sm">
                <option value="">Tüm turlar</option>
                {tours.map((t) => <option key={t.slug} value={t.slug}>{t.title}</option>)}
              </select>
            </div>
            <button className="h-11 rounded-xl bg-navy px-5 text-sm font-bold text-white">Filtrele</button>
            
          </form>
          <a href={`/admin/yolcular/export${tur ? `?tur=${encodeURIComponent(tur)}` : ""}`} className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700"><Download className="size-4" aria-hidden /> Excel (.xlsx) İndir</a>
        </div>
        <p className="mb-3 text-sm text-slate-600"><strong className="text-navy">{rows.length}</strong> rezervasyon · aktif yolcu: <strong className="text-navy">{people}</strong> · Google Sheets: {sheetsOn ? "bağlı" : "bağlı değil (yalnızca konsola loglanır)"} · TC/Pasaport ekranda maskelenir, Excel dosyasında tam yer alır.</p>
        <div className="overflow-x-auto rounded-2xl border bg-white">
          <table className="w-full min-w-[1100px] text-sm">
            <thead className="bg-slate-50"><tr>{COLUMNS.map((c) => <th key={c} className="p-3 text-left text-xs font-bold uppercase text-slate-500">{c}</th>)}<th className="p-3 text-left text-xs font-bold uppercase text-slate-500">Sheets</th></tr></thead>
            <tbody className="divide-y">
              {rows.length === 0 && <tr><td colSpan={COLUMNS.length + 1} className="p-8 text-center text-slate-500">Bu filtre için kayıt yok.</td></tr>}
              {rows.flatMap((r) => toRecords(r).map((rec, i) => (
                <tr key={`${r.id}-${i}`} className={i > 0 ? "bg-slate-50/60" : ""}>
                  {COLUMNS.map((c) => <td key={c} className="p-3 align-top">{c === "TC/Pasaport No" ? <span className="font-mono">{maskId(String(rec[c]))}</span> : c === "Toplam Tutar" ? (rec[c] === "" ? "" : formatMoney(Number(rec[c]), String(rec["Para Birimi"]))) : String(rec[c])}</td>)}
                  <td className="p-3 align-top">
                    {i === 0 && (
                      <form action={resyncReservation} className="flex items-center gap-2"><input type="hidden" name="code" value={r.code} />
                        <span className={r.sync_error ? "text-rose-600" : r.synced_at ? "text-emerald-700" : "text-slate-500"} title={r.sync_error ?? undefined}>{r.synced_at ? "gönderildi" : r.sync_error ? "hata" : "bekliyor"}</span>
                        <button className="rounded border px-2 py-1 text-xs font-semibold text-navy hover:bg-slate-50">Yeniden gönder</button></form>
                    )}
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
