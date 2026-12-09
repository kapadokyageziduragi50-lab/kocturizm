import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import Link from "next/link";
import { ChevronDown, HelpCircle, MapPin, Phone } from "lucide-react";
import { getCompany, waUrlOf } from "@/lib/site-settings";

const pill = "inline-flex min-h-11 items-center gap-2 rounded-full border border-white/50 px-5 text-sm font-semibold text-white hover:bg-white/10";

/** Tam genişlikli lacivert bilgi bandı (SEO metni + hızlı bağlantılar). */
export function MoreForYou() {
  const company = getCompany(); const whatsappUrl = waUrlOf(getCompany());
  return (
    <section aria-labelledby="daha-fazla" className="bg-navy py-14 text-white">
      <div className="mx-auto max-w-4xl px-4 text-center">
        <h2 id="daha-fazla" className="text-2xl font-extrabold sm:text-3xl">Farklı İhtiyaçlar İçin Daha Fazlası</h2>
        <p className="mt-4 text-white/85">{company.agencyName} ile hayalinizdeki rotalara doğru yola çıkın; uzman ve deneyimli rehberlerimiz eşliğinde Türkiye&apos;yi keşfedin. Kültür, doğa ve deniz severlere hitap eden zengin içerikli turlarımızı inceleyin, rotanızı seçin.</p>
        <details className="group mt-3">
          <summary className="mx-auto inline-flex min-h-11 cursor-pointer list-none items-center gap-1 font-semibold [&::-webkit-details-marker]:hidden">Devamını Gör <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden /></summary>
          <div className="mt-2 space-y-3 text-sm text-white/80">
            <p>Kapadokya balon ve vadi turlarından Karadeniz yaylalarına, Mardin–Şanlıurfa–Nemrut GAP rotasından Efes, Pamukkale ve Bodrum&apos;a kadar uçaklı ve otobüslü paket turlarımızda ulaşım, konaklama ve rehberlik tek pakette sunulur.</p>
            <p>Tüm turlarımız TÜRSAB belgeli acenta güvencesiyle, 6502 sayılı Kanun ve Paket Tur Sözleşmeleri Yönetmeliği&apos;ne uygun sözleşme ve ön bilgilendirme ile satılır. Fiyatlar KDV dahildir; iptal ve iade koşulları her tur sayfasında açıkça belirtilir.</p>
            <p>Erken rezervasyon, grup ve çocuk indirimlerinden yararlanmak için kampanyalar sayfamıza göz atın veya bizi arayın.</p>
          </div>
        </details>
      </div>
      <ul className="mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3 px-4">
        <li><Link href="/acentelerimiz" className={pill}><MapPin className="size-4" aria-hidden /> Acentelerimiz</Link></li>
        <li><a href={`tel:${company.telefon.replace(/[^\d+]/g, "")}`} className={pill}><Phone className="size-4" aria-hidden /> Sizi Arayalım</a></li>
        <li><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={pill}><WhatsAppIcon className="size-4" aria-hidden /> WhatsApp</a></li>
        <li><Link href="/sss" className={pill}><HelpCircle className="size-4" aria-hidden /> Sık Sorulan Sorular</Link></li>
      </ul>
    </section>
  );
}
