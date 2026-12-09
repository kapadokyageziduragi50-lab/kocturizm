import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { AdminNav } from "@/components/admin/AdminNav";
import { adminLogout } from "@/lib/admin-actions";
import { getAdmin } from "@/lib/auth";
import { one } from "@/lib/db";
import { ROLE_NAMES, ROLES, can, type Perm } from "@/lib/roles";
import { getCompany } from "@/lib/site-settings";

export const dynamic = "force-dynamic";

/** Yönetim kabuğu: site başlığı/altlığı yok; ekranın tamamını kullanır (sol menü + tam genişlik içerik). */
export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const company = getCompany();
  const admin = await getAdmin();
  if (!admin) return <main className="flex-1">{children}</main>;
  const allPerms: Perm[] = ["ozet", "rezervasyon", "rezervasyon.yaz", "musteri", "kimlik", "finans", "finans.yaz", "tur", "tur.yaz", "mesaj", "operasyon", "kullanici", "kayit", "yedek", "icerik", "ayar"];
  const perms = allPerms.filter((p) => can(admin.role, p));
  void ROLES;
  const cnt = (q: string) => one<{ n: number }>(q)?.n ?? 0;
  const badges: Record<string, number> = {
    "/yonetim/mesajlar": cnt("SELECT COUNT(*) AS n FROM messages WHERE status = 'yeni'"),
    "/yonetim/iptal-talepleri": cnt("SELECT COUNT(*) AS n FROM reservations WHERE cancel_requested_at IS NOT NULL AND status != 'iptal'"),
    "/yonetim/yorumlar": cnt("SELECT COUNT(*) AS n FROM reviews WHERE status = 'bekliyor'"),
  };
  return (
    <div className="flex min-h-screen flex-1 bg-slate-100">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-navy p-4 text-white lg:flex">
        <Link href="/yonetim" className="mb-6 block px-2 pt-2">
          <p className="text-xl font-extrabold">{company.agencyName}</p>
          <p className="text-xs font-semibold uppercase tracking-wider text-white/60">Yönetim Paneli</p>
        </Link>
        <AdminNav orientation="side" perms={perms} badges={badges} />
        <div className="mt-auto space-y-1 border-t border-white/15 pt-4">
          <p className="px-3 pb-1 text-xs text-white/60">{admin.username} · {ROLE_NAMES[admin.role]}</p>
          <Link href="/" target="_blank" className="inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/10"><ExternalLink className="size-5" aria-hidden /> Siteyi Görüntüle</Link>
          <form action={adminLogout}><button className="inline-flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-sm font-semibold text-white/80 hover:bg-white/10"><LogOut className="size-5" aria-hidden /> Çıkış Yap</button></form>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b bg-white lg:hidden">
          <div className="flex items-center justify-between px-4 pt-3">
            <p className="font-extrabold text-navy">{company.agencyName} <span className="text-xs font-semibold text-slate-500">Yönetim</span></p>
            <form action={adminLogout}><button className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-slate-600"><LogOut className="size-4" aria-hidden /> Çıkış</button></form>
          </div>
          <AdminNav orientation="top" perms={perms} badges={badges} />
        </header>
        <main className="flex-1 p-4 sm:p-6 xl:p-8">{children}</main>
      </div>
    </div>
  );
}
