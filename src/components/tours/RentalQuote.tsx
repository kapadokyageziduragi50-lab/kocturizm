import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import Link from "next/link";
import { Phone } from "lucide-react";
import type { Tour } from "@/data/tours";
import { formatPrice } from "@/lib/format";
import { waLink } from "@/lib/wa";
import { actionButton } from "@/components/shared/styles";
import { cn } from "@/lib/utils";

/** Otobüs kiralama: tarih ve kişi seçimi yoktur; güzergâh ve gün sayısına göre teklif alınır. */
export function RentalQuote({ tour, telefon, id = "teklif" }: { tour: Tour; telefon: string; id?: string }) {
  const msg = encodeURIComponent(`${tour.title} için teklif almak istiyorum. Tarih, güzergâh ve yolcu sayısı: `);
  return (
    <div id={id} className="space-y-4 rounded-2xl border bg-white p-5 shadow-lg">
      <div>
        <p className="text-sm text-slate-500">Başlangıç fiyatı</p>
        <p className="text-3xl font-extrabold text-action">{formatPrice(tour.price)} <span className="text-sm font-medium text-slate-500">/ {tour.priceUnit ?? "araç / gün"}</span></p>
        <p className="mt-1 text-xs text-slate-500">Kesin fiyat güzergâh, gün sayısı ve kilometreye göre belirlenir. Detaylı fiyat bilgisi için iletişime geçiniz.</p>
      </div>
      <a href={`${waLink(telefon)}?text=${msg}`} target="_blank" rel="noopener noreferrer" className={cn(actionButton, "w-full gap-2")}><WhatsAppIcon className="size-4" variant="mono" /> WhatsApp&apos;tan Teklif Al</a>
      <a href={`tel:${telefon.replace(/[^\d+]/g, "")}`} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border-2 border-navy text-sm font-bold text-navy hover:bg-navy/5"><Phone className="size-4" aria-hidden /> {telefon}</a>
      <Link href="/iletisim" className="block text-center text-sm font-semibold text-slate-600 underline">İletişim formundan yazın</Link>
    </div>
  );
}
