import Image from "next/image";
import Link from "next/link";
import { Phone, Search, ShieldCheck } from "lucide-react";
import { categories, groups, isRental } from "@/data/tours";
import { legalDocs } from "@/data/legal";
import { getTours } from "@/lib/tour-store";
import { getCompany, waUrlOf } from "@/lib/site-settings";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";

const head = "mb-3 text-sm font-extrabold uppercase tracking-wide text-navy";
const link = "block py-1 text-sm text-slate-600 hover:text-navy hover:underline";
/** Uçak Bileti şimdilik tıklanabilir değil: yazı görünür, hiçbir sayfaya gitmez. */
const isTicket = (id: string) => id === "bilet";

function Col({ title, children }: { title: string; children: React.ReactNode }) {
  return <nav aria-label={title}><p className={head}>{title}</p><ul>{children}</ul></nav>;
}
const L = ({ href, children }: { href?: string; children: React.ReactNode }) => (
  <li>{href ? <Link href={href} className={link}>{children}</Link> : <span className="block py-1 text-sm text-slate-400">{children}</span>}</li>
);

const social = {
  Instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" /></>,
  Facebook: <path d="M14 8h3V4h-3a4 4 0 0 0-4 4v2H7v4h3v7h4v-7h3l1-4h-4V8.5c0-.3.2-.5.5-.5Z" fill="currentColor" stroke="none" />,
  YouTube: <><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9 5 3-5 3V9Z" fill="currentColor" stroke="none" /></>,
} as const;

