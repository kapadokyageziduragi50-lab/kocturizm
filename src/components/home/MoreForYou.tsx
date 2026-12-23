import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import Link from "next/link";
import { ArrowRight, ChevronDown, GraduationCap, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { getCompany, waUrlOf } from "@/lib/site-settings";

const pill = "group inline-flex min-h-14 items-center gap-3 rounded-full border border-slate-200 bg-white py-2 pl-2 pr-5 text-sm font-bold text-navy shadow-sm outline-none transition hover:-translate-y-0.5 hover:text-white hover:shadow-lg focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 motion-reduce:transition-none motion-reduce:hover:translate-y-0";
const hoverOrange = "hover:border-transparent hover:bg-gradient-to-r hover:from-orange-400 hover:to-action-dark";
const hoverGreen = "hover:border-emerald-600 hover:bg-emerald-600";
const chip = "flex size-10 shrink-0 items-center justify-center rounded-full bg-navy/5 text-navy transition-colors group-hover:bg-white/15 group-hover:text-white";
const arrow = "size-4 text-slate-400 transition group-hover:translate-x-0.5 group-hover:text-white motion-reduce:transition-none";

/** Tam genişlikli lacivert bilgi bandı (SEO metni + hızlı bağlantılar). */
export function MoreForYou() {
  const whatsappUrl = waUrlOf(getCompany());
  return (
    <section aria-labelledby="daha-fazla" className="relative overflow-hidden border-y bg-slate-50 py-14 text-slate-800">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute -left-24 -top-28 size-80 rounded-full bg-sky-300/20 blur-3xl" />
        <div className="absolute -right-24 -bottom-32 size-96 rounded-full bg-navy/[0.06] blur-2xl" />
        <div className="absolute -left-16 top-1/2 size-64 -translate-y-1/2 rounded-full border border-navy/10" />
        <div className="absolute -left-4 top-1/2 size-40 -translate-y-1/2 rounded-full border border-navy/10" />
        <div className="absolute -right-20 -top-24 size-72 rounded-full border border-navy/10" />
        <div className="absolute -right-6 -top-10 size-44 rounded-full border border-navy/10" />
        <div className="absolute -bottom-12 left-[12%] size-36 rotate-12 rounded-3xl bg-navy/[0.04]" />
        <div className="absolute right-[10%] top-1/3 size-24 -rotate-12 rounded-2xl bg-sky-400/10" />
        <svg className="absolute inset-0 size-full text-navy/15" preserveAspectRatio="none" viewBox="0 0 1000 300" fill="none">
          <path d="M-20 270 C 200 180, 380 300, 560 240 S 860 120, 1020 190" stroke="currentColor" strokeWidth="2" strokeDasharray="7 9" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      <div className="relative mx-auto max-w-4xl px-4 text-center">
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
      <ul className="relative mx-auto mt-8 flex max-w-4xl flex-wrap justify-center gap-3 px-4 sm:gap-4">
        <li><Link href="/grup-teklif" className={cn(pill, hoverOrange)}><span className={chip}><Users className="size-5" aria-hidden /></span>Grup Teklifi<ArrowRight className={arrow} aria-hidden /></Link></li>
        <li><Link href="/okul-turlari" className={cn(pill, hoverOrange)}><span className={chip}><GraduationCap className="size-5" aria-hidden /></span>Okul Turları<ArrowRight className={arrow} aria-hidden /></Link></li>
        <li><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={cn(pill, hoverGreen)}><span className={cn(chip, "bg-emerald-50 text-emerald-600")}><WhatsAppIcon variant="mono" className="size-5" /></span>WhatsApp<ArrowRight className={arrow} aria-hidden /></a></li>
      </ul>
    </section>
  );
}
