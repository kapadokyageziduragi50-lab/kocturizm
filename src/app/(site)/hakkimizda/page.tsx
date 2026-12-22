import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/shared/PageHero";
import { TursabTrust } from "@/components/home/TursabTrust";
import { Awards } from "@/components/home/Awards";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "1980'lerden günümüze uzanan otobüsçülük geçmişi, 2010'dan beri Niğde merkezli TÜRSAB belgeli seyahat acentası: Niğkoç Turizm.",
};

const mission = [
  ["Kaliteli Konaklama", "Turlarımızda konforu ve hizmet kalitesini ön planda tutan, özenle seçilmiş otellerle çalışıyoruz."],
  ["Seçkin Restoranlar", "Gittiğimiz bölgelerin lezzetlerini en iyi şekilde deneyimleyebilmeleri için restoran seçimlerimizi titizlikle yapıyoruz."],
  ["Deneyimli Kaptanlar", "Uzun yol ve tur taşımacılığında deneyimli kaptanlarımızla güvenli yolculuk anlayışını benimsiyoruz."],
  ["Profesyonel Rehberler", "Bölgeleri tanıyan, deneyimli ve alanında seçkin profesyonel turist rehberleriyle çalışıyoruz."],
  ["Eğitimli Tur Ekibi", "Misafir ilişkileri, iletişim, diksiyon ve fotoğrafçılık alanlarında eğitim almış tur görevlilerimizle misafirlerimize özel ilgi gösteriyoruz."],
  ["Araç Bakım ve Hijyeni", "Araçlarımızın bakımını, temizliğini ve dezenfeksiyonunu düzenli olarak gerçekleştiriyor, filomuzu sürekli yenileme hedefiyle hareket ediyoruz."],
];

const archive = [
  { src: "/img/photos/hakkimizda-nigde-seyahat-1980ler.webp", alt: "Türk bayrağı takılı eski model otobüs, Niğde şehir merkezinde, eski fotoğraf" },
  { src: "/img/photos/hakkimizda-nigde-seyahat-kaptan.webp", alt: "Yeşil Mercedes otobüsün arkasında duran üniformalı kaptan, eski fotoğraf" },
];

export default function AboutPage() {
  return (
    <>
      <PageHero title="Hakkımızda" crumb="Hakkımızda" />
      <div className="mx-auto max-w-3xl space-y-10 px-4 py-10">
        <article className="space-y-4 leading-relaxed text-slate-700">
          <p className="text-sm font-bold uppercase tracking-wider text-action">Hikâyemiz</p>
          <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">1980&apos;lerden Günümüze Uzanan Bir Yolculuk, Geleceğe Taşınan Bir Turizm Anlayışı</h2>
          <p>Niğkoç Turizm&apos;in hikâyesi, 1980&apos;li yıllara dayanan köklü otobüsçülük geçmişiyle başlamıştır. Yılların kazandırdığı tecrübe, yolculuk kültürü ve hizmet anlayışıyla şekillenen markamız, 2010 yılında Yönetim Kurulu Başkanımız Harun Koç tarafından kurulmuştur.</p>
          <p>Türkiye Seyahat Acentaları Birliği (TÜRSAB) bünyesinde 9956 belge numarasıyla faaliyet gösteren Niğtur Travel çatısı altında turizm faaliyetlerini sürdüren işletmemiz, bugün Harun Koç&apos;un oğlu Tahsin Koç tarafından yönetilerek yolculuğuna devam etmektedir.</p>

          <h3 className="pt-3 text-xl font-extrabold text-navy">Merkezimiz Niğde, Rotamız Türkiye!</h3>
          <p>Niğde merkezli bir seyahat acentası olarak günübirlik gezilerden konaklamalı kültür turlarına, butik organizasyonlardan Türkiye&apos;nin farklı bölgelerine uzanan seyahat programlarına kadar geniş bir yelpazede hizmet sunuyoruz.</p>

          <h3 className="pt-3 text-xl font-extrabold text-navy">Misyonumuz ve Önceliğimiz: Kalite</h3>
          <p>Niğkoç Turizm olarak bizim için turizm yalnızca insanları bir yerden başka bir yere götürmek değildir. Bizim için gerçek turizm; yolculuğun başlangıcından dönüş anına kadar misafirlerimize kaliteli, güvenli ve keyifli bir deneyim sunmaktır. Bu anlayışla;</p>
          {mission.map(([title, text]) => (
            <p key={title}><strong className="text-navy">{title}:</strong> {text}</p>
          ))}

          <h3 className="pt-3 text-xl font-extrabold text-navy">Kaliteden Ödün Vermeyen Bir Yolculuk</h3>
          <p>Bizim önceliğimiz en ucuz turu düzenlemek değil, misafirlerimize ödedikleri ücretin karşılığında en kaliteli seyahat deneyimini sunmaktır.</p>
          <p>Niğde&apos;nin turizm ve seyahat kültürünü geliştirmek, yeni rotalar keşfetmek ve misafirlerimize her yolculukta aynı güveni yaşatmak için çalışıyoruz.</p>
        </article>

        <ul className="grid gap-4 sm:grid-cols-2">
          {archive.map((p) => (
            <li key={p.src} className="relative aspect-[3/2] overflow-hidden rounded-2xl">
              <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 380px, 100vw" className="object-cover sepia-[.15]" />
            </li>
          ))}
        </ul>

        <Awards />
        <TursabTrust />
      </div>
    </>
  );
}
