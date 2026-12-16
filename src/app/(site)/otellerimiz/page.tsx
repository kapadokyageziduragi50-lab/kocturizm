import type { Metadata } from "next";
import { Hotel, Phone } from "lucide-react";
import { PageHero } from "@/components/shared/PageHero";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { getSiteInfo } from "@/lib/site-settings";

export const metadata: Metadata = { title: "Otellerimiz", description: "Turlarımızda konakladığımız oteller ve konaklama bilgisi." };

export default function HotelsPage() {
  const info = getSiteInfo();
  return (
    <>
      <PageHero title="Otellerimiz" crumb="Otellerimiz" description="Konaklama seçeneklerimiz." />
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border bg-white p-8 text-center shadow-sm">
          <Hotel className="mx-auto size-10 text-navy" aria-hidden />
          <h2 className="mt-4 text-xl font-bold text-navy">Otel listemiz hazırlanıyor</h2>
          <p className="mt-2 text-sm text-slate-600">Otellerimiz yakında bu sayfada yer alacak. Konaklama hakkında bilgi almak için bize ulaşabilirsiniz.</p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <a href={info.whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> WhatsApp ile Sorun</a>
            <a href={`tel:${info.telefon.replace(/\s/g, "")}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-navy px-6 text-sm font-bold text-navy hover:bg-navy hover:text-white"><Phone className="size-4" aria-hidden /> {info.telefon}</a>
          </div>
        </div>
      </div>
    </>
  );
}
