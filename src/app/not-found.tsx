import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { actionButton } from "@/components/shared/styles";
import { getSiteInfo } from "@/lib/site-settings";

export default function NotFound() {
  return (
    <>
      <Header info={getSiteInfo()} />
      <main className="flex-1">
        <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
          <p className="text-6xl font-black text-navy">404</p>
          <h1 className="mt-3 text-2xl font-extrabold text-navy">Aradığınız sayfa bulunamadı</h1>
          <p className="mt-2 text-slate-600">Bu tur kaldırılmış veya adres hatalı olabilir. Güncel turlarımıza göz atın.</p>
          <Link href="/turlar" className={`${actionButton} mt-6`}>Tüm Turları Gör</Link>
        </div>
      </main>
      <Footer />
    </>
  );
}
