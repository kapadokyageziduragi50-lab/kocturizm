import Image from "next/image";
import Link from "next/link";
import { photos } from "@/data/tour-images";

const tiles = [
  { name: "Kapadokya Turları", q: "Kapadokya", photo: photos.kapadokya },
  { name: "Mardin ve GAP Turları", q: "Mardin", photo: photos.mardin },
  { name: "Batı Karadeniz Turları", q: "Amasra", photo: photos.amasra },
  { name: "Pamukkale ve Efes Turları", q: "Pamukkale", photo: photos.pamukkale },
  { name: "Karadeniz Turları", q: "Karadeniz", photo: photos.uzungol },
  { name: "Bursa-Çanakkale Turları", q: "Çanakkale", photo: photos.canakkale },
  { name: "Kayak Turları", q: "Kayak", photo: photos.kayak },
  { name: "İstanbul Turları", q: "İstanbul", photo: photos.istanbul },
];

export function PopularDestinations() {
  return (
    <section aria-labelledby="rotalar">
      <h2 id="rotalar" className="mb-5 text-2xl font-extrabold text-navy">Popüler Rotalar</h2>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <li key={t.q}>
            <Link href={`/turlar?q=${encodeURIComponent(t.q)}`} className="group relative flex aspect-[4/3] items-end overflow-hidden rounded-2xl bg-navy text-white shadow-sm">
              <Image src={t.photo.src} alt="" fill sizes="(min-width:1024px) 25vw, (min-width:640px) 33vw, 50vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-navy/85 via-navy/10 to-transparent" aria-hidden />
              <span className="relative p-3 text-sm font-bold sm:p-4 sm:text-base">{t.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
