import Image from "next/image";
import Link from "next/link";
import { Check, Search } from "lucide-react";
import { actionButton, actionGradient } from "@/components/shared/styles";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { cn } from "@/lib/utils";

const perks = ["Profesyonel Rehberlik", "Kolay ve Güvenli Rezervasyon", "TÜRSAB Güvencesi"];
const field = "h-7 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-500 focus-visible:ring-2 focus-visible:ring-navy/30 focus-visible:rounded-md";

/** Yurt içi turlar üst alanı: fotoğraf + başlık, güven maddeleri, WhatsApp ve "nereye / hangi tarih" arama kutusu. */
export function DomesticHero({ count, whatsappUrl, q, tarih }: { count: number; whatsappUrl: string; q?: string; tarih?: string }) {
  return (
    <section className="relative isolate overflow-hidden bg-navy text-white">
      <Image src="/img/photos/mardin.webp" alt="" fill priority sizes="100vw" className="-z-10 object-cover object-center" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/90 via-navy/60 to-navy/10" />
      <div className="mx-auto max-w-6xl px-4 pb-6 pt-3">
        <nav aria-label="Konum" className="text-xs text-white/70">
          <Link href="/" className="inline-flex min-h-8 items-center hover:underline">Anasayfa</Link>
          <span aria-hidden className="mx-2">/</span>
          <span>Yurt İçi Turları</span>
        </nav>
        <div className="mt-2 flex flex-wrap items-center gap-2.5">
          <h1 className="text-xl font-semibold leading-tight tracking-tight drop-shadow sm:text-3xl">Niğde Çıkışlı <span className="text-amber-200">Yurt İçi Turları</span></h1>
          <span className="rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-white/30 backdrop-blur">{count} tur</span>
        </div>
        <p className="mt-1.5 text-sm font-light text-white/85">Kültür, doğa ve tarih dolu günübirlik ve konaklamalı tur programları</p>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-xs font-normal text-white/90">
            {perks.map((p) => (
              <li key={p} className="flex items-center gap-1.5"><Check className="size-3.5 text-amber-200" aria-hidden />{p}</li>
            ))}
          </ul>
          <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-white/10 px-4 text-xs font-medium ring-1 ring-white/40 backdrop-blur transition hover:bg-emerald-600 hover:ring-emerald-600"><WhatsAppIcon className="size-4" />WhatsApp&apos;tan Sorun</a>
        </div>
        <form action="/turlar" method="get" role="search" className="mt-4 grid gap-1 rounded-3xl bg-white/95 p-1.5 shadow-lg sm:rounded-full sm:grid-cols-[1.4fr_1fr_auto] sm:items-center sm:pl-3">
          <input type="hidden" name="grup" value="yurtici" />
          <div className="px-3 sm:border-r">
            <label htmlFor="yi-q" className="block text-[11px] font-medium text-slate-500">Nereye gitmek istersiniz?</label>
            <input id="yi-q" name="q" defaultValue={q} placeholder="Bir yer veya tur arayın" maxLength={60} className={field} />
          </div>
          <div className="px-3">
            <label htmlFor="yi-tarih" className="block text-[11px] font-medium text-slate-500">Tarih seçin</label>
            <input id="yi-tarih" name="tarih" type="date" defaultValue={tarih} className={field} />
          </div>
          <button type="submit" className={cn(actionButton, actionGradient, "h-11 gap-2 rounded-full px-7 font-semibold")}><Search className="size-4" aria-hidden />Ara</button>
        </form>
      </div>
    </section>
  );
}
