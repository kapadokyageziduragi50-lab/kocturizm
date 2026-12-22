import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Metadata } from "next";
import { Mail, MapPin, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { ContactForm } from "@/components/shared/ContactForm";
import { getCompany, waUrlOf } from "@/lib/site-settings";

export const metadata: Metadata = { title: "İletişim" };

export default function ContactPage() {
  const company = getCompany(); const whatsappUrl = waUrlOf(getCompany());
  const rows = [
    { Icon: WhatsAppIcon, label: "WhatsApp Hattı", value: company.whatsapp, href: whatsappUrl },
    { Icon: Phone, label: "Telefon", value: company.kiralamaTelefon, href: `tel:${company.kiralamaTelefon.replace(/\s/g, "")}` },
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
    </>
  );
}
