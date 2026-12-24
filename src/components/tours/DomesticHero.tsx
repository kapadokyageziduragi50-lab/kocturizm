import Image from "next/image";
import Link from "next/link";
import { Check, Search } from "lucide-react";
import { actionButton, actionGradient } from "@/components/shared/styles";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { cn } from "@/lib/utils";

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
          <h1 className="text-2xl font-extrabold leading-tight drop-shadow-lg sm:text-4xl">Niğde Çıkışlı <span className="text-amber-300">Yurt İçi Turları</span></h1>
          <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-bold ring-1 ring-white/30 backdrop-blur">{count} tur</span>
        </div>
        <p className="mt-2 text-sm text-white/90 sm:text-base">Kültür, doğa ve tarih dolu günübirlik ve konaklamalı tur programları</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <ul className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold sm:text-sm">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-1.5"><span className="inline-flex size-4 items-center justify-center rounded-full bg-amber-300 text-navy"><Check className="size-3 stroke-[3]" aria-hidden /></span>{p}</li>
            ))}
          </ul>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-xl bg-emerald-600 px-5 text-sm font-bold shadow-lg hover:bg-emerald-700"><WhatsAppIcon className="size-4" variant="mono" />WhatsApp&apos;tan Sorun</a>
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
