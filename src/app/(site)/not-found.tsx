import Link from "next/link";
import { actionButton } from "@/components/shared/styles";

/** Site içi 404: üst/alt bilgi (site) düzeninden gelir. */
export default function SiteNotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-6xl font-black text-navy">404</p>
      <h1 className="mt-3 text-2xl font-extrabold text-navy">Aradığınız sayfa bulunamadı</h1>
      <p className="mt-2 text-slate-600">Bu içerik kaldırılmış veya adres hatalı olabilir. Güncel turlarımıza göz atın.</p>
      <Link href="/turlar" className={`${actionButton} mt-6`}>Tüm Turları Gör</Link>
    </div>
  );
}
