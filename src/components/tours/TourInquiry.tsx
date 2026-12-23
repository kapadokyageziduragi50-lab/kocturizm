import { Phone } from "lucide-react";
import type { Tour } from "@/data/tours";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import { hasPrice, tourPrice } from "@/lib/format";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

/** Fiyatı henüz girilmemiş turda rezervasyon kutusunun yerine çıkar: WhatsApp veya telefonla fiyat ve tarih sorulur. */
export function TourInquiry({ tour, telefon, whatsappUrl, id = "bilgi" }: { tour: Tour; telefon: string; whatsappUrl: string; id?: string }) {
  const msg = encodeURIComponent(`${tour.title}${tour.tourCode ? ` (${tour.tourCode})` : ""} için fiyat ve hareket tarihi hakkında bilgi almak istiyorum. Kişi sayısı: `);
  return (
    <div id={id} className="scroll-mt-44 space-y-4 rounded-2xl border bg-white p-5 shadow-lg">
      <div>
        {hasPrice(tour) ? <>
          {tour.priceFrom && <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">başlayan fiyatlarla</p>}
          <p className="text-3xl font-extrabold text-action">{tourPrice(tour)} <span className="text-sm font-medium text-slate-500">/ {tour.priceUnit ?? "kişi başı"}</span></p>
          <p className="mt-2 text-sm text-slate-600">Hareket tarihleri ve kesin fiyat için bize yazın veya arayın.</p>
        </> : <>
          <p className="text-2xl font-extrabold text-navy">Fiyat ve tarih için bilgi alın</p>
          <p className="mt-1 text-sm text-slate-600">Bu turun fiyatı ve hareket tarihleri için bize yazın veya arayın.</p>
        </>}
      </div>
      <a href={`${whatsappUrl}?text=${msg}`} target="_blank" rel="noopener noreferrer" className={cn(actionButton, "w-full gap-2")}><WhatsAppIcon className="size-4" variant="mono" /> WhatsApp&apos;tan Bilgi Al</a>
      <a href={`tel:${telefon.replace(/[^\d+]/g, "")}`} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-navy text-sm font-bold text-navy hover:bg-navy/5"><Phone className="size-4" aria-hidden /> {telefon}</a>
    </div>
  );
}