export function Footer() {
  const company = getCompany();
  const whatsappUrl = waUrlOf(company);
  const links = [
    { label: "Instagram" as const, href: company.instagram }, { label: "Facebook" as const, href: company.facebook }, { label: "YouTube" as const, href: company.youtube },
  ].filter((x) => x.href);
  const all = getTours();
  const popular = all.filter((t) => !isRental(t) && t.category !== "bilet" && !t.cityOnly).slice(0, 7);
  const rentals = all.filter(isRental);
  return (
    <footer className="mt-16 bg-slate-100 text-slate-700">
      {/* Üst şerit: logo, telefon, sosyal medya */}
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-5 px-4 pt-12">
        <Link href="/" aria-label={`${company.agencyName} ana sayfa`}>
          <Image src="/img/logo-word.png" alt={`${company.agencyName} logosu`} width={1000} height={205} className="h-14 w-auto" />
        </Link>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <a href={`tel:${company.telefon.replace(/\s/g, "")}`} className="inline-flex items-center gap-2 text-xl font-extrabold text-navy hover:underline"><Phone className="size-5" aria-hidden />{company.telefon}</a>
          {links.length > 0 && (
            <div className="flex gap-2">
              {links.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex size-11 items-center justify-center rounded-full bg-slate-500 text-white hover:bg-navy">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{social[label]}</svg>
                </a>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Birinci sıra: bağlantı sütunları */}
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-8 px-4 pt-10 pb-14 sm:grid-cols-3 lg:grid-cols-5">
        <Col title="Kurumsal">
          <L href="/">Anasayfa</L><L href="/hakkimizda">Hakkımızda</L><L href="/acentelerimiz">Acentelerimiz</L><L href="/iletisim">İletişim</L><L href="/sss">Sıkça Sorulan Sorular</L>
        </Col>
        <Col title="Hızlı Erişim">
          <L href="/kampanyalar">Kampanyalar</L><L href="/blog">Blog ve Rehberler</L><L href="/turlar?ulasim=ucak">Uçaklı Turlar</L><L href="/turlar?ulasim=otobus">Otobüslü Turlar</L>
          <L href="/favoriler">Favorilerim</L><L href="/karsilastir">Tur Karşılaştır</L><L href="/sepetim">Sepetim</L><L href="/hesabim">Hesabım</L>
        </Col>
        <Col title="Kategoriler">
          {groups.map((g) => <L key={g.id} href={isTicket(g.id) ? undefined : `/turlar?grup=${g.id}`}>{g.name}</L>)}
        </Col>
        <Col title="Bölgeler">
          {categories.filter((c) => !["kiralama", "bilet"].includes(c.id)).map((c) => <L key={c.id} href={`/turlar?kategori=${c.id}`}>{c.name}</L>)}
        </Col>
        <Col title="Bilgilendirme">
          {legalDocs.map((d) => <L key={d.slug} href={`/bilgilendirme/${d.slug}`}>{d.title}</L>)}
        </Col>
      </div>

      {/* Renkli kavisli ayraç (yalnızca lacivert/mavi tonlar) */}
      <svg aria-hidden viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-10 w-full sm:h-14">
        <defs>
          <linearGradient id="ftsw" x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--color-navy)" }} /><stop offset="0.28" style={{ stopColor: "var(--color-navy)" }} />
            <stop offset="0.28" style={{ stopColor: "var(--color-blue-700)" }} /><stop offset="0.5" style={{ stopColor: "var(--color-blue-700)" }} />
            <stop offset="0.5" style={{ stopColor: "var(--color-sky-500)" }} /><stop offset="0.72" style={{ stopColor: "var(--color-sky-500)" }} />
            <stop offset="0.72" style={{ stopColor: "var(--color-sky-300)" }} /><stop offset="1" style={{ stopColor: "var(--color-sky-300)" }} />
          </linearGradient>
        </defs>
        <path d="M0 40 Q720 -14 1440 40 L1440 48 Q720 2 0 48 Z" fill="url(#ftsw)" />
      </svg>

      {/* İkinci sıra: popüler turlar, kiralama, iletişim, rozet ve maskot */}
      <div className="bg-slate-50">
        <div className="mx-auto grid max-w-7xl gap-x-6 gap-y-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.4fr_1.2fr_1.2fr_1fr]">
          <Col title="Popüler Turlar">{popular.map((t) => <L key={t.slug} href={`/turlar/${t.slug}`}>{t.title}</L>)}</Col>
          <Col title="Otobüs Kiralama">
            {rentals.map((t) => <L key={t.slug} href={`/turlar/${t.slug}`}>{t.title}</L>)}
          </Col>
          <div>
            <p className={head}>İletişim</p>
            <ul className="space-y-1.5 text-sm text-slate-600">
              <li className="flex items-start gap-2.5"><Phone className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden /><a href={`tel:${company.telefon.replace(/\s/g, "")}`} className="hover:underline">{company.telefon}</a></li>
              <li className="flex items-start gap-2.5"><WhatsAppIcon className="mt-0.5 size-4 shrink-0" /><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp: {company.whatsapp}</a></li>
              <li className="break-all pl-[26px]"><a href={`mailto:${company.eposta}`} className="hover:underline">{company.eposta}</a></li>
              <li className="pl-[26px]">{company.adres}</li>
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link href="/hesabim" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-navy px-4 text-sm font-bold text-white hover:bg-navy/90"><Search className="size-4" aria-hidden />Rezervasyon Sorgula</Link>
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-navy/30 px-4 text-sm font-bold text-navy hover:bg-white"><WhatsAppIcon className="size-4" />Bize Sorun</a>
            </div>
          </div>
          <div className="flex flex-col items-center gap-3 sm:col-span-2 lg:col-span-1">
            <figure className="flex w-[178px] flex-col items-center gap-1.5">
              <a href="https://www.tursab.org.tr/tr/ddsv" target="_blank" rel="noopener noreferrer" title="TÜRSAB Dijital Doğrulama Sistemi: acentemizi sorgulayın" className="rounded-md transition hover:opacity-90 hover:shadow-md"><Image src="/img/markalar/tursab-dds-9956.webp" alt={`TÜRSAB Dijital Doğrulama Sistemi, belge no ${company.tursabBelgeNo}: TÜRSAB sitesinde sorgula (yeni sekmede açılır)`} width={233} height={105} className="h-20 w-auto rounded-md" sizes="178px" /></a>
              <figcaption className="text-center leading-tight"><span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-navy"><ShieldCheck className="size-3.5 shrink-0" aria-hidden />TÜRSAB Güvencesi · {company.tursabGrup} Grubu</span><span className="block whitespace-nowrap text-[10px] text-slate-500">Belge No: {company.tursabBelgeNo}</span></figcaption>
            </figure>
            <Image src="/img/mascot-nigkoc.webp" alt="Niğkoç maskotu: mavi şapkalı, güneş gözlüklü, el sallayan turuncu karakter" width={560} height={578} className="h-auto w-44 drop-shadow-xl" />
          </div>
        </div>

        {/* Alt şerit: hukuki bağlantılar ve telif */}
        <div className="border-t border-slate-200">
          <div className="mx-auto max-w-7xl px-4 py-5">
            <p className="text-sm text-slate-600">
              {legalDocs.map((d, i) => <span key={d.slug}>{i > 0 && <span aria-hidden className="mx-2 text-slate-400">•</span>}<Link href={`/bilgilendirme/${d.slug}`} className="hover:text-navy hover:underline">{d.title}</Link></span>)}
            </p>
            <p className="mt-3 text-xs text-slate-500">© {new Date().getFullYear()} {company.legalName}. Tüm hakları saklıdır.</p>
            <p className="mt-1 text-xs text-slate-400">TÜRSAB Belge No: {company.tursabBelgeNo} · Fiyatlar, görseller ve içerikler örnektir.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
