import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Bus, MapPin, Plane, Ticket, type LucideIcon } from "lucide-react";
import { groups } from "@/data/tours";
import { getGroupPhoto } from "@/lib/site-settings";

const icons: Record<string, LucideIcon> = { yurtici: MapPin, yurtdisi: Plane, kiralama: Bus, bilet: Ticket };

export function CategoryCards() {
  return (
    <section aria-label="Tur kategorileri" className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-2 sm:grid-cols-2 lg:grid-cols-4">
      {groups.map((g) => {
        const Icon = icons[g.id] ?? MapPin;
        return (
          <Link key={g.id} href={`/turlar?grup=${g.id}`} aria-label={`${g.name}: ${g.tagline}`} className="group relative flex h-32 items-end overflow-hidden rounded-2xl bg-navy text-white shadow-md">
            {getGroupPhoto(g.id) ? (
              <Image src={getGroupPhoto(g.id)!.src} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
            ) : (
              <Image src={`/img/${g.id}.svg`} alt="" fill unoptimized className="object-cover transition-transform duration-500 group-hover:scale-105" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-navy/90 via-navy/30 to-transparent" />
            <div className="relative flex w-full items-center gap-3 p-4">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-white/20 backdrop-blur"><Icon className="size-5" aria-hidden /></span>
              <h3 className="flex-1 text-lg font-bold">{g.name}</h3>
              <span className="inline-flex size-8 items-center justify-center rounded-full bg-white/25 backdrop-blur group-hover:bg-white group-hover:text-navy"><ArrowRight className="size-4" aria-hidden /></span>
            </div>
          </Link>
        );
      })}
    </section>
  );
}
