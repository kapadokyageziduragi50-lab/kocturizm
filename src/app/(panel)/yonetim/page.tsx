import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Metadata } from "next";
import Link from "next/link";
import { Lock } from "lucide-react";
import { Card, PageTitle, Stat, StatusPill, th } from "@/components/admin/ui";
import { adminLogin } from "@/lib/admin-actions";
import { getAdmin } from "@/lib/auth";
import { can } from "@/lib/roles";
import { fmtPhone, waLink } from "@/lib/customers";
import { Phone } from "lucide-react";
import { all, one, type ReservationRow } from "@/lib/db";
import { formatDate, formatPrice } from "@/lib/format";
import { formatMoney, CURRENCIES } from "@/lib/pricing";
import { getTours } from "@/lib/tour-store";
import { seatsLeft } from "@/lib/seats";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Yönetim", robots: { index: false, follow: false } };

const n = (sql: string) => Number(one<{ n: number | null }>(sql)?.n ?? 0);
/** Para birimlerini karıştırmadan toplar: "₺12.000 · €300" */
const sumBy = (where: string) => {
  const rows = all<{ currency: string; n: number }>(`SELECT currency, SUM(total) AS n FROM reservations WHERE ${where} GROUP BY currency`);
  const parts = CURRENCIES.map((c) => ({ c, v: Number(rows.find((r) => r.currency === c)?.n ?? 0) })).filter((x) => x.v > 0);
  return parts.length ? parts.map((x) => formatMoney(x.v, x.c)).join(" · ") : formatPrice(0);
};

