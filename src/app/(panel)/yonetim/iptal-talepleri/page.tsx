import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { decideCancelRequest } from "@/lib/admin-cancel";
import { getAdmin, requirePerm } from "@/lib/auth";
import { listCancelItems, type CancelItem } from "@/lib/cancel-requests";
import { fmtPhone } from "@/lib/customers";
import { formatDate } from "@/lib/format";
import { formatRecordDate } from "@/lib/passenger-export";
import { isOptedOut } from "@/lib/optout";
import { formatMoney } from "@/lib/pricing";
import { can } from "@/lib/roles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "İptal Talepleri", robots: { index: false, follow: false } };

const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const inp = "h-11 w-full rounded-lg border px-3 text-sm";
const RESULT = { onaylandi: ["İptal edildi", "bg-rose-100 text-rose-800"], reddedildi: ["Talep reddedildi", "bg-slate-200 text-slate-700"] } as const;

function Pending({ it, canWrite }: { it: CancelItem; canWrite: boolean }) {
  const { r, log } = it, card = !!r.online && !!r.payment_id;
  return (
    <li className="p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-lg font-extrabold text-navy">{r.name}</p>
          <p className="text-sm text-slate-600"><a href={`tel:+${r.phone}`} className="font-mono underline">{fmtPhone(r.phone)}</a>{isOptedOut(r.phone) && <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-700" title="Bu numara mesaj almak istemiyor (RED): SMS gitmez">RED</span>} · <a href={`mailto:${r.email}`} className="underline">{r.email}</a></p>
        </div>
        <p className="text-xs text-slate-500">Talep: {formatRecordDate(log.requested_at)}</p>
      </div>
      <dl className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="text-xs text-slate-500">Rezervasyon</dt><dd><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="font-mono text-xs underline">{r.code}</Link></dd></div>
        <div><dt className="text-xs text-slate-500">Tur / hareket</dt><dd className="font-semibold text-navy">{r.tour_title} · {formatDate(r.departure)}</dd></div>
        <div><dt className="text-xs text-slate-500">Kişi / tutar</dt><dd>{r.people} kişi · {formatMoney(r.total, r.currency)} {r.payment_status === "odendi" ? "(ödendi)" : "(ödenmedi)"}</dd></div>
        <div><dt className="text-xs text-slate-500">Harekete</dt><dd className={it.days < 7 ? "font-bold text-rose-700" : ""}>{it.days} gün</dd></div>
      </dl>
      <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm"><span className="font-bold text-navy">Müşterinin nedeni:</span> {log.reason || <span className="text-slate-500">Belirtilmedi</span>}</p>
      <p className="mt-2 text-sm text-amber-900">Politika ({it.basis}): bu tarihte iade oranı <b>%{it.percent}</b>{it.paid > 0 ? <> → önerilen iade <b>{formatMoney(it.suggested, r.currency)}</b></> : ", ödeme alınmadığı için iade yok"}.</p>
      {canWrite ? (
        <form action={decideCancelRequest} className="mt-4 grid gap-3 rounded-xl border bg-white p-4">
          <input type="hidden" name="code" value={r.code} />
          <div className="grid gap-3 sm:grid-cols-[200px_1fr]">
            {it.paid > 0 && <div><label className={lab} htmlFor={`rf-${r.code}`}>İade tutarı ({r.currency})</label><input id={`rf-${r.code}`} name="refund" defaultValue={it.suggested} inputMode="decimal" className={inp} /></div>}
            <div className={it.paid > 0 ? "" : "sm:col-span-2"}><label className={lab} htmlFor={`ms-${r.code}`}>Müşteriye mesaj (reddederken zorunlu)</label><textarea id={`ms-${r.code}`} name="message" rows={2} maxLength={600} placeholder="Örn: Hareketimize 5 gün kala iptal koşulları gereği iade yapılamamaktadır; dilerseniz tarih değişikliği için bizi arayın." className="w-full rounded-lg border p-3 text-sm" /></div>
          </div>
          {card && it.paid > 0 && <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-900">Bu rezervasyon kartla ödendi (iyzico işlem no: {r.payment_id}). Burada yalnızca iade KAYDI tutulur; parayı iyzico panelinden iade etmeniz gerekir.</p>}
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="bildir" value="1" defaultChecked className="size-4" /> Müşteriye e-posta{" "}(ve SMS tanımlıysa SMS) ile bildir</label>
          <div className="flex flex-wrap gap-3">
            <button name="decision" value="onayla" className="h-11 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white">Onayla: rezervasyonu iptal et{it.paid > 0 ? " ve iadeyi kaydet" : ""}</button>
            <button name="decision" value="reddet" className="h-11 rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/15">Reddet (rezervasyon devam eder)</button>
          </div>
        </form>
      ) : <p className="mt-3 text-xs text-slate-500">Yanıtlamak için &quot;rezervasyon düzenleme&quot; yetkisi gerekir.</p>}
    </li>
  );
}

export default async function CancelRequestsPage({ searchParams }: PageProps<"/yonetim/iptal-talepleri">) {
  await requirePerm("rezervasyon");
  const admin = await getAdmin();
  const canWrite = can(admin?.role, "rezervasyon.yaz");
  const sp = await searchParams;
  const pending = listCancelItems("bekliyor"), done = listCancelItems("sonuc");
  return (
    <>
      <PageTitle title="İptal Talepleri" sub={`${pending.length} bekleyen talep · müşterilerin rezervasyon sayfasından gönderdiği iptal istekleri`} />
      {typeof sp.sonuc === "string" && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">{sp.kod} için talep {sp.sonuc === "reddet" ? "reddedildi; müşteriye açıklama gönderildi" : "onaylandı ve rezervasyon iptal edildi"}.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <Card title={`Bekleyen talepler (${pending.length})`} className="mb-6">
        <ul className="divide-y">{pending.length === 0 && <li className="p-8 text-center text-slate-500">Bekleyen iptal talebi yok.</li>}
          {pending.map((it) => <Pending key={it.log.id} it={it} canWrite={canWrite} />)}</ul>
      </Card>
      <Card title="Sonuçlanan talepler (son 100)">
        <div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
          <thead className="bg-slate-50"><tr>{["Müşteri", "Tur / hareket", "Talep", "Sonuç", "İade", "Yanıtlayan", "Mesaj"].map((h) => <th key={h} className="p-3 text-left text-xs font-bold uppercase tracking-wide text-slate-500">{h}</th>)}</tr></thead>
          <tbody className="divide-y">{done.length === 0 && <tr><td colSpan={7} className="p-8 text-center text-slate-500">Henüz sonuçlanan talep yok.</td></tr>}
            {done.map(({ log, r }) => { const [label, tone] = RESULT[log.status as "onaylandi" | "reddedildi"]; return (
              <tr key={log.id}>
                <td className="p-3"><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="font-semibold text-navy underline">{r.name}</Link><p className="text-xs text-slate-500">{fmtPhone(r.phone)}</p></td>
                <td className="p-3">{r.tour_title}<p className="text-xs text-slate-500">{formatDate(r.departure)}</p></td>
                <td className="p-3 whitespace-nowrap text-xs text-slate-500">{formatRecordDate(log.requested_at)}<p className="max-w-[16rem] whitespace-normal text-slate-600">{log.reason}</p></td>
                <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-xs font-bold ${tone}`}>{label}</span><p className="mt-1 text-xs text-slate-500">{log.decided_at ? formatRecordDate(log.decided_at) : ""}</p></td>
                <td className="p-3 whitespace-nowrap">{log.status === "onaylandi" && (log.refund ?? 0) > 0 ? formatMoney(log.refund ?? 0, r.currency) : "—"}</td>
                <td className="p-3 text-xs">{log.decided_by}</td>
                <td className="p-3 text-xs text-slate-600">{log.response ?? ""}</td>
              </tr>); })}</tbody>
        </table></div>
      </Card>
    </>
  );
}
