import Image from "next/image";
import Link from "next/link";
import { Check, Search, Star } from "lucide-react";
import { actionButton, actionGradient } from "@/components/shared/styles";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { cn } from "@/lib/utils";

/** Niğkoç'un Google işletme kaydı (yorumlar burada okunur/yazılır). Puan ve yorum sayısı doğrulanmadan yazılmaz. */
const GOOGLE_REVIEWS_URL = "https://share.google/h1uK40nBz9FKms1rX";
/** Google'daki GERÇEK puan ve yorum sayısı. Boşken puan/yıldız gösterilmez; örn. { score: 4.8, count: 120 }. */
const GOOGLE_RATING: { score: number; count: number } | null = { score: 5, count: 1500 }; // işletme sahibinin verdiği rakamlar
const perks = ["Profesyonel Rehberlik", "Kolay ve Güvenli Rezervasyon", "TÜRSAB Güvencesi"];
const field = "h-9 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-navy/30 focus-visible:rounded-md";

/** Yurt içi turlar üst alanı: fotoğraf + başlık, güven maddeleri, WhatsApp ve "nereye / hangi tarih" arama kutusu. */
export function DomesticHero({ count, whatsappUrl, q, tarih }: { count: number; whatsappUrl: string; q?: string; tarih?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <Image src="/img/photos/mardin.webp" alt="" fill priority sizes="100vw" className="-z-10 object-cover object-center" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/80 to-navy/20" />
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-4">
        <nav aria-label="Konum" className="text-xs text-white/75">
          <Link href="/" className="inline-flex min-h-8 items-center hover:underline">Anasayfa</Link>
          <span aria-hidden className="mx-2">/</span>
          <span>Yurt İçi Turları</span>
        </nav>
        <div className="mt-1 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-extrabold leading-tight drop-shadow-lg sm:text-4xl"><span className="title-word" style={{ "--i": 0 } as React.CSSProperties}>Niğde</span>{" "}<span className="title-word" style={{ "--i": 1 } as React.CSSProperties}>Çıkışlı</span>{" "}<span className="title-word title-shine title-shine-gold" style={{ "--i": 2 } as React.CSSProperties}>Yurt İçi Turları</span></h1>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/30 backdrop-blur">{count} tur</span>
        </div>
        <p className="mt-2 text-sm text-white/90 sm:text-base">Kültür, doğa ve tarih dolu günübirlik ve konaklamalı tur programları</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <a href={GOOGLE_REVIEWS_URL} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white/15 py-1.5 pl-1.5 pr-4 text-xs font-bold ring-1 ring-white/30 backdrop-blur hover:bg-white/25 sm:text-sm">
            <span className="inline-flex size-8 items-center justify-center rounded-full bg-white"><GoogleIcon className="size-5" /></span>
            {GOOGLE_RATING ? (
              <>
                <span className="text-sm font-extrabold">{GOOGLE_RATING.score.toLocaleString("tr-TR", { minimumFractionDigits: 1 })}</span>
                <span className="relative inline-flex" aria-hidden>
                  <span className="inline-flex text-white/30">{[0, 1, 2, 3, 4].map((i) => <Star key={i} className="size-3.5 fill-current" />)}</span>
                  <span className="absolute inset-y-0 left-0 inline-flex text-amber-300" style={{ clipPath: `inset(-50% ${100 - GOOGLE_RATING.score * 20}% -50% -50%)` }}>{[0, 1, 2, 3, 4].map((i) => <span key={i} className="g-star" style={{ "--i": i } as React.CSSProperties}><Star className="size-3.5 shrink-0 fill-current" /></span>)}</span>
                </span>
                <span className="border-l border-white/30 pl-2 font-semibold">Google&apos;da {GOOGLE_RATING.count.toLocaleString("tr-TR")}+ yorum</span>
              </>
            ) : "Google Yorumlarımız"}
          </a>
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold sm:text-sm">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-1.5"><span className="inline-flex size-4 items-center justify-center rounded-full bg-amber-300 text-navy"><Check className="size-3 stroke-[3]" aria-hidden /></span>{p}</li>
            ))}
          </ul>
          </div>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="wa-btn inline-flex h-11 items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-700 px-5 text-sm font-bold shadow-lg transition hover:brightness-110"><WhatsAppIcon className="size-4" variant="mono" />WhatsApp&apos;tan Sorun</a>
        </div>
        <form action="/turlar" method="get" role="search" className="mt-4 grid gap-2 rounded-2xl bg-white p-2 shadow-xl sm:grid-cols-[1.4fr_1fr_auto] sm:items-center">
          <input type="hidden" name="grup" value="yurtici" />
          <div className="px-3 py-1 sm:border-r">
            <label htmlFor="yi-q" className="block text-xs font-bold text-slate-600">Nereye gitmek istersiniz?</label>
            <input id="yi-q" name="q" defaultValue={q} placeholder="Bir yer veya tur arayın" maxLength={60} className={field} />
          </div>
          <div className="px-3 py-1">
            <label htmlFor="yi-tarih" className="block text-xs font-bold text-slate-600">Tarih seçin</label>
            <input id="yi-tarih" name="tarih" type="date" defaultValue={tarih} className={field} />
          </div>
          <button type="submit" className={cn(actionButton, actionGradient, "h-12 gap-2 px-8")}><Search className="size-4" aria-hidden />Ara</button>
        </form>
      </div>
    </section>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden className={className}>
      <path fill="#4285F4" d="M45.1 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.8-2.1 5.1-4.4 6.700v5.500h7.100c4.2-3.800 6.600-9.500 6.600-16.200z" />
      <path fill="#34A853" d="M24 46c5.900 0 10.900-2 14.500-5.300l-7.100-5.500c-2 1.300-4.500 2.100-7.400 2.100-5.700 0-10.500-3.800-12.200-9H4.500v5.700C8.100 41.100 15.500 46 24 46z" />
      <path fill="#FBBC05" d="M11.800 28.3c-.4-1.3-.7-2.800-.7-4.3s.3-2.900.7-4.3V14H4.500C3 17 2.200 20.400 2.200 24s.9 7 2.300 10z" />
      <path fill="#EA4335" d="M24 10.700c3.200 0 6.100 1.100 8.400 3.300l6.300-6.300C34.900 4.200 29.900 2 24 2 15.5 2 8.100 6.900 4.500 14l7.300 5.700c1.700-5.200 6.500-9 12.200-9z" />
    </svg>
  );
}
