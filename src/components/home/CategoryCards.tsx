import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bus, MapPin, Plane, Ticket, type LucideIcon } from "lucide-react";
import { groups } from "@/data/tours";
import { getGroupPhoto } from "@/lib/site-settings";

const icons: Record<string, LucideIcon> = { yurtici: MapPin, yurtdisi: Plane, kiralama: Bus, bilet: Ticket };
/** Uçak Bileti kartı şimdilik tıklanabilir değil: görünür ama hiçbir sayfaya gitmez. */
const NOT_CLICKABLE = new Set(["bilet"]);
/** Ana sayfa kartında "Otobüs Kiralama" grubu "Okul Gezileri" olarak gösterilir ve Okul Turları sayfasına gider. */
const SCHOOL_TILE = { name: "Okul Gezileri", tagline: "Okullar için güvenli, eğitici ve konforlu geziler", href: "/okul-turlari" };
const cardClass = "group relative flex h-32 items-end overflow-hidden rounded-2xl bg-navy text-white shadow-md";

export function CategoryCards() {
  return (
    <section aria-label="Tur kategorileri" className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-2 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((group) => {
        const g = group.id === "kiralama" ? { ...group, ...SCHOOL_TILE } : { ...group, href: `/turlar?grup=${group.id}` };
        const Icon = icons[g.id] ?? MapPin;
        const clickable = !NOT_CLICKABLE.has(g.id);
        const photo = getGroupPhoto(g.id);
        const content = (
          <>
            {photo ? (
              <Image src={photo.src} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className={`object-cover ${clickable ? "transition-transform duration-500 group-hover:scale-105" : ""}`} />
            ) : (
              <Image src={`/img/${g.id}.svg`} alt="" fill unoptimized className={`object-cover ${clickable ? "transition-transform duration-500 group-hover:scale-105" : ""}`} />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
            <div className="relative flex w-full items-center gap-3 p-4">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/20 backdrop-blur"><Icon className="size-5" aria-hidden /></span>
              <h3 className="flex-1 text-lg font-bold">{g.name}</h3>
              {clickable && <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/25 backdrop-blur group-hover:bg-white group-hover:text-navy"><ArrowRight className="size-4" aria-hidden /></span>}
            </div>
          </>
        );
        return clickable ? (
          <Link key={g.id} href={g.href} aria-label={`${g.name}: ${g.tagline}`} className={cardClass}>{content}</Link>
        ) : (
          <div key={g.id} className={cardClass}>{content}</div>
        );
      })}
    </section>
  );
}
