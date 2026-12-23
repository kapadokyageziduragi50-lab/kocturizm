import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import Link from "next/link";
import { ChevronDown, GraduationCap, MapPin, Phone, Users } from "lucide-react";
import { getCompany, waUrlOf } from "@/lib/site-settings";

const pill = "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-navy/25 bg-white px-5 text-sm font-semibold text-navy hover:bg-navy/5";

/** Tam genişlikli lacivert bilgi bandı (SEO metni + hızlı bağlantılar). */
export function MoreForYou() {
  const company = getCompany(); const whatsappUrl = waUrlOf(getCompany());
  return (
    <section aria-labelledby="daha-fazla" className="border-y bg-slate-50 py-14 text-slate-800">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h2 id="daha-fazla" className="text-2xl font-extrabold text-navy sm:text-3xl">Farklı İhtiyaçlar İçin Daha Fazlası</h2>
        <p className="mt-4 text-slate-700">Niğkoç Turizm ile hayalinizdeki rotalara güvenle yolculuk yapın! Deneyimli ve profesyonel kokartlı turist rehberlerimiz eşliğinde Türkiye&rsquo;nin eşsiz güzelliklerini keşfedin. Kültür, doğa ve deniz tutkunlarına özel olarak hazırlanan zengin tur programlarımız arasından rotanızı seçin, keşfetmenin keyfini yaşayın.</p>
        <details className="group mt-3">
          <summary className="mx-auto inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold text-navy [&::-webkit-details-marker]:hidden">Devamını Gör <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <div className="mt-2 space-y-3 text-sm text-slate-600">
            <p>Kapadokya&rsquo;nın büyüleyici vadilerinden Karadeniz&rsquo;in yemyeşil yaylalarına, Mardin, Şanlıurfa ve Nemrut&rsquo;u kapsayan GAP rotalarından Efes, Pamukkale ve Bodrum&rsquo;un eşsiz güzelliklerine kadar birçok farklı destinasyonda sizlere unutulmaz seyahat deneyimleri sunuyoruz.</p>
            <p>Uçaklı ve otobüslü kültür turlarımızda ulaşım, konaklama ve profesyonel rehberlik hizmetlerini bir arada sunarak konforlu ve planlı bir tatil deneyimi yaşatıyoruz.</p>
            <p>Tüm seyahat organizasyonlarımızı TÜRSAB belgeli acenta güvencesiyle gerçekleştiriyor; yürürlükteki tüketici mevzuatına uygun sözleşme ve ön bilgilendirme süreçlerini titizlikle yürütüyoruz. Tur fiyatlarımız ve iptal koşullarımız ilgili tur sayfalarında açıkça belirtilmektedir.</p>
            <p>Erken rezervasyon fırsatları, grup indirimleri ve özel kampanyalarımızdan yararlanmak için <Link href="/kampanyalar" className="font-semibold text-navy underline underline-offset-2 hover:no-underline">kampanyalar sayfamızı</Link> ziyaret edin.</p>
          </div>
        </details>
      </div>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3 px-4">
        <li><Link href="/grup-teklif" className={pill}><Users className="size-4" aria-hidden /> Grup Teklifi</Link></li>
        <li><Link href="/okul-turlari" className={pill}><GraduationCap className="size-4" aria-hidden /> Okul Turları</Link></li>
        <li><Link href="/acentelerimiz" className={pill}><MapPin className="size-4" aria-hidden /> Acentelerimiz</Link></li>
        <li><a href={`tel:${company.telefon.replace(/[^\d+]/g, "")}`} className={pill}><Phone className="size-4" aria-hidden /> Sizi Arayalım</a></li>
        <li><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={pill}><WhatsAppIcon className="size-4" aria-hidden /> WhatsApp</a></li>
      </ul>
    </section>
  );
}
