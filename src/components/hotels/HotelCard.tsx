import Image from "next/image";
import { Hotel as HotelIcon, MapPin, Star, Utensils } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Hotel } from "@/data/hotels";

/** Otel tanıtım kartı: fiyat yazılmaz, bilgi WhatsApp'tan istenir. */
export function HotelCard({ hotel: h, contactUrl }: { hotel: Hotel; contactUrl: string }) {
  return (
    <li className="flex flex-col overflow-hidden rounded-2xl border bg-white shadow-sm">
      {h.photo ? (
        <div className="relative aspect-[3/2] w-full bg-slate-100">
          <Image src={h.photo.src} alt={h.photo.alt} fill sizes="(min-width:1024px) 360px, (min-width:768px) 50vw, 100vw" className="object-cover" />
        </div>
      ) : (
        <div className="flex h-20 items-center justify-center bg-gradient-to-r from-navy to-sky-700 text-white/80"><HotelIcon className="size-9" aria-hidden /></div>
      )}
      <div className="flex flex-1 flex-col p-5">
        {h.sample && <span className="mb-2 w-fit rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">Örnek</span>}
        <h4 className="text-lg font-bold text-navy">{h.name}</h4>
        {h.stars && (
          <p className="mt-1 flex items-center gap-1" role="img" aria-label={`${h.stars} yıldızlı`}>
            {Array.from({ length: h.stars }, (_, i) => <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden />)}
          </p>
        )}
        {h.description && <p className="mt-3 text-sm leading-relaxed text-slate-700">{h.description}</p>}
        <p className="mt-3 flex items-center gap-2 text-sm text-slate-600"><MapPin className="size-4 shrink-0" aria-hidden /> {h.area}</p>
        {h.board && <p className="mt-1 flex items-center gap-2 text-sm text-slate-600"><Utensils className="size-4 shrink-0" aria-hidden /> {h.board}</p>}
        <ul className="mb-5 mt-3 flex flex-wrap gap-2">
          {h.features.map((f) => <li key={f} className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">{f}</li>)}
        </ul>
        {h.note && <p className="mb-5 text-xs text-slate-500">{h.note}</p>}
        <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="mt-auto inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-action px-5 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> Bilgi ve Fiyat Al</a>
        {h.photo && (
          <p className="mt-3 text-[11px] text-slate-500">Fotoğraf: <a href={h.photo.credit.url} target="_blank" rel="noopener noreferrer" className="underline">{h.photo.credit.author}, {h.photo.credit.license}</a></p>
        )}
      </div>
    </li>
  );
}
