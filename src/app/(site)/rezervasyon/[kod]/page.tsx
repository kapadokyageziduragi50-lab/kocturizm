import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { isRental, pickHotel } from "@/data/tours";
import { PageHero } from "@/components/shared/PageHero";
import { PrintButton } from "@/components/shared/PrintButton";
import { getLegalDoc } from "@/data/legal";
import { one, type ReservationRow } from "@/lib/db";
import { getTourBySlug } from "@/lib/tour-store";
import { holdExpired, seatsMap } from "@/lib/seats";
import { formatMoney, roomLabel } from "@/lib/pricing";
import { getRates } from "@/lib/fx";
import { latestCancelDecision } from "@/lib/cancel-requests";
import { CancelRequest } from "@/components/booking/CancelRequest";
import { iyzicoConfigured } from "@/lib/iyzico";
import { underReview } from "@/lib/payments";
import { BookingForm } from "@/components/booking/BookingForm";
import { PayButton } from "@/components/payment/PayButton";
import { CheckCircle2, XCircle } from "lucide-react";
import { formatDate, hasPrice } from "@/lib/format";
import { getCompany } from "@/lib/site-settings";
import { ReviewForm } from "@/components/tours/ReviewForm";
import { reviewFor } from "@/lib/content-store";
import { decryptField } from "@/lib/crypto";
import { maskId } from "@/lib/validate";
import { extraPassengers, formatRecordDate, paymentLabel } from "@/lib/passenger-export";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Rezervasyon", robots: { index: false, follow: false } };

const statusLabel = { beklemede: "Onay bekliyor", onaylandi: "Onaylandı", iptal: "İptal edildi" } as const;

