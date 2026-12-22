import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Award, Bus, Camera, Hotel, MessageCircle, Phone, UserCheck, Users, Utensils } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { TursabTrust } from "@/components/home/TursabTrust";
import { Awards } from "@/components/home/Awards";
import { getBranches, getCompany, waUrlOf } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "1980'lerden günümüze uzanan otobüsçülük geçmişi, 2010'dan beri Niğde merkezli TÜRSAB belgeli seyahat acentası: Niğkoç Turizm.",
};

const mission = [
  { icon: Hotel, title: "Kaliteli Konaklama", text: "Turlarımızda konforu ve hizmet kalitesini ön planda tutan, özenle seçilmiş otellerle çalışıyoruz." },
  { icon: Utensils, title: "Seçkin Restoranlar", text: "Gittiğimiz bölgelerin lezzetlerini en iyi şekilde deneyimleyebilmeleri için restoran seçimlerimizi titizlikle yapıyoruz." },
  { icon: Bus, title: "Deneyimli Kaptanlar", text: "Uzun yol ve tur taşımacılığında deneyimli kaptanlarımızla güvenli yolculuk anlayışını benimsiyoruz." },
  { icon: UserCheck, title: "Profesyonel Rehberler", text: "Bölgeleri tanıyan, deneyimli ve alanında seçkin profesyonel turist rehberleriyle çalışıyoruz." },
  { icon: Users, title: "Eğitimli Tur Ekibi", text: "Misafir ilişkileri, iletişim, diksiyon ve fotoğrafçılık alanlarında eğitim almış tur görevlilerimizle misafirlerimize özel ilgi gösteriyoruz." },
  { icon: Camera, title: "Araç Bakım ve Hijyeni", text: "Araçlarımızın bakımını, temizliğini ve dezenfeksiyonunu düzenli olarak gerçekleştiriyor, filomuzu sürekli yenileme hedefiyle hareket ediyoruz." },
];

const archive = [
  { src: "/img/photos/hakkimizda-nigde-seyahat-1980ler.webp", alt: "Niğde Seyahat yazılı, Türk bayrağı takılı eski model otobüs, Niğde şehir merkezinde, eski fotoğraf", caption: "Niğde Seyahat — 1980'lerden bir kare" },
  { src: "/img/photos/hakkimizda-nigde-seyahat-kaptan.webp", alt: "Niğde Seyahat yazılı yeşil Mercedes otobüsün arkasında duran üniformalı kaptan, eski fotoğraf", caption: "Niğde Seyahat — otobüsçülük geleneğimizden" },
];

