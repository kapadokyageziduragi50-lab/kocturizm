import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageTitle } from "@/components/admin/ui";
import { changeOwnPassword } from "@/lib/admin-ops";
import { getAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { ROLE_NAMES } from "@/lib/roles";
import { getTotpSecret } from "@/lib/admin-2fa";
import { disableTotp, enableTotp } from "@/lib/admin-2fa-actions";
import { newTotpSecret, otpauthUri } from "@/lib/totp";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Hesabım", robots: { index: false, follow: false } };
const inp = "h-11 w-full rounded-lg border bg-white px-3 text-sm";

export default async function AccountPage({ searchParams }: PageProps<"/yonetim/hesap">) {
  const a = await getAdmin();
  if (!a) redirect("/yonetim");
  const sp = await searchParams;
  const has = !!getTotpSecret(a.username);
  const setup = !has && sp.kur ? newTotpSecret() : null;
  return (
    <>
      <PageTitle title="Hesabım" sub={`${a.username} · ${ROLE_NAMES[a.role]}`} />
      {sp.kaydedildi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Parolanız değiştirildi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      {sp.iki && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">İki adımlı doğrulama {sp.iki === "acildi" ? "açıldı" : "kapatıldı"}.</p>}
      <Card title="İki adımlı doğrulama (Google Authenticator vb.)" className="mb-6 max-w-xl">
        <div className="space-y-3 p-5 text-sm">
          {has ? (
            <form action={disableTotp} className="space-y-3"><p className="text-emerald-700 font-semibold">Açık. Girişte parolaya ek olarak 6 haneli kod istenir.</p>
              <label htmlFor="c2" className="block text-xs font-bold uppercase text-slate-500">Kapatmak için güncel kod</label><input id="c2" name="code" inputMode="numeric" maxLength={6} required className="h-11 w-full rounded-lg border px-3" /><button className="h-11 rounded-xl border px-6 font-bold text-rose-700">Kapat</button></form>
          ) : setup ? (
            <form action={enableTotp} className="space-y-3"><input type="hidden" name="secret" value={setup} />
              <p>Doğrulama uygulamanızda <b>zaman tabanlı</b> yeni hesap ekleyip bu anahtarı girin:</p>
              <p className="break-all rounded-lg bg-slate-100 p-3 font-mono text-base font-bold tracking-wider">{setup}</p>
              <p className="break-all text-xs text-slate-500">veya URI: {otpauthUri(setup, a.username, "Nigkoc Turizm")}</p>
              <label htmlFor="c1" className="block text-xs font-bold uppercase text-slate-500">Uygulamadaki 6 haneli kod</label><input id="c1" name="code" inputMode="numeric" maxLength={6} required className="h-11 w-full rounded-lg border px-3" /><button className="h-11 rounded-xl bg-navy px-6 font-bold text-white">Etkinleştir</button></form>
          ) : <><p className="text-slate-600">Kapalı. Yönetim hesabınızı ek bir kodla koruyun.</p><Link href="/yonetim/hesap?kur=1" className="inline-flex h-11 items-center rounded-xl bg-navy px-6 font-bold text-white">Kurulumu başlat</Link></>}
        </div>
      </Card>
      <Card title="Parola değiştir" className="max-w-xl">
        {a.env ? <p className="p-5 text-sm text-slate-600">Bu hesabın parolası sunucu ortam değişkenindedir (<code>ADMIN_PASSWORD</code>). Değiştirmek için sunucu ayarını güncelleyin.</p> : (
          <form action={changeOwnPassword} className="space-y-4 p-5">
            <div><label htmlFor="current" className="mb-1 block text-xs font-bold uppercase text-slate-500">Mevcut parola</label><input id="current" name="current" type="password" required autoComplete="current-password" className={inp} /></div>
            <div><label htmlFor="next" className="mb-1 block text-xs font-bold uppercase text-slate-500">Yeni parola (en az 10 karakter)</label><input id="next" name="next" type="password" required minLength={10} autoComplete="new-password" className={inp} /></div>
            <button className="h-11 rounded-xl bg-navy px-6 text-sm font-bold text-white">Değiştir</button>
          </form>)}
      </Card>
    </>
  );
}
