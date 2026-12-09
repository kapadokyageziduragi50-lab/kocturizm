import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";

const banners = [
  { title: "Niğde Çıkışlı Turlar", href: "/turlar?sehir=Ni%C4%9Fde", photo: "/img/photos/gunubirlik-kapadokya-kapak.webp", alt: "Gün doğumunda Kapadokya'da gökyüzünü dolduran balonlar" },
  { title: "Kayseri Çıkışlı Turlar", href: "/turlar?sehir=Kayseri", photo: "/img/photos/kapadokya.webp", alt: "Kapadokya'da peri bacaları ve gökyüzünde balonlar" },
  { title: "Nevşehir Çıkışlı Turlar", href: "/turlar?sehir=Nev%C5%9Fehir", photo: "/img/photos/gunubirlik-kapadokya-kapak.webp", alt: "Kapadokya vadilerinin üzerinde yükselen balonlar" },
  { title: "Yurt Dışı Turları", href: "/turlar?grup=yurtdisi", photo: "/img/photos/batum-karadeniz-kapak.webp", alt: "Karadeniz yaylaları ve Batum rotası" },
];

/** Çıkış şehrine göre kısa yollar: fotoğraf + kırmızı başlık + "Tıkla rezervasyon yap!" düğmesi. */
export function CityBanners() {
  return (
    <section aria-label="Çıkış şehrine göre turlar" className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 pb-2 sm:grid-cols-2">
      {banners.map((b) => (
        <Link key={b.title} href={b.href} className="group relative flex h-40 items-end justify-between gap-3 overflow-hidden rounded-2xl bg-navy p-3 shadow-md sm:h-44">
          <Image src={b.photo} alt={b.alt} fill sizes="(min-width:640px) 50vw, 100vw" className="object-cover transition-transform duration-500 group-hover:scale-105" />
          <span className="relative min-w-0 rounded-xl bg-gradient-to-b from-red-600 to-red-700 px-3 py-2 text-white shadow-lg ring-1 ring-white/20 sm:px-4">
            <span className="block text-base font-extrabold uppercase leading-tight tracking-tight sm:text-xl">{b.title}</span>
            <span className="mt-1 flex items-center gap-1.5 text-[11px] font-medium sm:text-xs">
              <span className="flex" aria-hidden>{Array.from({ length: 5 }).map((_, i) => <Star key={i} className="size-3 fill-amber-300 text-amber-300" />)}</span>
              Her Hafta Kesin Kalkışlı Turlar
            </span>
          </span>
          <span className="relative shrink-0 rounded-xl bg-white px-3 py-2 text-center leading-tight text-navy shadow-lg transition-transform group-hover:scale-105">
            <span className="block text-lg font-extrabold">Tıkla</span>
            <span className="block text-[10px] font-semibold text-slate-500">rezervasyon</span>
            <span className="block text-lg font-extrabold text-action">yap!</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
