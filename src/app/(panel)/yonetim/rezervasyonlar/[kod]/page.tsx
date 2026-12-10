import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageTitle, StatusPill } from "@/components/admin/ui";
import { getBoardingPoints, isDayTrip } from "@/data/tours";
import { audit } from "@/lib/audit";
import { requirePerm } from "@/lib/auth";
import { decryptField } from "@/lib/crypto";
import { fmtPhone, waLink } from "@/lib/customers";
import { one, type ReservationRow } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { extraPassengers, formatBirth, formatRecordDate } from "@/lib/passenger-export";
import { formatMoney, roomLabel } from "@/lib/pricing";
import { can } from "@/lib/roles";
import { maskId } from "@/lib/validate";
import { handleCancelRequest, moveReservation, updatePassengers, updateReservation } from "@/lib/admin-ops";
import { refundPercent, suggestedRefund } from "@/lib/cancel";
import { daysUntil } from "@/lib/format";
import { getTourBySlug } from "@/lib/tour-store";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rezervasyon", robots: { index: false, follow: false } };
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";

export default async function ReservationAdminPage({ params, searchParams }: PageProps<"/yonetim/rezervasyonlar/[kod]">) {
  const adm = await requirePerm("rezervasyon");
  const { kod } = await params;
  const sp = await searchParams;
  if (!/^NK[0-9A-F]{14}$/.test(kod)) notFound();
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", kod);
  if (!r) notFound();
  const canWrite = can(adm.role, "rezervasyon.yaz");
  const reveal = sp.goster === "1" && can(adm.role, "kimlik");
  if (reveal) audit(adm.username, "kimlik.goruntule", kod);
  const idText = (enc: string | null) => { if (!enc) return "-"; const v = decryptField(enc); return reveal ? v : maskId(v); };
  const pax = [{ name: r.name, type: r.id_type, id: idText(r.id_no_enc), dob: formatBirth(r.birth_date), tc: r.lead_tc_enc ? idText(r.lead_tc_enc) : "" }, ...extraPassengers(r).map((p) => ({ name: p.name, type: p.idType, id: idText(p.idNoEnc), dob: formatBirth(p.dob), tc: p.tcEnc ? idText(p.tcEnc) : "" }))];
  const tour = getTourBySlug(r.tour_slug);
  const boarding = tour ? getBoardingPoints(tour) : [];
  if (r.boarding && !boarding.includes(r.boarding)) boarding.push(r.boarding);
  const days = daysUntil(r.departure);
  const dayTrip = tour ? isDayTrip(tour) : false;
  const refundRule = tour?.cancelRule ?? dayTrip;
  const paidAmount = r.payment_status === "odendi" ? r.total : 0;
  const others = (tour?.departures ?? []).filter((d) => d !== r.departure);
  return (
    <>
      <PageTitle title={`Rezervasyon ${r.code}`} sub={`${r.tour_title} · ${formatDate(r.departure)}`} actions={<div className="flex gap-2"><Link href="/yonetim/rezervasyonlar" className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">← Liste</Link><Link href={`/rezervasyon/${r.code}`} target="_blank" className="inline-flex h-11 items-center rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">Müşteri sayfası</Link></div>} />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Değişiklikler kaydedildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      {r.cancel_requested_at && r.status !== "iptal" && (
        <section role="alert" className="mb-6 rounded-2xl bg-amber-50 p-5 ring-1 ring-amber-300">
          <h2 className="font-bold text-amber-900">Müşteri iptal talebi ({formatRecordDate(r.cancel_requested_at)}) · <Link href="/yonetim/iptal-talepleri" className="underline">İptal talepleri ekranı</Link></h2>
          {r.cancel_reason && <p className="mt-1 text-sm text-amber-900">Neden: {r.cancel_reason}</p>}
          <p className="mt-1 text-sm text-amber-900">Harekete {days} gün var; {tour?.cancelRule ? "tura özel politikaya göre" : dayTrip ? "günübirlik tur politikasına göre" : "standart politikaya göre"} iade oranı %{refundPercent(days, refundRule)}{paidAmount > 0 ? ` → önerilen iade ${formatMoney(suggestedRefund(paidAmount, days, refundRule), r.currency)}` : " (ödeme alınmadığı için iade yok)"}.</p>
          {canWrite && (
            <div className="mt-3 flex flex-wrap items-end gap-3">
              <form action={handleCancelRequest} className="flex flex-wrap items-end gap-3">
                <input type="hidden" name="code" value={r.code} /><input type="hidden" name="decision" value="onayla" />
                {paidAmount > 0 && <div><label className={lab} htmlFor="crefund">İade tutarı ({r.currency})</label><input id="crefund" name="refund" defaultValue={suggestedRefund(paidAmount, days, refundRule)} inputMode="decimal" className={inp + " w-40"} /></div>}
                <button className="h-11 rounded-xl bg-rose-600 px-5 text-sm font-bold text-white">İptal et{paidAmount > 0 ? " ve iadeyi kaydet" : ""}</button>
              </form>
              <form action={handleCancelRequest} className="flex flex-wrap items-end gap-3"><input type="hidden" name="code" value={r.code} /><input type="hidden" name="decision" value="reddet" /><div><label className={lab} htmlFor="cmsg">Ret açıklaması (müşteriye gider)</label><input id="cmsg" name="message" required minLength={5} maxLength={600} className={inp + " w-72"} /></div><button className="h-11 rounded-xl bg-white px-5 text-sm font-semibold text-navy ring-1 ring-black/10">Talebi reddet</button></form>
            </div>
          )}
        </section>
      )}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <Card title="Müşteri ve rezervasyon bilgileri">
            <form action={updateReservation} className="grid gap-4 p-5 md:grid-cols-2">
              <input type="hidden" name="code" value={r.code} />
              <div><label className={lab} htmlFor="name">İletişim kişisi</label><input id="name" name="name" defaultValue={r.name} required disabled={!canWrite} className={inp} /></div>
              <div><label className={lab} htmlFor="phone">Telefon</label><input id="phone" name="phone" defaultValue={fmtPhone(r.phone)} required disabled={!canWrite} className={inp} /></div>
              <div><label className={lab} htmlFor="email">E-posta</label><input id="email" name="email" type="email" defaultValue={r.email} required disabled={!canWrite} className={inp} /></div>
              <div><label className={lab} htmlFor="boarding">Biniş noktası</label><select id="boarding" name="boarding" defaultValue={r.boarding ?? ""} disabled={!canWrite} className={inp}>{boarding.map((b) => <option key={b}>{b}</option>)}</select></div>
              <div><label className={lab} htmlFor="status">Rezervasyon durumu</label><select id="status" name="status" defaultValue={r.status} disabled={!canWrite} className={inp}><option value="beklemede">Beklemede</option><option value="onaylandi">Onaylandı</option><option value="iptal">İptal</option></select></div>
              <div><label className={lab} htmlFor="payment">Ödeme durumu</label><select id="payment" name="payment" defaultValue={r.payment_status} disabled={!canWrite} className={inp}><option value="bekliyor">Ödeme bekliyor</option><option value="odendi">Ödendi</option><option value="iade">İade edildi</option></select></div>
              <div><label className={lab} htmlFor="refund">İade edilen tutar ({r.currency})</label><input id="refund" name="refund" inputMode="decimal" defaultValue={r.refund_amount || ""} placeholder="0 — tam iade için toplam tutarı yazın" disabled={!canWrite} className={inp} /></div>
              <div className="md:col-span-2"><label className={lab} htmlFor="note">Dahili not (müşteri görmez)</label><textarea id="note" name="note" rows={3} defaultValue={r.note ?? ""} disabled={!canWrite} className="w-full rounded-lg border bg-white p-3 text-sm" /></div>
              {canWrite && <div className="md:col-span-2 flex justify-end"><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white hover:bg-navy-light">Kaydet</button></div>}
            </form>
          </Card>
          {canWrite && r.status !== "iptal" && (
            <Card title="Yolcu bilgilerini düzenle">
              <form action={updatePassengers} className="space-y-3 p-5">
                <input type="hidden" name="code" value={r.code} />
                {pax.map((p, i) => (
                  <div key={i} className="grid gap-2 md:grid-cols-[1fr_8rem_1fr]">
                    <div><label className={lab} htmlFor={`name_${i}`}>{i + 1}. yolcu ad soyad</label><input id={`name_${i}`} name={`name_${i}`} defaultValue={p.name} required className={inp} /></div>
                    <div><label className={lab} htmlFor={`type_${i}`}>Tür</label><select id={`type_${i}`} name={`type_${i}`} defaultValue={p.type === "pasaport" ? "pasaport" : "tc"} className={inp}><option value="tc">T.C.</option><option value="pasaport">Pasaport</option></select></div>
                    <div><label className={lab} htmlFor={`id_${i}`}>Yeni kimlik/pasaport no</label><input id={`id_${i}`} name={`id_${i}`} autoComplete="off" placeholder="boş bırakılırsa değişmez" className={inp} /></div>
                  </div>
                ))}
                <div className="flex justify-end"><button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Yolcuları kaydet</button></div>
              </form>
            </Card>
          )}
          {canWrite && r.status !== "iptal" && others.length > 0 && (
            <Card title="Başka hareket tarihine taşı">
              <form action={moveReservation} className="flex flex-wrap items-end gap-3 p-5">
                <input type="hidden" name="code" value={r.code} />
                <div><label className={lab} htmlFor="mdate">Yeni tarih (şu an {formatDate(r.departure)})</label><select id="mdate" name="date" className={inp + " w-60"}>{others.map((d) => <option key={d} value={d}>{formatDate(d)}</option>)}</select></div>
                <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Taşı</button>
                <p className="w-full text-xs text-slate-500">Yeni tarihte {r.people} kişilik yer yoksa taşıma yapılmaz.</p>
              </form>
            </Card>
          )}
          <Card title={`Yolcular (${pax.length})`}>
            <ul className="divide-y">{pax.map((p, i) => <li key={i} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm"><span className="font-semibold text-navy">{p.name}{i === 0 && <span className="ml-2 text-xs font-normal text-slate-500">(iletişim kişisi)</span>}</span><span className="text-right"><span className="font-mono">{p.type === "pasaport" ? "Pasaport" : "T.C."}: {p.id}</span>{p.tc && <span className="block font-mono">T.C.: {p.tc}</span>}{p.dob && <span className="block text-xs text-slate-500">Doğum: {p.dob}</span>}</span></li>)}</ul>
            {can(adm.role, "kimlik") && <div className="border-t p-3 text-right">{reveal ? <Link href={`/yonetim/rezervasyonlar/${r.code}`} className="text-sm font-semibold text-navy underline">Maskele</Link> : <Link href={`/yonetim/rezervasyonlar/${r.code}?goster=1`} className="text-sm font-semibold text-navy underline">Kimlik numaralarını göster (kayda alınır)</Link>}</div>}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Ödeme">
            <dl className="space-y-2 p-5 text-sm">
              <div className="flex justify-between"><dt className="text-slate-500">Toplam</dt><dd className="font-extrabold text-navy">{formatMoney(r.total, r.currency)}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Yetişkin fiyatı</dt><dd>{formatMoney(r.unit_price, r.currency)}</dd></div>
              {r.hotel && <div className="flex justify-between gap-3"><dt className="text-slate-500">Otel</dt><dd className="text-right">{r.hotel}</dd></div>}
              {r.room_type && <div className="flex justify-between"><dt className="text-slate-500">Oda tipi</dt><dd>{roomLabel(r.room_type)}</dd></div>}
              <div className="flex justify-between"><dt className="text-slate-500">Kişi</dt><dd>{r.people}{r.children > 0 && ` (${r.children} çocuk)`}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Satış anı kuru</dt><dd>{r.currency === "TRY" ? "—" : `1 ${r.currency} = ₺${r.fx_rate}`}</dd></div>
              <div className="flex justify-between"><dt className="text-slate-500">Yöntem</dt><dd>{r.online ? "Kart (iyzico)" : "Havale / EFT"}</dd></div>
              {r.payment_id && <div className="flex justify-between"><dt className="text-slate-500">iyzico işlem no</dt><dd className="font-mono">{r.payment_id}</dd></div>}
              {r.installment && <div className="flex justify-between"><dt className="text-slate-500">Taksit</dt><dd>{r.installment}</dd></div>}
              {r.paid_at && <div className="flex justify-between"><dt className="text-slate-500">Ödeme tarihi</dt><dd>{formatRecordDate(r.paid_at)}</dd></div>}
              <div className="flex justify-between"><dt className="text-slate-500">Kayıt</dt><dd>{formatRecordDate(r.created_at)}</dd></div>
              <div className="flex gap-1 pt-1"><StatusPill value={r.status} /><StatusPill value={r.payment_status} /></div>
            </dl>
            <p className="border-t p-4 text-xs text-slate-500">Kart ödemesinin iyzico üzerinden iadesi şimdilik iyzico panelinden yapılır; burada iade tutarı yalnızca kayıt/kâr hesabı içindir.</p>
          </Card>
          <Card title="İletişim"><div className="flex flex-wrap gap-2 p-5"><a href={`tel:+${r.phone}`} className="inline-flex h-10 items-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-navy">Ara</a><a href={waLink(r.phone)} target="_blank" rel="noopener noreferrer" className="inline-flex h-10 items-center rounded-full bg-emerald-100 px-4 text-sm font-semibold text-emerald-800">WhatsApp</a><a href={`mailto:${r.email}`} className="inline-flex h-10 items-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-navy">E-posta</a><Link href={`/yonetim/musteriler/${r.phone}`} className="inline-flex h-10 items-center rounded-full bg-slate-100 px-4 text-sm font-semibold text-navy">Müşteri geçmişi</Link></div></Card>
        </div>
      </div>
    </>
  );
}
