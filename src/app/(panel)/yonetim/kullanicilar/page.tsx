import type { Metadata } from "next";
import { Card, PageTitle, th } from "@/components/admin/ui";
import { createAdminUser, updateAdminUser } from "@/lib/admin-ops";
import { requirePerm, envAdminName } from "@/lib/auth";
import { all } from "@/lib/db";
import { formatRecordDate } from "@/lib/passenger-export";
import { ROLE_NAMES, ROLES } from "@/lib/roles";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Kullanıcılar", robots: { index: false, follow: false } };
const inp = "h-10 rounded-lg border bg-white px-3 text-sm";
const lab = "mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500";
const roleHelp: Record<string, string> = { yonetici: "Her şey", satis: "Rezervasyon, müşteri, kimlik, mesaj, operasyon, tur görüntüleme", muhasebe: "Rezervasyon/müşteri görüntüleme, kazanç-zarar, gider girişi", izleyici: "Özet, tur, operasyon ve finans (salt okunur; müşteri verisi yok)" };

export default async function UsersPage({ searchParams }: PageProps<"/yonetim/kullanicilar">) {
  await requirePerm("kullanici");
  const sp = await searchParams;
  const users = all<{ username: string; name: string; role: string; active: number; created_at: string }>("SELECT username, name, role, active, created_at FROM admin_users ORDER BY id");
  return (
    <>
      <PageTitle title="Yönetim Kullanıcıları" sub="Çalışanlarınıza ayrı hesap ve yetki verin" />
      {sp.eklendi && <p role="status" className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-semibold text-emerald-800">Kullanıcı eklendi.</p>}
      {typeof sp.hata === "string" && <p role="alert" className="mb-4 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700">{sp.hata}</p>}
      <form action={createAdminUser} className="mb-6 grid gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 md:grid-cols-2 xl:grid-cols-5">
        <h2 className="font-bold text-navy md:col-span-2 xl:col-span-5">Yeni kullanıcı</h2>
        <div><label className={lab} htmlFor="username">Kullanıcı adı</label><input id="username" name="username" required className={`${inp} w-full`} autoComplete="off" /></div>
        <div><label className={lab} htmlFor="name">Ad soyad</label><input id="name" name="name" required className={`${inp} w-full`} /></div>
        <div><label className={lab} htmlFor="role">Rol</label><select id="role" name="role" className={`${inp} w-full`}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}</select></div>
        <div><label className={lab} htmlFor="password">Parola (en az 10 karakter)</label><input id="password" name="password" type="password" required minLength={10} autoComplete="new-password" className={`${inp} w-full`} /></div>
        <div className="flex items-end"><button className="h-10 w-full rounded-xl bg-navy px-5 text-sm font-bold text-white">Ekle</button></div>
      </form>
      <Card title="Hesaplar"><div className="overflow-x-auto"><table className="w-full min-w-[820px] text-sm">
        <thead className="bg-slate-50"><tr><th className={th}>Kullanıcı</th><th className={th}>Rol</th><th className={th}>Durum / yeni parola</th><th className={th}>Oluşturma</th></tr></thead>
        <tbody className="divide-y">
          <tr><td className="p-3"><b className="text-navy">{envAdminName()}</b> <span className="text-xs text-slate-500">(sunucu hesabı)</span></td><td className="p-3">Yönetici</td><td className="p-3 text-xs text-slate-500">Parola sunucuda ADMIN_PASSWORD ile yönetilir</td><td className="p-3">—</td></tr>
          {users.map((u) => (
            <tr key={u.username}><td className="p-3"><b className="text-navy">{u.username}</b><p className="text-xs text-slate-500">{u.name}</p></td>
              <td colSpan={2} className="p-3"><form action={updateAdminUser} className="flex flex-wrap items-center gap-2"><input type="hidden" name="username" value={u.username} />
                <select name="role" defaultValue={u.role} aria-label="Rol" className={inp}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_NAMES[r]}</option>)}</select>
                <select name="active" defaultValue={String(u.active)} aria-label="Durum" className={inp}><option value="1">Aktif</option><option value="0">Pasif</option></select>
                <input name="password" type="password" placeholder="yeni parola (ops.)" autoComplete="new-password" className={inp} />
                <button className="h-10 rounded-lg bg-navy px-4 text-xs font-bold text-white">Kaydet</button></form></td>
              <td className="p-3 text-xs text-slate-500">{formatRecordDate(u.created_at)}</td></tr>))}</tbody></table></div></Card>
      <Card title="Rollerin yetkileri" className="mt-6"><ul className="divide-y text-sm">{ROLES.map((r) => <li key={r} className="flex flex-wrap gap-2 p-4"><b className="w-28 text-navy">{ROLE_NAMES[r]}</b><span className="text-slate-600">{roleHelp[r]}</span></li>)}</ul></Card>
    </>
  );
}