export default async function ReservationRoute({ params, searchParams }: PageProps<"/rezervasyon/[kod]">) {
  const key = (await params).kod;
  const sp = await searchParams;
  if (/^NK[0-9A-F]{14}$/i.test(key)) return <ReservationView code={key.toUpperCase()} sp={sp} />;
  const tour = getTourBySlug(key);
  if (!tour) notFound();
  if (isRental(tour) || !hasPrice(tour) || tour.departures.length === 0) redirect(`/turlar/${tour.slug}`);
  const pick = (k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
  const adults = Math.floor(Number(pick("kisi")));
  const children = Math.floor(Number(pick("cocuk")));
  return (
    <>
      <PageHero title="Rezervasyon" crumb="Rezervasyon" description={tour.title} />
      <div className="mx-auto max-w-7xl px-4 py-8">
        <BookingForm tour={tour} seats={seatsMap(tour)} rates={await getRates()} online={iyzicoConfigured()} initial={{ date: pick("tarih"), adults: adults >= 1 && adults <= 10 ? adults : undefined, children: children >= 1 && children <= 9 ? children : undefined, hotel: pick("otel") !== undefined ? (pickHotel(tour, pick("otel")) ?? undefined) : undefined }} />
      </div>
    </>
  );
}

type SP = Record<string, string | string[] | undefined>;

async function ReservationView({ code, sp }: { code: string; sp: SP }) {
  const company = getCompany();
  const r = one<ReservationRow>("SELECT * FROM reservations WHERE code = ?", code);
  if (!r) notFound();
  const cancelAnswer = latestCancelDecision(r.code);
  const review = r.payment_status === "bekliyor" && underReview(r.code);
  const confirmed = r.status === "onaylandi";
  const contract = getLegalDoc("paket-tur-sozlesmesi")!;
  const rows: [string, string][] = [
    ["Rezervasyon kodu", r.code], ["Tur", r.tour_title], ["Hareket tarihi", formatDate(r.departure)], ["Kişi sayısı", r.children > 0 ? `${r.people - r.children} yetişkin, ${r.children} çocuk` : String(r.people)],
    ["Yetişkin fiyatı", formatMoney(r.unit_price, r.currency)], ["Toplam (KDV dahil)", formatMoney(r.total, r.currency)], ["Ad soyad", r.name], ["Telefon", r.phone], ["E-posta", r.email],
    [r.id_type === "pasaport" ? "Pasaport No" : "T.C. Kimlik No", r.id_no_enc ? maskId(decryptField(r.id_no_enc)) : "-"], ...(r.lead_tc_enc ? [["T.C. Kimlik No", maskId(decryptField(r.lead_tc_enc))] as [string, string]] : []), ["Biniş noktası", r.boarding ?? "-"], ...(r.hotel ? [["Otel", r.hotel] as [string, string]] : []), ...(r.room_type ? [["Oda tipi", roomLabel(r.room_type)] as [string, string]] : []), ...extraPassengers(r).map((p, i): [string, string] => [`${i + 2}. yolcu`, `${p.name} · ${maskId(decryptField(p.idNoEnc))}${p.tcEnc ? ` · T.C. ${maskId(decryptField(p.tcEnc))}` : ""}`]), ["Durum", statusLabel[r.status]], ["Ödeme durumu", paymentLabel(r)],
  ];
  return (
    <>
      <div className="print:hidden"><PageHero title="Rezervasyonunuz" crumb="Rezervasyon" /></div>
      <article className="mx-auto max-w-3xl px-4 py-10">
        {r.payment_status === "odendi" ? (
          <section className="mb-5 rounded-2xl border-2 border-emerald-300 bg-emerald-50 p-6 text-center" role="status">
            <CheckCircle2 className="mx-auto mb-2 size-14 text-emerald-600" aria-hidden />
            <h2 className="text-2xl font-extrabold text-emerald-800">{confirmed ? "Rezervasyon Başarılı" : "Ödemeniz Alındı"}</h2>
            <p className="mt-1 text-sm text-emerald-900">{confirmed ? "Ödemeniz alındı ve rezervasyonunuz onaylandı. Bu sayfa makbuzunuzdur; e-posta ile de bilgilendirildiniz." : "Yeriniz henüz kesinleşmedi; ekibimiz en kısa sürede sizinle iletişime geçecek."}</p>
            <dl className="mx-auto mt-4 grid max-w-md grid-cols-2 gap-1 text-left text-sm">
              <dt className="text-emerald-800/80">Ödenen tutar</dt><dd className="font-bold text-action">{formatMoney(r.total, r.currency)}</dd>
              {r.installment && r.installment > 1 && <><dt className="text-emerald-800/80">Taksit</dt><dd className="font-bold text-emerald-900">{r.installment} taksit</dd></>}
              {r.payment_id && <><dt className="text-emerald-800/80">İşlem no</dt><dd className="font-mono text-emerald-900">{r.payment_id}</dd></>}
              {r.paid_at && <><dt className="text-emerald-800/80">Ödeme tarihi</dt><dd className="text-emerald-900">{formatRecordDate(r.paid_at)}</dd></>}
            </dl>
          </section>
        ) : review ? (
          <section className="mb-5 rounded-2xl border-2 border-amber-300 bg-amber-50 p-5" role="status">
            <h2 className="text-lg font-extrabold text-amber-900">Ödemeniz inceleniyor</h2>
            <p className="mt-1 text-sm text-amber-900">Ödemeniz güvenlik incelemesinde. Lütfen tekrar ödeme yapmayın; sonucu size bildireceğiz.</p>
          </section>
        ) : sp.odeme === "hata" ? (
          <section className="mb-5 rounded-2xl border-2 border-rose-300 bg-rose-50 p-5" role="alert">
            <XCircle className="mb-1 size-8 text-rose-600" aria-hidden />
            <h2 className="text-lg font-extrabold text-rose-800">Ödeme tamamlanamadı</h2>
            <p className="mt-1 text-sm text-rose-900">{typeof sp.m === "string" ? sp.m.slice(0, 160) : "Ödeme alınamadı."} Rezervasyonunuz kayıtlı; aşağıdan tekrar deneyebilir veya havale/EFT ile ödeyebilirsiniz.</p>
          </section>
        ) : null}
        <h1 className="hidden text-2xl font-bold print:block">{company.legalName} — Rezervasyon Belgesi</h1>
        <dl className="divide-y rounded-2xl border bg-white">
          {rows.map(([k, v]) => <div key={k} className="grid grid-cols-3 gap-2 p-3 text-sm"><dt className="font-semibold text-slate-500">{k}</dt><dd className={`col-span-2 ${/fiyat|Toplam/.test(k) ? "font-bold text-action" : "font-medium text-navy"}`}>{v}</dd></div>)}
        </dl>
        {r.payment_status !== "odendi" && <p className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900">Bu belge bir <strong>rezervasyon talebidir</strong>. Ödeme onaylanana kadar yeriniz kesinleşmiş sayılmaz; temsilcimiz sözleşme imzası için sizinle iletişime geçecektir.</p>}
        {r.payment_status === "bekliyor" && r.status !== "iptal" && !review && iyzicoConfigured() && (
          <section className="mt-4 rounded-2xl border-2 border-navy/15 bg-white p-5 text-sm print:hidden">
            <h2 className="mb-1 text-lg font-extrabold text-navy">Kartla Öde</h2>
            <p className="mb-3 text-slate-600">Kredi/banka kartıyla güvenle ödeyin; taksit seçenekleri ödeme formunda görünür. Ödeme alınınca rezervasyonunuz anında onaylanır.</p>
            <PayButton code={r.code} />
          </section>
        )}
        {r.payment_status === "bekliyor" && r.status !== "iptal" && !review && (
          <section className="mt-4 rounded-2xl border-2 border-navy/15 bg-slate-50 p-5 text-sm">
            <h2 className="mb-2 text-lg font-extrabold text-navy">Havale / EFT ile Ödeme</h2>
            {process.env.PAYMENT_IBAN ? (
              <dl className="space-y-1">
                <div className="flex gap-2"><dt className="w-32 font-semibold text-slate-500">Hesap sahibi</dt><dd>{process.env.PAYMENT_ACCOUNT_NAME ?? company.legalName}</dd></div>
                {process.env.PAYMENT_BANK && <div className="flex gap-2"><dt className="w-32 font-semibold text-slate-500">Banka</dt><dd>{process.env.PAYMENT_BANK}</dd></div>}
                <div className="flex gap-2"><dt className="w-32 font-semibold text-slate-500">IBAN</dt><dd className="font-mono">{process.env.PAYMENT_IBAN}</dd></div>
                <div className="flex gap-2"><dt className="w-32 font-semibold text-slate-500">Tutar</dt><dd className="font-bold text-action">{formatMoney(r.total, r.currency)}</dd></div>
                <div className="flex gap-2"><dt className="w-32 font-semibold text-slate-500">Açıklama</dt><dd className="font-mono">{r.code}</dd></div>
              </dl>
            ) : <p>Ödeme bilgileri temsilcimiz tarafından size iletilecektir.</p>}
            {!!r.hold_hours && r.status === "beklemede" && <p className="mt-2 font-semibold text-navy">{holdExpired(r.code) ? `Ödeme süresi (${r.hold_hours} saat) doldu; yeriniz artık ayrılmış değil. Ödemeden önce bizimle iletişime geçin.` : `Yeriniz rezervasyondan itibaren ${r.hold_hours} saat ayrılır. Bu süre içinde ödeme yapılmazsa yer garanti edilmez.`}</p>}
            <p className="mt-2 text-xs text-slate-500">Açıklama alanına rezervasyon kodunu yazmayı unutmayın. Ödemeniz kontrol edildikten sonra durumunuz &quot;Ödendi&quot; olarak güncellenir.</p>
          </section>
        )}
        <div className="mt-4 flex flex-wrap gap-3 print:hidden"><PrintButton /><Link href={`/turlar/${r.tour_slug}`} className="inline-flex h-11 items-center rounded-xl bg-navy px-5 text-sm font-bold text-white">Tura Dön</Link></div>
        {r.status !== "iptal" && r.departure >= new Date().toISOString().slice(0, 10) && <CancelRequest code={r.code} requested={!!r.cancel_requested_at} />}
        {r.status !== "iptal" && !r.cancel_requested_at && cancelAnswer?.status === "reddedildi" && <p role="status" className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"><b>İptal talebiniz onaylanamadı; rezervasyonunuz devam ediyor.</b>{cancelAnswer.response ? ` ${cancelAnswer.response}` : ""}</p>}
        {r.status === "iptal" && <p className="mt-4 rounded-xl bg-rose-50 p-4 text-sm font-medium text-rose-800">Bu rezervasyon iptal edilmiştir.{r.refund_amount > 0 ? ` İade edilen tutar: ${formatMoney(r.refund_amount, r.currency)}.` : ""}</p>}
        {r.status !== "iptal" && !r.anonymized && r.departure < new Date().toISOString().slice(0, 10) && (!reviewFor(r.code) || sp.yorum === "ok" ? <ReviewForm code={r.code} state={typeof sp.yorum === "string" ? sp.yorum : undefined} message={typeof sp.m === "string" ? sp.m.slice(0, 160) : undefined} /> : <p id="yorum" className="mt-6 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Yorumunuz için teşekkürler.</p>)}
        <section className="mt-10">
          <h2 className="mb-3 text-xl font-extrabold text-navy">{contract.title} (Taslak)</h2>
          {contract.sections.map((s) => <div key={s.h} className="mb-4"><h3 className="font-bold text-navy">{s.h}</h3>{s.p.map((t) => <p key={t} className="text-sm text-slate-700">{t}</p>)}</div>)}
        </section>
      </article>
    </>
  );
}
