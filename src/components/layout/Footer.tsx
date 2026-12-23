import Image from "next/image";
import Link from "next/link";
import { ChevronRight, Mail, MapPin, Phone, Search, ShieldCheck } from "lucide-react";
import { categories, groups } from "@/data/tours";
import { legalDocs } from "@/data/legal";
import { getCompany, waUrlOf } from "@/lib/site-settings";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";

const row = "flex items-start gap-2.5";
const ic = "mt-0.5 size-4 shrink-0 text-white";
const link = "inline-flex items-start gap-1.5 py-1 hover:text-white hover:underline";
const head = "mb-4 text-sm font-extrabold uppercase tracking-wide text-white";
/** Uçak Bileti şimdilik tıklanabilir değil: yazı görünür, hiçbir sayfaya gitmez. */
const isTicket = (id: string) => id === "bilet";

function Item({ href, children }: { href?: string; children: React.ReactNode }) {
  return (
    <li>
      {href ? (
        <Link href={href} className={link}><ChevronRight className="mt-1 size-3.5 shrink-0 text-white/50" aria-hidden />{children}</Link>
      ) : (
        <span className="inline-flex items-start gap-1.5 py-1"><ChevronRight className="mt-1 size-3.5 shrink-0 text-white/30" aria-hidden />{children}</span>
      )}
    </li>
  );
}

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
  return (
    <footer className="relative mt-16 overflow-hidden bg-gradient-to-br from-navy via-navy to-blue-800 text-white">
      {/* Süs: ince kesikli rota çizgisi */}
      <svg aria-hidden viewBox="0 0 1200 400" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full opacity-[0.12]">
        <path d="M-20 360 C 250 330, 330 120, 620 190 S 1000 60, 1230 20" fill="none" stroke="white" strokeWidth="2" strokeDasharray="8 10" />
      </svg>
      <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.1fr]">
        <div className="sm:col-span-2 lg:col-span-1">
          <Image src="/img/logo-white-kirpik.png" alt={`${company.agencyName} logosu`} width={1200} height={204} className="mb-4 h-12 w-auto max-w-full object-contain object-left" />
          <div className="space-y-2.5 text-sm text-white/85">
            <p className={row}><Phone className={ic} aria-hidden /><a href={`tel:${company.telefon.replace(/\s/g, "")}`} className="hover:underline">{company.telefon}</a></p>
            <p className={row}><WhatsAppIcon variant="mono" className={ic} /><a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="hover:underline">WhatsApp: {company.whatsapp}</a></p>
            <p className={row}><Mail className={ic} aria-hidden /><a href={`mailto:${company.eposta}`} className="break-all hover:underline">{company.eposta}</a></p>
            <p className={row}><MapPin className={ic} aria-hidden /><span><b className="block text-white">Merkez</b>{company.adres}</span></p>
          </div>
          <div className="mt-5 flex flex-wrap gap-2">
            <Link href="/hesabim" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-white px-4 text-sm font-bold text-navy hover:bg-slate-100"><Search className="size-4" aria-hidden />Rezervasyon Sorgula</Link>
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-white/40 px-4 text-sm font-bold hover:bg-white/10"><WhatsAppIcon variant="mono" className="size-4" />Bize Sorun</a>
          </div>
        </div>

        <nav aria-label="Kurumsal"><p className={head}>Kurumsal</p>
          <ul className="text-sm text-white/80">
            <Item href="/">Anasayfa</Item><Item href="/hakkimizda">Hakkımızda</Item><Item href="/acentelerimiz">Acentelerimiz</Item><Item href="/iletisim">İletişim</Item><Item href="/sss">Sıkça Sorulan Sorular</Item>
            {legalDocs.map((d) => <Item key={d.slug} href={`/bilgilendirme/${d.slug}`}>{d.title}</Item>)}
          </ul></nav>

        <nav aria-label="Hızlı erişim"><p className={head}>Hızlı Erişim</p>
          <ul className="text-sm text-white/80">
            <Item href="/grup-teklif">Grup Teklifi</Item><Item href="/okul-turlari">Okul Turları</Item><Item href="/kampanyalar">Kampanyalar</Item><Item href="/blog">Blog ve Rehberler</Item><Item href="/turlar?ulasim=ucak">Uçaklı Turlar</Item><Item href="/turlar?ulasim=otobus">Otobüslü Turlar</Item>
            <Item href="/favoriler">Favorilerim</Item><Item href="/karsilastir">Tur Karşılaştır</Item><Item href="/sepetim">Sepetim</Item><Item href="/hesabim">Hesabım</Item>
          </ul></nav>

        <nav aria-label="Kategoriler"><p className={head}>Kategoriler</p>
          <ul className="text-sm text-white/80">
            {groups.map((g) => <Item key={g.id} href={isTicket(g.id) ? undefined : `/turlar?grup=${g.id}`}>{g.name}</Item>)}
            {categories.map((c) => <Item key={c.id} href={isTicket(c.id) ? undefined : `/turlar?kategori=${c.id}`}>{c.name}</Item>)}
          </ul></nav>

        <div><p className={head}>Sosyal Medya</p>
          {links.length > 0 && (
            <div className="mb-5 flex gap-2">
              {links.map(({ label, href }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="inline-flex size-11 items-center justify-center rounded-lg bg-white/10 hover:bg-white/20">
                  <svg viewBox="0 0 24 24" aria-hidden className="size-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{social[label]}</svg>
                </a>
              ))}
            </div>
          )}
          <figure className="flex w-[178px] flex-col items-center gap-1.5">
            <a href="https://www.tursab.org.tr/tr/ddsv" target="_blank" rel="noopener noreferrer" title="TÜRSAB Dijital Doğrulama Sistemi: acentemizi sorgulayın" className="rounded-md transition hover:opacity-90 hover:shadow-md"><Image src="/img/markalar/tursab-dds-9956.webp" alt={`TÜRSAB Dijital Doğrulama Sistemi, belge no ${company.tursabBelgeNo}: TÜRSAB sitesinde sorgula (yeni sekmede açılır)`} width={233} height={105} className="h-20 w-auto rounded-md" sizes="178px" /></a>
            <figcaption className="text-center leading-tight"><span className="inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-semibold text-white"><ShieldCheck className="size-3.5 shrink-0" aria-hidden />TÜRSAB Güvencesi · {company.tursabGrup} Grubu</span><span className="block whitespace-nowrap text-[10px] text-white/70">Belge No: {company.tursabBelgeNo}</span></figcaption>
          </figure>
          <Image src="/img/mascot-nigkoc.webp" alt="Niğkoç maskotu: mavi şapkalı, güneş gözlüklü, el sallayan turuncu karakter" width={560} height={578} className="mx-auto mt-6 h-auto w-52 drop-shadow-xl lg:ml-0 lg:w-60" />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4" aria-hidden>
        <div className="flex h-[3px] overflow-hidden rounded-full">
          <span className="w-[22%] bg-orange-300" /><span className="w-[26%] bg-orange-600" /><span className="flex-1 bg-action" />
        </div>
      </div>
      <div className="relative bg-black/25">
        <div className="mx-auto max-w-7xl px-4 py-5 text-center sm:text-left">
          <p className="text-xs text-white/70">© {Math.max(2027, new Date().getFullYear())} Niğkoç Turizm Seyahat Acentası Ltd. Şti. Tüm hakları saklıdır.</p>
          <p className="mt-1 text-xs text-white/50">TÜRSAB Belge No: {company.tursabBelgeNo}</p>
        </div>
      </div>
    </footer>
  );
}
