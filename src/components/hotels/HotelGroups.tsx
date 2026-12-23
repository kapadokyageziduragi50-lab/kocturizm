import { HotelCard } from "@/components/hotels/HotelCard";
import type { Hotel } from "@/data/hotels";

export interface HotelGroup { id: string; label: string; hotels: Hotel[] }

/** Başlıklı otel bölümleri (yıldıza veya bölgeye göre); fotoğraflı oteller önce gelir. */
export function HotelGroups({ groups, whatsappUrl }: { groups: HotelGroup[]; whatsappUrl: string }) {
  const wa = (name: string) => `${whatsappUrl}${whatsappUrl.includes("?") ? "&" : "?"}text=${encodeURIComponent(`Merhaba, "${name}" hakkında bilgi ve fiyat almak istiyorum.`)}`;
  return groups.map((g) => (
    <div key={g.id} id={g.id} className="scroll-mt-28 pt-8">
      <h3 className="text-xl font-bold text-navy">{g.label}</h3>
      <ul className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {[...g.hotels].sort((a, b) => Number(!!b.photo) - Number(!!a.photo)).map((h) => <HotelCard key={h.name} hotel={h} contactUrl={wa(h.name)} />)}
      </ul>
    </div>
  ));
}
