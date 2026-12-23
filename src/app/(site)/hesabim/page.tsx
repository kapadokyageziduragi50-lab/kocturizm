import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/shared/PageHero";
import { getUser } from "@/lib/auth";
import { all, type ReservationRow } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { formatMoney } from "@/lib/pricing";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hesabım", robots: { index: false } };

const statusLabel = { beklemede: "Onay bekliyor", onaylandi: "Onaylandı", iptal: "İptal edildi" } as const;

export default async function AccountPage() {
  const user = await getUser();
  if (!user)
    return (<><PageHero title="Hesabım" crumb="Hesabım" /><div className="mx-auto max-w-xl px-4 py-16 text-center text-slate-700">Rezervasyonlarınızı görmek için lütfen sağ üstten <strong>giriş yapın</strong> veya üye olun.</div></>);
  // Yalnızca bu hesapla yapılanlar: e-posta doğrulanmadığı için e-posta eşleşmesiyle listelemek başkasının rezervasyonunu açardı
  const list = all<ReservationRow>("SELECT * FROM reservations WHERE user_id = ? ORDER BY id DESC", user.id);
  return (
    <>
      <PageHero title={`Merhaba, ${user.name.split(" ")[0]}`} crumb="Hesabım" description={user.email} />
      <div className="mx-auto max-w-4xl px-4 py-10">
        <h2 className="mb-4 text-xl font-extrabold text-navy">Rezervasyonlarım</h2>
        {list.length === 0 ? <p className="rounded-2xl border border-dashed p-8 text-center text-slate-600">Henüz rezervasyonunuz yok. <Link href="/turlar" className="font-semibold text-navy underline">Turlara göz atın.</Link><br /><span className="mt-2 inline-block text-sm">Üye girişi yapmadan oluşturduğunuz rezervasyonlar burada görünmez; rezervasyon kodunuzla bize ulaşabilirsiniz.</span></p> : (
          <ul className="space-y-3">{list.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border bg-white p-4">
              <div><p className="font-bold text-navy">{r.tour_title}</p><p className="text-sm text-slate-600">{formatDate(r.departure)} · {r.people} kişi · <span className="font-bold text-action">{formatMoney(r.total, r.currency)}</span></p><p className="text-xs text-slate-500">{statusLabel[r.status]} · {r.code}</p></div>
              <Link href={`/rezervasyon/${r.code}`} className="inline-flex h-10 items-center rounded-lg bg-navy px-4 text-sm font-bold text-white">Görüntüle</Link>
            </li>))}</ul>
        )}
      </div>
    </>
  );
}
