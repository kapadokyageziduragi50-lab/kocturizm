import Image from "next/image";
import Link from "next/link";
import { categories, groups } from "@/data/tours";
import { legalDocs } from "@/data/legal";
import { heroSlides } from "@/data/tour-images";
import { getCompany, waUrlOf } from "@/lib/site-settings";
import { TursabBadge } from "@/components/shared/TursabBadge";
import { brands } from "@/data/brands";

const link = "hover:text-white hover:underline";
const suggestions = [
  { href: "/turlar?indirim=1", label: "İndirimli Turlar" }, { href: "/kampanyalar", label: "Kampanyalar" }, { href: "/blog", label: "Blog ve Rehberler" }, { href: "/turlar?ulasim=ucak", label: "Uçaklı Turlar" },
  { href: "/turlar?ulasim=otobus", label: "Otobüslü Turlar" }, { href: "/turlar?grup=kiralama", label: "Otobüs Kiralama" }, { href: "/turlar?grup=bilet", label: "Uçak Bileti" },
  { href: "/favoriler", label: "Favorilerim" }, { href: "/karsilastir", label: "Tur Karşılaştır" },
];
const cta = heroSlides[0].photo;

export function Footer() {
  const company = getCompany(); const whatsappUrl = waUrlOf(getCompany());
  return (
    <footer className="mt-16 bg-navy text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1.1fr]">
        <nav aria-label="Kategoriler"><p className="mb-3 text-lg font-bold">Kategoriler</p>
          <ul className="space-y-2 text-sm text-white/80">
            {groups.map((g) => <li key={g.id}><Link href={`/turlar?grup=${g.id}`} className={link}>{g.name}</Link></li>)}
            {categories.map((c) => <li key={c.id}><Link href={`/turlar?kategori=${c.id}`} className={link}>{c.name}</Link></li>)}
          </ul></nav>
        <nav aria-label="Önerilerimiz"><p className="mb-3 text-lg font-bold">Önerilerimiz</p>
          <ul className="space-y-2 text-sm text-white/80">{suggestions.map((l) => <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>)}</ul></nav>
        <div className="space-y-2 text-sm text-white/80">
          <p className="mb-3 text-lg font-bold text-white">İletişim</p>
          <p>{company.telefon}</p><p>WhatsApp: {company.whatsapp}</p><p>{company.eposta}</p><p>{company.adres}</p>
          <div className="flex gap-2 pt-2">
            {[{ short: "IG", label: "Instagram", href: company.instagram }, { short: "FB", label: "Facebook", href: company.facebook }, { short: "YT", label: "YouTube", href: company.youtube }].filter((x) => x.href).map(({ short, label, href }) => <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex size-11 items-center justify-center rounded-full border border-white/40 text-xs font-bold hover:bg-white/15">{short}</a>)}
          </div>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-sky-100 p-6 text-navy md:col-span-2 lg:col-span-1">
          <Image src={cta.src} alt="" fill sizes="400px" className="object-cover opacity-25" />
          <div className="relative">
            <p className="text-xl font-extrabold">Kararsızlığa Karşı,<br />Biz Varız!</p>
            <p className="mt-2 text-sm text-slate-700">Kararsız kalmayın; uzman danışmanlarımıza sorun, hayalinizdeki tatile ulaşın.</p>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold shadow hover:bg-slate-50">Bize Sorun →</a>
          </div>
        </div>
      </div>
      <div className="border-t border-white/15">
        <nav aria-label="Kurumsal ve bilgilendirme" className="mx-auto flex max-w-7xl flex-wrap justify-center gap-x-6 gap-y-1 px-4 py-4 text-sm text-white/85">
          <Link href="/iletisim" className={`${link} py-2`}>İletişim</Link><Link href="/hakkimizda" className={`${link} py-2`}>Hakkımızda</Link><Link href="/acentelerimiz" className={`${link} py-2`}>Acentelerimiz</Link><Link href="/sss" className={`${link} py-2`}>Sıkça Sorulan Sorular</Link>
          {legalDocs.map((d) => <Link key={d.slug} href={`/bilgilendirme/${d.slug}`} className={`${link} py-2`}>{d.title}</Link>)}
        </nav>
      </div>
      <div className="bg-black/25">
        <div className="mx-auto max-w-7xl px-4 pt-5">
          <div className="flex flex-col items-center gap-5 rounded-3xl bg-white px-6 py-5 text-navy shadow-sm md:flex-row md:justify-between">
            <div className="flex flex-col items-center gap-5 sm:flex-row">
              <Image src="/img/logo-kis.webp" alt={`${company.agencyName} logosu`} width={900} height={300} className="h-16 w-auto" />
              {brands.length > 0 && (
                <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3 sm:border-l sm:border-slate-200 sm:pl-6">
                  <p className="text-sm font-semibold text-slate-700">Markalarımız</p>
                  {brands.map((b) => {
                    const inner = b.logo
                      ? <Image src={b.logo} alt={`${b.name} logosu`} width={160} height={48} className="h-8 w-auto opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0" />
                      : <span className="text-lg font-extrabold tracking-tight text-slate-500 transition hover:text-navy">{b.name}</span>;
                    return b.href
                      ? <a key={b.name} href={b.href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center">{inner}</a>
                      : <span key={b.name} className="inline-flex min-h-11 items-center">{inner}</span>;
                  })}
                </div>
              )}
            </div>
            <TursabBadge />
          </div>
          <p className="mt-3 text-center text-xs text-white/65">© {new Date().getFullYear()} {company.legalName}. Tüm hakları saklıdır.</p>
        </div>
        <p className="px-4 pb-4 pt-1 text-center text-xs text-white/50">TÜRSAB Belge No: {company.tursabBelgeNo} · Fiyatlar, görseller ve içerikler örnektir.</p>
      </div>
    </footer>
  );
}
