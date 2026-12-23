"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { NavLinks } from "./NavLinks";
import { logoutUser } from "@/lib/actions";
import { Heart, Menu, Phone, ShieldCheck, ShoppingCart, UserCircle } from "lucide-react";
import { hotelRegionLinks } from "@/data/hotel-regions";
import { favorites } from "@/lib/local-list";
import { useCart } from "@/lib/cart";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { SiteInfo } from "@/lib/site-settings";
import { AuthSheet } from "./AuthSheet";

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <defs><linearGradient id="ig-g" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#FEDA75" /><stop offset=".35" stopColor="#FA7E1E" /><stop offset=".6" stopColor="#D62976" /><stop offset=".85" stopColor="#962FBF" /><stop offset="1" stopColor="#4F5BD5" /></linearGradient></defs>
      <rect x="1" y="1" width="22" height="22" rx="6.5" fill="url(#ig-g)" />
      <rect x="5.2" y="5.2" width="13.6" height="13.6" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.8" />
      <circle cx="16.4" cy="7.6" r="1.1" fill="#fff" />
    </svg>
  );
}
function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <circle cx="12" cy="12" r="11" fill="#1877F2" />
      <path fill="#fff" d="M13.4 22v-7.6h2.6l.4-3h-3V9.5c0-.9.3-1.5 1.5-1.5h1.6V5.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.8 1.4-3.8 3.9v2.3H7.8v3h2.6V22z" />
    </svg>
  );
}

