import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { BedDouble, ChevronRight, Flag, Globe2, Home, MapPin, Plane, ShieldCheck, Bus, Ticket, type LucideIcon } from "lucide-react";
import { ToursExplorer } from "@/components/tours/ToursExplorer";
import { ListingBanner } from "@/components/tours/ListingBanner";
import { TursabBadge } from "@/components/shared/TursabBadge";
import { categories, groups } from "@/data/tours";
import { heroPhoto } from "@/data/tour-images";
import { getRates } from "@/lib/fx";
import { getTours } from "@/lib/tour-store";
import { getCompany, getGroupPhoto, waUrlOf } from "@/lib/site-settings";

const pick = (sp: Record<string, string | string[] | undefined>, k: string) => (typeof sp[k] === "string" ? (sp[k] as string) : undefined);
const icons: Record<string, LucideIcon> = { yurtici: MapPin, yurtdisi: Globe2, kiralama: Bus, bilet: Ticket };
const foreignPerks: [LucideIcon, string, string][] = [[Plane, "Vize Desteği", "Süreçte yanınızdayız"], [BedDouble, "Seçkin Oteller", "Konforlu konaklama"], [Flag, "Profesyonel Rehber", "Türkçe rehberlik"], [ShieldCheck, "Güvenli Seyahat", "Sigortalı turlar"]];
const bannerText: Record<string, { tag?: string; text: string }> = {
  yurtici: { text: "Türkiye'nin eşsiz şehirlerini keşfedin, kültür, doğa ve tarihle dolu unutulmaz bir tatil deneyimi yaşayın." },
  yurtdisi: { tag: "Dünyanın En Güzel Rotaları", text: "Avrupa'dan Asya'ya, kültür, tarih ve eşsiz deneyimler sizi bekliyor." },
};

export async function generateMetadata({ searchParams }: PageProps<"/turlar">): Promise<Metadata> {
  const sp = await searchParams;
  const cat = categories.find((c) => c.id === pick(sp, "kategori"));
  const grp = groups.find((g) => g.id === pick(sp, "grup"));
  const h = cat ?? grp;
  if (!cat && grp?.id === "yurtdisi") return {
    title: "Niğde Yurt Dışı Turları | Niğde Çıkışlı Batum ve Gürcistan Turları",
    description: "Niğde çıkışlı yurt dışı turları Niğkoç Turizm'de: Batum, Gürcistan ve Doğu Karadeniz turlarının programlarını, tarihlerini ve fiyatlarını inceleyin, TÜRSAB güvencesiyle yerinizi ayırtın.",
    keywords: ["Niğde yurt dışı turları", "Niğde çıkışlı yurt dışı turları", "Niğde Batum turu", "Niğde Gürcistan turu", "Niğde çıkışlı Batum turu"],
    alternates: { canonical: "/turlar?grup=yurtdisi" },
    openGraph: { type: "website", locale: "tr_TR", url: "/turlar?grup=yurtdisi", title: "Niğde Yurt Dışı Turları", description: "Niğde çıkışlı yurt dışı turları: Batum, Gürcistan ve daha fazlası." },
  };
  return h
    ? { title: h.name, description: `${h.name}: ${h.tagline} Uçaklı ve otobüslü paket turları karşılaştırın.` }
    : { title: "Tüm Turlar", description: "Kapadokya, Karadeniz, GAP ve Ege paket turlarını filtreleyin ve karşılaştırın." };
}

export default async function ToursPage({ searchParams }: PageProps<"/turlar">) {
  const sp = await searchParams;
  const initial: Record<string, string | undefined> = Object.fromEntries(["grup", "ulke", "bolge", "q", "tarih", "kategori", "ay", "kisi", "sehir", "sure", "indirim", "ulasim", "fiyat", "fmin", "sirala"].map((k) => [k, pick(sp, k)]));
  const cat = categories.find((c) => c.id === initial.kategori);
  if (cat && !initial.grup) initial.grup = cat.group; // kategori bağlantısı da grup görünümünü açar
  const grp = groups.find((g) => g.id === initial.grup);
  const heading = cat ?? grp;
  const Icon = icons[grp?.id ?? ""] ?? MapPin;
  const eurRate = grp?.id === "yurtdisi" ? (await getRates()).EUR : undefined; // kur yalnızca yurt dışı fiyatları için gerekir
  const baked = !cat && (grp?.id === "yurtici" || grp?.id === "yurtdisi") ? grp.id : null;
  const photo = (grp && getGroupPhoto(grp.id)) || (grp ? { src: `/img/${grp.id}.svg` } : heroPhoto);
  return (
    <>
      {baked ? (
        <ListingBanner variant={baked} icon={<Icon className="size-8 sm:size-9" aria-hidden />} title={baked === "yurtdisi" ? "Niğde Çıkışlı Yurt Dışı Turları" : grp!.name} text={bannerText[baked].text} tag={bannerText[baked].tag} />
      ) : (
        <section className="relative isolate overflow-hidden bg-navy text-white">
          <Image src={photo.src} alt="" fill priority unoptimized={photo.src.endsWith(".svg")} sizes="100vw" className="-z-10 object-cover" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-navy/80 via-navy/55 to-navy/80" />
          <div className="mx-auto flex max-w-4xl flex-col items-center px-4 py-10 text-center sm:py-12">
            <h1 className="flex items-center gap-3 text-3xl font-extrabold drop-shadow sm:text-5xl"><Icon className="size-8 sm:size-10" aria-hidden />{heading ? heading.name : "Tüm Turlar"}</h1>
            <p className="mt-3 max-w-2xl text-white/90 sm:text-lg">{heading ? heading.tagline : "Uçaklı ve otobüslü turları, otobüs kiralama ve uçak biletlerini fiyat, tarih ve ulaşım tipine göre filtreleyin."}</p>
          </div>
        </section>
      )}
      <div className="mx-auto max-w-[1520px] px-4 pb-6 pt-4">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Konum" className="flex flex-wrap items-center gap-1.5 rounded-full bg-slate-50 px-4 py-2 text-sm text-slate-600 ring-1 ring-black/5">
            <Link href="/" className="inline-flex items-center gap-1.5 hover:underline"><Home className="size-4" aria-hidden /> Ana Sayfa</Link>
            <ChevronRight className="size-3.5" aria-hidden />
            <Link href="/turlar" className="hover:underline">Turlar</Link>
            {heading && <><ChevronRight className="size-3.5" aria-hidden /><span className="font-bold text-navy">{heading.name}</span></>}
          </nav>
          {grp?.id === "yurtdisi" && (
            <ul aria-label="Yurt dışı avantajları" className="grid grid-cols-2 gap-x-6 gap-y-2 rounded-2xl bg-slate-50 px-5 py-2 ring-1 ring-black/5 sm:flex">
              {foreignPerks.map(([PerkIcon, t, d]) => <li key={t} className="flex items-center gap-2"><PerkIcon className="size-6 shrink-0 text-sky-600" aria-hidden /><span className="leading-tight"><b className="block text-xs text-navy">{t}</b><span className="text-[11px] text-slate-500">{d}</span></span></li>)}
            </ul>
          )}
        </div>
        <ToursExplorer whatsappUrl={waUrlOf(getCompany())} key={JSON.stringify(initial)} tours={getTours()} initial={initial} eurRate={eurRate} heading={grp?.id === "yurtdisi" ? "Niğde Çıkışlı Yurt Dışı Turları" : undefined} headingIcon={<Icon className="size-5 text-navy" aria-hidden />} />
        <div className="mt-10 flex justify-center"><TursabBadge /></div>
      </div>
    </>
  );
}
