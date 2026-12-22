import type { Metadata } from "next";
import Link from "next/link";
import { Award, Bus, HeartHandshake, MapPin, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { TursabTrust } from "@/components/home/TursabTrust";
import { Awards } from "@/components/home/Awards";
import { getBranches, getCompany, waUrlOf } from "@/lib/site-settings";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: "Niğkoç Turizm: TÜRSAB belgeli acenta; Kapadokya, Karadeniz, GAP, Ege ve yurt dışı turları, otobüs kiralama ve otel hizmetleri.",
};

/* Taslak metin: gerçek şirket hikâyesi, kuruluş yılı ve rakamlarla yayın öncesi güncellenmelidir. */
const values = [
  { icon: ShieldCheck, title: "Güvenilir ve Belgeli", text: "TÜRSAB belgeli acentayız. Tüm turlarımız Paket Tur Sözleşmeleri Yönetmeliği'ne uygun, fiyat ve koşullar baştan açık şekilde sunulur." },
  { icon: Bus, title: "Konforlu Ulaşım", text: "Kendi araç filomuzla otobüslü turlar düzenler, gruplar için otobüs kiralama hizmeti veririz." },
  { icon: MapPin, title: "Geniş Rota Ağı", text: "Kapadokya'dan Karadeniz'e, GAP bölgesinden Ege'ye, Balkanlar'dan yurt dışı turlarına uzanan güzergâhlar." },
  { icon: HeartHandshake, title: "Yanınızdayız", text: "Rezervasyondan dönüşe kadar 7/24 destek hattımız ve deneyimli rehberlerimizle her adımda yanınızdayız." },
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
            <p className="text-sm font-bold uppercase tracking-wider text-action">Biz Kimiz?</p>
            <h2 className="text-2xl font-extrabold text-navy sm:text-3xl">Niğde&apos;den Türkiye&apos;ye ve dünyaya seyahat ortağınız</h2>
            <p>{company.legalName}, Kapadokya&apos;dan Karadeniz&apos;e, GAP bölgesinden Ege&apos;ye uzanan yurt içi paket turlarıyla ve seçili yurt dışı rotalarıyla misafirlerine güvenli ve konforlu bir seyahat deneyimi sunar.</p>
            <p>Merkezi Niğde&apos;de bulunan acentamız; Niğde, Nevşehir ve Kayseri çıkışlı turlar, otobüs kiralama ve otel yönlendirme hizmetleriyle bölgenin tanınan seyahat markalarından biri olmayı hedefler.</p>
            <p>Tüm turlarımızı fiyata dahil/hariç hizmetleri, program ve iptal koşullarıyla birlikte baştan açıkça paylaşır; sürpriz ücretlere yer vermeyiz.</p>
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

        <section aria-labelledby="degerler">
          <h2 id="degerler" className="mb-5 text-xl font-extrabold text-navy">Neden Niğkoç Turizm?</h2>
          <ul className="grid gap-4 sm:grid-cols-2">
            {values.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-xl bg-navy/5 text-navy"><Icon className="size-5" aria-hidden /></span>
                <div><h3 className="font-bold text-navy">{title}</h3><p className="mt-1 text-sm text-slate-600">{text}</p></div>
              </li>
            ))}
          </ul>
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
