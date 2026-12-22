import type { Metadata } from "next";
import Image from "next/image";
import { PageHero } from "@/components/shared/PageHero";
import { TursabTrust } from "@/components/home/TursabTrust";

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
  { label: "Geçmiş", src: "/img/photos/hakkimizda-nigde-seyahat-1980ler.webp", alt: "Türk bayrağı takılı eski model otobüs, Niğde şehir merkezinde, eski fotoğraf" },
  { label: "Yıllar İçinde", src: "/img/photos/hakkimizda-nigde-seyahat-kaptan.webp", alt: "Yeşil Mercedes otobüsün arkasında duran üniformalı kaptan, eski fotoğraf" },
  { label: "Yenilenen Filo", src: "/img/photos/grup-kiralama-nigkoc-yol.webp", alt: "Mavi gökyüzü altında yolda beyaz Niğkoç Turizm logolu tur otobüsü" },
  { label: "Bugün", src: "/img/photos/hakkimizda-nigkoc-bugun.webp", alt: "Gece yolda ilerleyen beyaz Niğkoç Turizm tur otobüsü" },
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

        <section aria-labelledby="zaman">
          <h2 id="zaman" className="mb-5 text-center text-xl font-extrabold text-navy">Geçmişten Günümüze</h2>
          <ol className="relative grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-4 sm:gap-4">
            <span className="pointer-events-none absolute left-[12.5%] right-[12.5%] top-[14px] hidden h-0.5 bg-gradient-to-r from-slate-300 via-sky-400 to-navy sm:block" aria-hidden />
            {archive.map((p, i) => (
              <li key={p.src} className="relative flex flex-col items-center">
                <span className={`relative z-10 mb-3 inline-flex items-center rounded-full px-4 py-1 text-xs font-bold ring-4 ring-white ${i === archive.length - 1 ? "bg-navy text-white" : "bg-slate-200 text-slate-700"}`}>{p.label}</span>
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-sm ring-1 ring-slate-200">
                  <Image src={p.src} alt={p.alt} fill sizes="(min-width: 640px) 190px, 50vw" className={i >= 2 ? "object-cover" : "object-cover sepia-[.2] grayscale-[.25]"} />
                </div>
              </li>
            ))}
          </ol>
        </section>
        <section aria-labelledby="baskan" className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="text-center sm:w-48 sm:shrink-0">
            <div className="relative mx-auto aspect-[4/5] w-40 overflow-hidden rounded-2xl ring-1 ring-slate-200 sm:w-48">
              <Image src="/img/photos/harun-koc.webp" alt="Yönetim Kurulu Başkanı Harun Koç" fill sizes="192px" className="object-cover" />
            </div>
            <p className="mt-3 font-bold text-navy">Harun Koç</p>
            <p className="text-sm text-slate-500">Yönetim Kurulu Başkanı</p>
          </div>
          <div className="space-y-4 leading-relaxed text-slate-700">
            <h2 id="baskan" className="text-xl font-extrabold text-navy sm:text-2xl">Harun Koç Turizm Anlayışı: 10 Yıllık Birikim, Yılların Tecrübesi…</h2>
            <p>Babamın yanında başladığım otobüsçülük hikâyesini, yılların tecrübesi ve ailemizden gelen taşımacılık kültürüyle bugünlere taşıdım.</p>
            <p>Yaklaşık 1980&apos;li yıllara dayanan bu yolculuğu, 10 yıl önce kendi turizm anlayışımızla yeni bir boyuta taşıdık.</p>
            <p>Geçmişten aldığımız tecrübeyi, geleceğin yenilikleriyle birleştirerek sürekli gelişmeyi, değişen seyahat alışkanlıklarına ayak uydurmayı ve misafirlerimize her zaman daha iyisini sunmayı ilke edindik.</p>
            <p>Bizim için turizm yalnızca insanları bir yerden başka bir yere taşımak değil; güven oluşturmak, güzel anılar biriktirmek ve her yolculukta yeni hikâyelere ortak olmaktır.</p>
            <p>10 yıldır aynı heyecanla, her geçen gün kendimizi yenileyerek ve kalitemizden ödün vermeden yolumuza devam ediyoruz.</p>
            <p className="font-semibold text-navy">Bu hikâyenin en güzel tarafı ise henüz yazılacak çok sayıda yolculuğumuzun olması…</p>
          </div>
        </section>

        <section aria-labelledby="tahsin" className="flex flex-col items-center gap-6 sm:flex-row sm:items-start">
          <div className="text-center sm:w-48 sm:shrink-0">
            <div className="relative mx-auto aspect-[4/5] w-40 overflow-hidden rounded-2xl ring-1 ring-slate-200 sm:w-48">
              <Image src="/img/photos/tahsin-koc.webp" alt="Niğkoç Turizm yönetimi: Tahsin Koç" fill sizes="192px" className="object-cover" />
            </div>
            <p className="mt-3 font-bold text-navy">Tahsin Koç</p>
            <p className="text-sm text-slate-500">Seyahat Acentası Yönetim Kurulu Başkanı</p>
          </div>
          <div className="space-y-4 leading-relaxed text-slate-700">
            <h2 id="tahsin" className="text-xl font-extrabold text-navy sm:text-2xl">Tahsin Koç – Geçmişimizden Aldığımız Güçle Geleceğe…</h2>
            <p>Benim hikâyem, babamın yanında başladığım otobüsçülük yolculuğuyla şekillendi. Büyüklerimizden öğrendiğimiz meslek ahlakını, dürüstlüğü, güveni ve hizmet anlayışını koruyarak bugünlere geldik.</p>
            <p>Geçmişimizden aldığımız değerlerden ödün vermeden, her zaman yeniliklere açık olmayı ve kendimizi geliştirmeyi ilke edindik. Değişen dünyaya, gelişen teknolojiye ve turizm sektöründeki yeniliklere ayak uydurarak daha iyi noktalara ulaşmak için yıllardır çalışıyoruz.</p>
            <p>Bugün yılda yaklaşık 4.000 kişiye turizm hizmeti sunan bir marka hâline gelmiş olmanın gururunu yaşıyoruz. Bu başarı bizim için yalnızca bir rakam değil, misafirlerimizin bize duyduğu güvenin ve yıllardır verdiğimiz emeğin karşılığıdır.</p>
            <p>Kişisel gelişimimi de bu yolculuğun önemli bir parçası olarak görüyorum. Grafik Tasarım ve Yazılım alanlarında üniversite eğitimimi tamamladım. Hâlihazırda Turist Rehberliği eğitimime devam ediyor, katıldığım özel eğitimlerle bilgi ve tecrübeme her gün yenilerini ekliyorum.</p>
            <p>Bugün Niğkoç Turizm&apos;in yönetimini üstlenerek, ailemizden gelen bu köklü mesleği daha ileriye taşımak için çalışıyorum. Hedefimiz; hizmet kalitemizi sürekli yükseltmek, markamızı Türkiye genelinde daha güçlü bir konuma ulaştırmak ve ülkemizin birçok şehrinde yeni şubeler açarak büyümek.</p>
            <p>Biz köklerimizi unutmadan büyümeyi, geçmişimizin değerlerini geleceğin yenilikleriyle birleştirmeyi hedefliyoruz. Çünkü Niğkoç Turizm bizim için yalnızca bir marka değil, nesilden nesile taşınan bir emek, bir tutku ve büyük bir hayaldir.</p>
            <p className="font-semibold text-navy">Tahsin Koç<br /><span className="font-normal text-slate-500">Seyahat Acentası Yönetim Kurulu Başkanı</span></p>
          </div>
        </section>

        <TursabTrust />
      </div>
    </>
  );
}