export default function AboutPage() {
  const company = getCompany();
  const branches = getBranches();
  return (
    <>
      <PageHero title="Hakkımızda" crumb="Hakkımızda" />
      <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
        <section className="grid gap-6 md:grid-cols-5 md:items-start">
          <div className="space-y-3 text-slate-700 md:col-span-3">
            <p className="text-sm font-bold uppercase tracking-wider text-action">Hikâyemiz</p>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">1980&apos;lerden Günümüze Uzanan Bir Yolculuk, Geleceğe Taşınan Bir Turizm Anlayışı</h2>
            <p>Niğkoç Turizm&apos;in hikâyesi, 1980&apos;li yıllara dayanan köklü otobüsçülük geçmişiyle başlamıştır. Yılların kazandırdığı tecrübe, yolculuk kültürü ve hizmet anlayışıyla şekillenen markamız, 2010 yılında Yönetim Kurulu Başkanımız Harun Koç tarafından kurulmuştur.</p>
            <p>Türkiye Seyahat Acentaları Birliği (TÜRSAB) bünyesinde 9956 belge numarasıyla faaliyet gösteren Niğtur Travel çatısı altında turizm faaliyetlerini sürdüren işletmemiz, bugün Harun Koç&apos;un oğlu Tahsin Koç tarafından yönetilerek yolculuğuna devam etmektedir.</p>
          </div>
          <aside className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-5 md:col-span-2">
            <p className="flex items-center gap-2 text-sm font-bold text-navy"><Award className="size-4" aria-hidden /> TÜRSAB Belgeli Acenta</p>
            <p className="text-sm text-slate-600">Belge No: <strong className="text-navy">{company.tursabBelgeNo}</strong> · Grup {company.tursabGrup}</p>
            <p className="text-sm text-slate-600">{company.adres}</p>
            <div className="flex flex-wrap gap-2 pt-1">
              <a href={`tel:${company.telefon.replace(/\s/g, "")}`} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-navy px-4 text-sm font-semibold text-white"><Phone className="size-4" aria-hidden /> {company.telefon}</a>
              <a href={waUrlOf(company)} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-emerald-600 px-4 text-sm font-semibold text-white"><MessageCircle className="size-4" aria-hidden /> WhatsApp</a>
            </div>
          </aside>
        </section>

        <section aria-labelledby="arsiv">
          <h2 id="arsiv" className="mb-4 text-xl font-extrabold text-navy">Yolun Başından Kareler</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {archive.map((p) => (
              <li key={p.src}>
                <figure className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                  <div className="relative aspect-[3/2]"><Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 500px, 100vw" className="object-cover sepia-[.15]" /></div>
                  <figcaption className="px-4 py-3 text-sm text-slate-600">{p.caption}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded-2xl bg-navy p-6 text-white sm:p-8">
          <h2 className="text-xl font-extrabold sm:text-2xl">Merkezimiz Niğde, Rotamız Türkiye!</h2>
          <p className="text-white/90">Niğde merkezli bir seyahat acentası olarak günübirlik gezilerden konaklamalı kültür turlarına, butik organizasyonlardan Türkiye&apos;nin farklı bölgelerine uzanan seyahat programlarına kadar geniş bir yelpazede hizmet sunuyoruz.</p>
        </section>

        <section aria-labelledby="misyon">
          <h2 id="misyon" className="text-xl font-extrabold text-navy">Misyonumuz ve Önceliğimiz: Kalite</h2>
          <p className="mt-2 max-w-3xl text-slate-700">Niğkoç Turizm olarak bizim için turizm yalnızca insanları bir yerden başka bir yere götürmek değildir. Bizim için gerçek turizm; yolculuğun başlangıcından dönüş anına kadar misafirlerimize kaliteli, güvenli ve keyifli bir deneyim sunmaktır. Bu anlayışla;</p>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {mission.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy"><Icon className="size-5" aria-hidden /></span>
                <div><h3 className="font-bold text-navy">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></div>
              </li>
            ))}
          </ul>
        </section>

        <section className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50/60 p-6 text-slate-700 sm:p-8">
          <h2 className="text-xl font-extrabold text-navy">Kaliteden Ödün Vermeyen Bir Yolculuk</h2>
          <p>Bizim önceliğimiz en ucuz turu düzenlemek değil, misafirlerimize ödedikleri ücretin karşılığında en kaliteli seyahat deneyimini sunmaktır.</p>
          <p>Niğde&apos;nin turizm ve seyahat kültürünü geliştirmek, yeni rotalar keşfetmek ve misafirlerimize her yolculukta aynı güveni yaşatmak için çalışıyoruz.</p>
        </section>

        <Awards />

        {branches.length > 0 && (
          <section aria-labelledby="subeler">
            <h2 id="subeler" className="mb-4 text-xl font-extrabold text-navy">Ofislerimiz</h2>
            <ul className="grid gap-4 sm:grid-cols-2">
              {branches.map((b) => (
                <li key={`${b.city}-${b.name}`} className="rounded-2xl border border-slate-200 bg-white p-5 text-sm shadow-sm">
                  <p className="font-bold text-navy">{b.city} · {b.name}</p>
                  <p className="mt-1 text-slate-600">{b.address}</p>
                  <p className="mt-1 text-slate-600">{b.phone}</p>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm"><Link href="/acentelerimiz" className="font-semibold text-navy underline-offset-2 hover:underline">Tüm acentelerimiz →</Link></p>
          </section>
        )}

        <TursabTrust />
      </div>
    </>
  );
}
