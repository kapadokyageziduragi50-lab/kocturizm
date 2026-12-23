import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { ContactForm } from "@/components/shared/ContactForm";
import { getCompany, waUrlOf } from "@/lib/site-settings";

export const metadata: Metadata = { title: "İletişim" };

export default function ContactPage() {
  const company = getCompany(); const whatsappUrl = waUrlOf(getCompany());
  const mapQuery = encodeURIComponent(company.adres);
  const rows = [
    { Icon: WhatsAppIcon, label: "WhatsApp Hattı", value: company.whatsapp, href: whatsappUrl },
    { Icon: Phone, label: "Telefon", value: company.telefon, href: `tel:${company.telefon.replace(/\s/g, "")}` },
    { Icon: Mail, label: "E-posta", value: company.eposta, href: `mailto:${company.eposta}` },
    { Icon: MapPin, label: "Adres", value: company.adres },
  ];
  return (
    <>
      <PageHero title="İletişim" crumb="İletişim" description="Sorularınız için her gün 09:00 - 23:59 arası yanınızdayız." />
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-2">
        <ul className="space-y-4">
          {rows.map(({ Icon, label, value, href }) => (
            <li key={label} className="flex items-center gap-4 rounded-2xl bg-sky-50 p-5">
              <span className="inline-flex size-12 items-center justify-center rounded-xl bg-white text-navy"><Icon className="size-6" aria-hidden /></span>
              <div><p className="text-xs font-bold uppercase text-slate-500">{label}</p>{href ? <a href={href} className="font-semibold text-navy hover:underline">{value}</a> : <p className="font-semibold text-navy">{value}</p>}</div>
            </li>
          ))}
        </ul>
        <ContactForm />
      </div>
      <section aria-labelledby="harita-b" className="mx-auto max-w-6xl px-4 pb-12">
        <h2 id="harita-b" className="mb-4 text-xl font-extrabold text-navy">Ofisimiz Haritada</h2>
        <div className="overflow-hidden rounded-2xl border bg-white shadow-sm">
          <iframe title={`${company.agencyName} ofisinin Google Haritalar konumu`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block h-72 w-full sm:h-96"
            src={`https://www.google.com/maps?output=embed&hl=tr&q=${mapQuery}`} />
          <div className="flex flex-col gap-3 border-t p-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-start gap-2 text-sm text-slate-700"><MapPin className="mt-0.5 size-4 shrink-0 text-navy" aria-hidden />{company.adres}</p>
            <a href={`https://www.google.com/maps/search/?api=1&query=${mapQuery}`} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border-2 border-navy px-5 text-sm font-bold text-navy hover:bg-navy hover:text-white">Yol Tarifi Al<span className="sr-only"> (yeni sekmede Google Haritalar açılır)</span></a>
          </div>
        </div>
      </section>
    </>
  );
}
