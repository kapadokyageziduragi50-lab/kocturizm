import { BedDouble, Phone } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";

export function HotelContact({ whatsappUrl, telefon }: { whatsappUrl: string; telefon: string }) {
  return (
    <div className="mx-auto max-w-2xl rounded-2xl border bg-white p-8 text-center shadow-sm">
      <BedDouble className="mx-auto size-10 text-navy" aria-hidden />
      <h2 className="mt-4 text-xl font-bold text-navy">Başka bir bölgede otel mi arıyorsunuz?</h2>
      <p className="mt-2 text-sm text-slate-600">Listede olmayan bölge ve oteller için de bize ulaşabilirsiniz.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-action px-6 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> WhatsApp ile Sorun</a>
        <a href={`tel:${telefon.replace(/\s/g, "")}`} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-navy px-6 text-sm font-bold text-navy hover:bg-navy hover:text-white"><Phone className="size-4" aria-hidden /> {telefon}</a>
      </div>
    </div>
  );
}