export default async function AdminHome({ searchParams }: PageProps<"/yonetim">) {
  if (!process.env.ADMIN_PASSWORD)
    return <p className="mx-auto max-w-xl p-16 text-center text-slate-700">Yönetim paneli kapalı. Açmak için <code className="rounded bg-slate-100 px-1">ADMIN_PASSWORD</code> (ve isteğe bağlı <code className="rounded bg-slate-100 px-1">ADMIN_USERNAME</code>) ortam değişkenini tanımlayın.</p>;
  const sp = await searchParams;
  const adm = await getAdmin();
  if (!adm) {
    return (
      <div className="grid min-h-screen lg:grid-cols-2">
        <div className="hidden bg-gradient-to-br from-navy to-navy-light p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <p className="text-2xl font-extrabold">Nigkoç Turizm</p>
          <div><h1 className="text-4xl font-extrabold leading-tight">Yönetim Paneli</h1><p className="mt-3 max-w-md text-white/80">Rezervasyonları, yolcu listesini, mesajları ve turları tek yerden yönetin.</p></div>
          <p className="text-xs text-white/60">Yalnızca yetkili personel içindir.</p>
        </div>
        <div className="flex items-center justify-center bg-slate-50 p-6">
          <form action={adminLogin} className="w-full max-w-sm space-y-4 rounded-3xl bg-white p-8 shadow-xl ring-1 ring-black/5">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-navy text-white"><Lock className="size-5" aria-hidden /></span>
            <h2 className="text-2xl font-extrabold text-navy">Giriş Yap</h2>
            <div><label htmlFor="un" className="mb-1 block text-sm font-bold text-navy">Kullanıcı adı</label><input id="un" name="username" required autoComplete="username" className="h-11 w-full rounded-lg border px-3" /></div>
            <div><label htmlFor="pw" className="mb-1 block text-sm font-bold text-navy">Parola</label><input id="pw" name="password" type="password" required autoComplete="current-password" className="h-11 w-full rounded-lg border px-3" /></div>
            <div><label htmlFor="code" className="mb-1 block text-sm font-bold text-navy">Doğrulama kodu <span className="font-normal text-slate-500">(iki adımlı doğrulama açıksa)</span></label><input id="code" name="code" inputMode="numeric" autoComplete="one-time-code" maxLength={6} className="h-11 w-full rounded-lg border px-3 tracking-widest" /></div>
            {sp.hata && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{sp.hata === "2" ? "Doğrulama kodu hatalı." : "Kullanıcı adı/parola hatalı veya çok fazla deneme yapıldı."}</p>}
            <button type="submit" className="h-11 w-full rounded-xl bg-navy font-bold text-white hover:bg-navy-light">Giriş</button>
            <Link href="/" className="block text-center text-sm font-semibold text-slate-600 underline">← Siteye dön</Link>
          </form>
        </div>
      </div>
    );
  }

  const role = adm.role;
  const canFin = can(role, "finans"), canRes = can(role, "rezervasyon"), canCust = can(role, "musteri");
  const callList = canCust ? all<ReservationRow>("SELECT * FROM reservations WHERE payment_status = 'bekliyor' AND status != 'iptal' ORDER BY id LIMIT 6") : [];
  const today = new Date().toISOString().slice(0, 10);
  const stats = {
    res: n("SELECT COUNT(*) AS n FROM reservations"),
    pending: n("SELECT COUNT(*) AS n FROM reservations WHERE status = 'beklemede'"),
    people: n("SELECT SUM(people) AS n FROM reservations WHERE status != 'iptal'"),
    users: n("SELECT COUNT(*) AS n FROM users"),
    revenue: sumBy("status = 'onaylandi'"),
    paid: sumBy("payment_status = 'odendi' AND status != 'iptal'"),
    unpaid: sumBy("payment_status = 'bekliyor' AND status != 'iptal'"),
    msgs: n("SELECT COUNT(*) AS n FROM messages"),
    subs: n("SELECT COUNT(*) AS n FROM subscribers"),
  };
  const recent = all<ReservationRow>("SELECT * FROM reservations ORDER BY id DESC LIMIT 8");
  const byTour = all<{ tour_slug: string; n: number }>("SELECT tour_slug, SUM(people) AS n FROM reservations WHERE status != 'iptal' GROUP BY tour_slug ORDER BY n DESC");
  const max = Math.max(1, ...byTour.map((r) => r.n));
  const tours = getTours();
  const nextDeps = tours.flatMap((t) => t.departures.slice(0, 1).map((d) => ({ t, d, left: seatsLeft(t, d) }))).sort((a, b) => a.d.localeCompare(b.d)).slice(0, 8);

  return (
    <>
      <PageTitle title="Özet" sub={`Bugün: ${formatDate(today)}`} actions={can(role, "kimlik") && <Link href="/admin/yolcular" className="inline-flex h-11 items-center rounded-xl bg-emerald-600 px-5 text-sm font-bold text-white hover:bg-emerald-700">Yolcu Listesi / Excel</Link>} />
      {sp.yetki && <p role="alert" className="mb-4 rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">Bu sayfa için yetkiniz yok.</p>}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-6">
        {canRes && <Stat label="Rezervasyon" value={stats.res} hint={`${stats.people} aktif yolcu`} />}
        {canRes && <Stat label="Onay bekleyen" value={stats.pending} tone="amber" />}
        {canFin && <Stat label="Onaylı ciro" value={stats.revenue} tone="emerald" />}
        {canFin && <Stat label="Tahsil edilen" value={stats.paid} tone="emerald" hint={`Bekleyen: ${stats.unpaid}`} />}
        {canCust && <Stat label="Üye" value={stats.users} tone="sky" />}
        {can(role, "mesaj") && <Stat label="Mesaj / Abone" value={`${stats.msgs} / ${stats.subs}`} tone="sky" />}
      </div>
      <div className="mt-6 grid gap-6 2xl:grid-cols-3">
        {canRes && <Card title="Son rezervasyonlar" className="2xl:col-span-2">
          <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm">
            <thead className="bg-slate-50"><tr><th className={th}>Kod</th><th className={th}>Tur</th><th className={th}>Müşteri</th><th className={th}>Tutar</th><th className={th}>Durum</th></tr></thead>
            <tbody className="divide-y">{recent.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-slate-500">Henüz rezervasyon yok.</td></tr>}
              {recent.map((r) => (<tr key={r.id}><td className="p-3 font-mono text-xs"><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="underline">{r.code}</Link></td><td className="p-3"><p className="font-semibold text-navy">{r.tour_title}</p><p className="text-xs text-slate-500">{formatDate(r.departure)} · {r.people} kişi</p></td><td className="p-3">{r.name}</td><td className="p-3">{formatMoney(r.total, r.currency)}</td><td className="space-x-1 p-3"><StatusPill value={r.status} /><StatusPill value={r.payment_status} /></td></tr>))}</tbody></table></div>
          <div className="border-t p-3 text-right"><Link href="/yonetim/rezervasyonlar" className="text-sm font-semibold text-navy hover:underline">Tümünü yönet →</Link></div>
        </Card>}
        <Card title="Tura göre yolcu sayısı">
          <ul className="space-y-3 p-5">{byTour.length === 0 && <li className="text-sm text-slate-500">Veri yok.</li>}
            {byTour.map((r) => (<li key={r.tour_slug}><div className="mb-1 flex justify-between gap-2 text-sm"><span className="truncate text-slate-700">{tours.find((t) => t.slug === r.tour_slug)?.title ?? r.tour_slug}</span><b className="text-navy">{r.n}</b></div><div className="h-2 rounded-full bg-slate-100"><div className="h-2 rounded-full bg-navy" style={{ width: `${(r.n / max) * 100}%` }} /></div></li>))}</ul>
        </Card>
      </div>
      {callList.length > 0 && (
        <Card title="Bugün aranacaklar (ödemesi bekleyen rezervasyonlar)" className="mt-6">
          <ul className="divide-y">{callList.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 p-4 text-sm">
              <span><Link href={`/yonetim/rezervasyonlar/${r.code}`} className="font-semibold text-navy underline">{r.name}</Link> · {r.tour_title} · {formatDate(r.departure)} · <b>{formatMoney(r.total, r.currency)}</b></span>
              <span className="flex items-center gap-2"><span className="font-mono">{fmtPhone(r.phone)}</span>
                <a href={`tel:+${r.phone}`} aria-label={`${r.name} ara`} className="inline-flex size-9 items-center justify-center rounded-full bg-slate-100 text-navy"><Phone className="size-4" /></a>
                <a href={waLink(r.phone)} target="_blank" rel="noopener noreferrer" aria-label={`${r.name} WhatsApp`} className="inline-flex size-9 items-center justify-center rounded-full bg-emerald-100 text-emerald-700"><WhatsAppIcon className="size-4" /></a></span>
            </li>))}</ul>
        </Card>
      )}
      <Card title="Yaklaşan hareketler ve kalan koltuk" className="mt-6">
        <div className="grid gap-px bg-slate-100 sm:grid-cols-2 xl:grid-cols-4">{nextDeps.map(({ t, d, left }) => (
          <div key={t.slug} className="bg-white p-4"><p className="line-clamp-2 text-sm font-semibold text-navy">{t.title}</p><p className="mt-1 text-xs text-slate-500">{formatDate(d)}</p><p className={left <= 3 ? "mt-2 font-bold text-rose-600" : "mt-2 font-bold text-emerald-700"}>{left} koltuk kaldı</p></div>))}</div>
      </Card>
    </>
  );
}
