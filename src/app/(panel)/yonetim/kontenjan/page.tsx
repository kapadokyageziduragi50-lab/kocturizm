import type { Metadata } from "next";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { addDeparture, removeDeparture, saveDeparture } from "@/lib/admin-departures";
import { can } from "@/lib/roles";
import { requirePerm } from "@/lib/auth";
import { all } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { remainingSeats } from "@/lib/availability";
import { getOverrides, listAdminTours } from "@/lib/tour-store";
import { hydrate } from "@/data/tours";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kontenjan ve Tarihler", robots: { index: false, follow: false } };
const input = "h-10 rounded-lg border px-2 text-sm";

export default async function CapacityPage({ searchParams }: PageProps<"/yonetim/kontenjan">) {
  const admin = await requirePerm("tur");
  const sp = await searchParams;
  const canEdit = can(admin.role, "tur.yaz");
  const ov = getOverrides();
  const booked = all<{ tour_slug: string; departure: string; n: number }>("SELECT tour_slug, departure, SUM(people) AS n FROM reservations WHERE status != 'iptal' GROUP BY tour_slug, departure");
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <PageTitle title="Kontenjan ve Hareket Tarihleri" sub="Tarih bazında kontenjan belirleyin, tarihi satışa kapatın veya elle yeni hareket tarihi ekleyin" />
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-medium text-rose-800">{sp.hata}</p>}
      {sp.eklendi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-medium text-emerald-800">Hareket tarihi eklendi.</p>}
      <div className="space-y-5">
        {listAdminTours().map(({ raw, tour, active }) => {
          const base = hydrate(raw).departures;
          const mine = ov.filter((o) => o.tour_slug === raw.slug);
          const dates = [...new Set([...base, ...mine.filter((o) => o.extra && o.date >= today).map((o) => o.date)])].sort();
          return (
            <Card key={raw.slug} title={`${raw.title}${active ? "" : " (pasif)"}`}>
              <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-sm">
                <thead className="bg-slate-50"><tr><th className={th}>Tarih</th><th className={th}>Rezerve</th><th className={th}>Kontenjan</th><th className={th}>Satış</th><th className={th}></th></tr></thead>
                <tbody className="divide-y">{dates.map((d) => {
                  const o = mine.find((x) => x.date === d);
                  const n = Number(booked.find((b) => b.tour_slug === raw.slug && b.departure === d)?.n ?? 0);
                  const def = remainingSeats(tour, d);
                  return (
                    <tr key={d}>
                      <td className="p-3 whitespace-nowrap font-semibold">{formatDate(d)}{o?.extra ? <span className="ml-2 rounded bg-sky-100 px-1.5 py-0.5 text-xs text-sky-800">elle eklendi</span> : null}</td>
                      <td className="p-3">{n}</td>
                      <td colSpan={3} className="p-2">
                        <form action={saveDeparture} className="flex flex-wrap items-center gap-3">
                          <input type="hidden" name="slug" value={raw.slug} /><input type="hidden" name="date" value={d} />
                          <label className="flex items-center gap-2"><span className="sr-only">Kontenjan</span>
                            <input name="capacity" type="number" min={0} max={500} defaultValue={o?.capacity ?? ""} placeholder={`varsayılan ${def}`} disabled={!canEdit} className={`${input} w-36`} /></label>
                          <label className="flex items-center gap-2"><input type="checkbox" name="closed" defaultChecked={!!o?.closed} disabled={!canEdit} className="size-4" /> Satışa kapalı</label>
                          {canEdit && <button className="h-10 rounded-lg bg-navy px-4 text-sm font-semibold text-white">Kaydet</button>}
                        </form>
                      </td>
                    </tr>
                  );
                })}
                {mine.filter((o) => o.closed && !dates.includes(o.date) && o.date >= today).map((o) => (
                  <tr key={o.date} className="bg-slate-50 text-slate-500"><td className="p-3">{formatDate(o.date)}</td><td colSpan={4} className="p-3">Satışa kapalı</td></tr>
                ))}</tbody>
              </table></div>
              {canEdit && (
                <div className="flex flex-wrap items-center gap-3 border-t p-4">
                  <form action={addDeparture} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="slug" value={raw.slug} />
                    <label className="text-sm font-medium">Yeni hareket tarihi <input type="date" name="date" required min={today} className={`${input} ml-2`} /></label>
                    <button className="h-10 rounded-lg border border-navy px-4 text-sm font-semibold text-navy">Ekle</button>
                  </form>
                  {mine.filter((o) => o.extra).map((o) => (
                    <form key={o.date} action={removeDeparture}>
                      <input type="hidden" name="slug" value={raw.slug} /><input type="hidden" name="date" value={o.date} />
                      <button className="text-xs font-semibold text-rose-700 underline">{formatDate(o.date)} ek tarihini sil</button>
                    </form>
                  ))}
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </>
  );
}
