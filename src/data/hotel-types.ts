/**
 * "Her İhtiyaca Uygun Tatil Seçenekleri": otel tipleri. Bir otelin tipi `hotels.ts`te `types` alanındadır
 * (tatil köyü: Bakanlık listesindeki tesis türü; termal: listedeki ad/tür; villa: otelin kendi sitesindeki oda tipi).
 * "Deluxe" ayrıca yazılmaz, 5 yıldızlı oteller sayılır.
 */
export const hotelTypes = [
  { id: "termal", name: "Termal Oteller", emoji: "🏊", intro: "Termal havuzu olan oteller. Havuzların açık olduğu dönem otele göre değişir, gitmeden önce bize sorun." },
  { id: "aquapark", name: "Aquaparklı Oteller", emoji: "🌊", intro: "Su parkı veya su kaydırakları olan, çocuklu ailelerin sevdiği oteller." },
  { id: "yetiskin", name: "Yetişkin Otelleri", emoji: "💑", intro: "Yalnızca yetişkin misafir kabul eden, sakin bir tatil isteyenlere uygun oteller." },
  { id: "tatil-koyu", name: "Tatil Köyleri", emoji: "🌴", intro: "Geniş alana yayılan, tatil köyü belgeli tesisler." },
  { id: "villa", name: "Villa Oteller", emoji: "🏘️", intro: "Oda seçenekleri arasında villa da bulunan oteller." },
  { id: "deluxe", name: "Deluxe Oteller", emoji: "👑", intro: "Bütün bölgelerimizdeki 5 yıldızlı oteller." },
] as const;

export type HotelTypeId = (typeof hotelTypes)[number]["id"];
export const hotelTypeHref = (id: HotelTypeId) => `/otellerimiz/tatil/${id}`;
