import Image from "next/image";
import { Check, Hotel as HotelIcon, MapPin, Star, Utensils } from "lucide-react";
import { WhatsAppIcon } from "@/components/shared/WhatsAppIcon";
import type { Hotel } from "@/data/hotels";

/** Yatay otel kartı (fotoğraf · bilgiler · buton); mobilde alt alta dizilir. Fiyat yazılmaz, bilgi WhatsApp'tan istenir. */
export function HotelCard({ hotel: h, contactUrl }: { hotel: Hotel; contactUrl: string }) {
  const mapUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name} ${h.area}`)}`;
  return (
    <li className="overflow-hidden rounded-2xl border bg-white shadow-sm transition hover:shadow-md">
      <div className="flex flex-col md:grid md:grid-cols-[17rem_1fr] xl:grid-cols-[17rem_1fr_12.5rem]">
        <div className="p-3 md:p-4 md:pr-0">
          <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl bg-gradient-to-br from-navy to-sky-700 md:aspect-auto md:h-full md:min-h-52">
            {h.photo
              ? <Image src={h.photo.src} alt={h.photo.alt} fill sizes="(min-width:768px) 272px, 100vw" className="object-cover" />
              : <span className="absolute inset-0 grid place-items-center text-white/80"><HotelIcon className="size-12" aria-hidden /></span>}
            {(h.photo?.stock || h.photo?.place) && <span className="absolute bottom-3 left-3 right-3 w-fit rounded-md bg-white/90 px-2 py-1 text-xs font-semibold text-navy">{h.photo.stock ? "Temsili görsel" : `Bölgeden: ${h.photo.place}`}</span>}
          </div>
        </div>
        <div className="min-w-0 px-4 pb-4 md:p-5">
          {h.sample && <span className="mb-2 inline-block rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">Örnek</span>}
          <h4 className="text-xl font-bold leading-snug text-navy">{h.name}</h4>
          {h.stars && (
            <p className="mt-1 flex items-center gap-1" role="img" aria-label={`${h.stars} yıldızlı`}>
              {Array.from({ length: h.stars }, (_, i) => <Star key={i} className="size-4 fill-amber-400 text-amber-400" aria-hidden />)}
            </p>
          )}
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-4 shrink-0" aria-hidden /> {h.area}</span>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" aria-label={`${h.name}: haritada göster`} className="inline-flex min-h-11 items-center font-semibold text-sky-700 hover:underline md:min-h-0">(Haritada Göster)</a>
          </p>
          {h.description && <p className="mt-2 text-sm leading-relaxed text-slate-700">{h.description}</p>}
          {h.board && <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-slate-800"><Utensils className="size-4 shrink-0 text-navy" aria-hidden /> {h.board}</p>}
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5">
            {h.features.map((f) => <li key={f} className="inline-flex items-center gap-1.5 text-sm text-slate-700"><Check className="size-4 shrink-0 text-emerald-600" aria-hidden /> {f}</li>)}
          </ul>
          {h.note && <p className="mt-3 text-xs text-slate-500">{h.note}</p>}
          {h.photo && (h.photo.stock || h.photo.place || h.photo.credit) && (
            <p className="mt-3 text-[11px] text-slate-500">
              {h.photo.stock && "Görsel temsilidir, tesisin kendi fotoğrafı değildir. "}
              {h.photo.place && "Görsel tesise ait değildir, bölgeyi gösterir. "}
              {h.photo.credit && <>Fotoğraf: <a href={h.photo.credit.url} target="_blank" rel="noopener noreferrer" className="underline">{h.photo.credit.author}, {h.photo.credit.license}</a></>}
            </p>
          )}
        </div>
        <div className="flex flex-col justify-end gap-3 border-t p-4 text-center md:col-span-2 md:flex-row md:items-center xl:col-span-1 xl:flex-col xl:items-stretch xl:border-l xl:border-t-0">
          <p className="text-sm font-semibold text-slate-700">Fiyat ve müsaitlik için bize yazın</p>
          <a href={contactUrl} target="_blank" rel="noopener noreferrer" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-action px-4 text-sm font-bold text-white hover:bg-action-dark"><WhatsAppIcon className="size-5" /> Bilgi ve Fiyat Al</a>
        </div>
      </div>
    </li>
  );
}