const links: { href: string; label: string; sub?: { href: string; label: string }[] }[] = [
  { href: "/turlar?grup=yurtici", label: "Yurt İçi Turlar" },
  { href: "/turlar?grup=yurtdisi", label: "Yurt Dışı Turlar" },
  { href: "", label: "Çıkışlı Turlar", sub: [{ href: "/turlar?sehir=Nev%C5%9Fehir", label: "Nevşehir Çıkışlı Turlar" }, { href: "/turlar?sehir=Kayseri", label: "Kayseri Çıkışlı Turlar" }] },
  { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama" },
  { href: "", label: "Otellerimiz", sub: [{ href: "/otellerimiz", label: "Tüm Bölgeler" }, ...hotelRegionLinks] },
  { href: "/hakkimizda", label: "Hakkımızda" },
];

export function Header({ info }: { info: SiteInfo }) {
  const [open, setOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"giris" | "uye">("giris");
  const openAuth = (m: "giris" | "uye") => { setAuthMode(m); setAuthOpen(true); };
  const favCount = favorites.useList().length;
  const cartCount = useCart().length;
  const [user, setUser] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    fetch("/api/me").then((r) => r.json()).then((d) => { if (alive) setUser(d.user?.name ?? null); }).catch(() => {});
    return () => { alive = false; };
  }, []);
  async function logout() { await logoutUser(); setUser(null); }
  const company = info; const tel = company.telefon.replace(/\s/g, "");
  return (
    <header className="sticky -top-11 z-40 sm:top-0">
      <div className="bg-gradient-to-r from-[#003588] to-[#0050cf] text-white">
        <div className="mx-auto flex h-11 max-w-[1520px] items-center justify-between gap-3 px-4 text-xs sm:h-auto sm:justify-between sm:py-2">
          <div className="flex shrink-0 items-center gap-3">
          <a href={`tel:${tel}`} className="inline-flex shrink-0 items-center gap-2 font-medium"><Phone className="size-4" aria-hidden /> <span className="hidden sm:inline">7/24 Müşteri Destek Hattı:</span> <strong className="whitespace-nowrap text-xs sm:text-sm">{company.telefon}</strong></a>
          <a href={info.whatsappUrl} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile yazın" className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-white px-3 text-sm font-extrabold text-navy shadow-sm transition-transform hover:scale-105 sm:px-4"><WhatsAppIcon className="size-5 text-[#25D366] sm:size-6" /> WhatsApp</a>
          </div>
          <div className="flex min-w-0 items-center gap-3">
          <span className="hidden shrink-0 items-center gap-2 md:inline-flex"><ShieldCheck className="size-4" aria-hidden /> Güvenli Rezervasyon</span>
          <div className="hidden shrink-0 items-center gap-2 sm:flex">
            <a href={info.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram sayfamız" className="inline-flex size-9 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-110"><InstagramIcon className="size-6" /></a>
            <a href={info.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook sayfamız" className="inline-flex size-9 items-center justify-center rounded-full bg-white shadow-sm transition-transform hover:scale-110"><FacebookIcon className="size-6" /></a>
          </div>
          {info.topbarCampaign && <Link href={info.topbarHref || "/kampanyalar"} className="hidden min-w-0 truncate rounded-full bg-action px-2.5 py-1.5 text-[11px] min-[430px]:block font-bold hover:bg-action-dark sm:px-4 sm:text-sm">{info.topbarCampaign}</Link>}
          </div>
        </div>
      </div>
      <div className="border-b bg-white">
        <div className="mx-auto flex h-[92px] max-w-[1520px] sm:h-[112px] items-center justify-between gap-4 px-4">
          <Link href="/" className="inline-flex shrink-0 items-center" aria-label={`${company.agencyName} ana sayfa`}>
            <Image src="/img/logo-nigkoc-16-yil.png" alt={`${company.agencyName} logosu, 16. yıl`} width={1500} height={255} priority className="h-9 w-auto min-[400px]:h-10 sm:h-14 lg:h-16" />
          </Link>
          <Suspense fallback={<div className="hidden min-[1440px]:block min-[1440px]:w-[560px]" />}><NavLinks /></Suspense>
          <div className="hidden items-center gap-2 min-[1440px]:mr-6 min-[1440px]:flex 2xl:mr-10">
            <Link href="/favoriler" aria-label={favCount > 0 ? `Favorilerim (${favCount})` : "Favorilerim"} className="relative inline-flex size-11 items-center justify-center rounded-full bg-sky-50 text-navy hover:bg-sky-100"><Heart className="size-5" aria-hidden />{favCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-action px-1.5 text-[10px] font-bold text-white">{favCount}</span>}</Link>
            <Link href="/sepetim" aria-label={`Sepetim (${cartCount})`} className="relative inline-flex size-11 items-center justify-center rounded-full bg-sky-50 text-navy hover:bg-sky-100"><ShoppingCart className="size-5" aria-hidden />{cartCount > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-action px-1.5 text-[10px] font-bold text-white">{cartCount}</span>}</Link>
            {user ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 py-1 pl-4 pr-1 text-sm font-medium text-navy"><UserCircle className="size-5 text-sky-500" aria-hidden /><Link href="/hesabim" className="hover:underline">{user.split(" ")[0]}</Link><button type="button" onClick={logout} className="ml-2 rounded-full bg-white px-3 py-1.5 text-xs font-semibold hover:bg-slate-100">Çıkış</button></span>
            ) : (
              <span className="inline-flex shrink-0 items-center gap-1.5"><button type="button" onClick={() => openAuth("giris")} className="inline-flex h-11 items-center gap-1.5 whitespace-nowrap rounded-full border border-navy/20 bg-white px-3.5 text-sm font-bold text-navy hover:bg-sky-50"><UserCircle className="size-5" aria-hidden /> Giriş Yap</button><button type="button" onClick={() => openAuth("uye")} className="inline-flex h-11 items-center whitespace-nowrap rounded-full bg-[#003588] px-4 text-sm font-bold text-white shadow-md shadow-navy/25 transition hover:bg-navy hover:shadow-lg hover:shadow-navy/30 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-navy/30">Üye Ol</button></span>
            )}
          </div>
          <Link href="/sepetim" aria-label={`Sepetim (${cartCount})`} className="relative ml-auto inline-flex size-11 items-center justify-center rounded-lg text-navy hover:bg-slate-100 min-[1440px]:hidden"><ShoppingCart className="size-6" aria-hidden />{cartCount > 0 && <span className="absolute right-0 top-0 rounded-full bg-action px-1.5 text-[10px] font-bold text-white">{cartCount}</span>}</Link>
          <button type="button" aria-label="Menüyü aç" onClick={() => setOpen(true)} className="inline-flex size-11 items-center justify-center rounded-lg text-navy hover:bg-slate-100 min-[1440px]:hidden"><Menu className="size-6" /></button>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetContent side="right">
              <SheetTitle className="px-5 pt-5 text-lg font-bold text-navy">Menü</SheetTitle>
              <nav className="flex flex-col px-3 pb-6">
                {[...links, { href: "/favoriler", label: `Favorilerim${favCount ? ` (${favCount})` : ""}` }, { href: "/sepetim", label: `Sepetim${cartCount ? ` (${cartCount})` : ""}` }, { href: "/acentelerimiz", label: "Acentelerimiz" }].map((l: (typeof links)[number]) => l.sub ? (
                  <div key={l.label} className="flex flex-col">
                    <p className="px-3 pt-3 text-base font-bold text-navy">{l.label}</p>
                    {l.sub.map((i) => <Link key={i.href} href={i.href} onClick={() => setOpen(false)} className="rounded-lg py-3 pl-6 pr-3 text-base font-medium text-slate-800 hover:bg-slate-100">{i.label}</Link>)}
                  </div>
                ) : (
                  <Link key={l.label} href={l.href} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium text-slate-800 hover:bg-slate-100">{l.label}</Link>
                ))}
                <div className="mt-2 flex items-center gap-3 border-t px-3 pt-4">
                  <a href={info.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram sayfamız" className="inline-flex size-11 items-center justify-center rounded-full bg-slate-50 ring-1 ring-slate-200"><InstagramIcon className="size-7" /></a>
                  <a href={info.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook sayfamız" className="inline-flex size-11 items-center justify-center rounded-full bg-slate-50 ring-1 ring-slate-200"><FacebookIcon className="size-7" /></a>
                </div>
                {user ? (<><Link href="/hesabim" onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-base font-medium text-slate-800 hover:bg-slate-100">Hesabım ({user.split(" ")[0]})</Link><button type="button" onClick={() => { setOpen(false); logout(); }} className="rounded-lg px-3 py-3 text-left text-base font-medium text-slate-800 hover:bg-slate-100">Çıkış Yap</button></>) : (<><button type="button" onClick={() => { setOpen(false); openAuth("giris"); }} className="rounded-lg px-3 py-3 text-left text-base font-medium text-slate-800 hover:bg-slate-100">Giriş Yap</button><button type="button" onClick={() => { setOpen(false); openAuth("uye"); }} className="rounded-lg px-3 py-3 text-left text-base font-medium text-slate-800 hover:bg-slate-100">Üye Ol</button></>)}
              </nav>
            </SheetContent>
          </Sheet>
          <AuthSheet key={authMode} initialMode={authMode} open={authOpen} onOpenChange={setAuthOpen} onAuth={setUser} agencyName={company.agencyName} />
        </div>
      </div>
    </header>
  );
}
