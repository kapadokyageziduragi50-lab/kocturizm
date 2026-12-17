/**
 * Otellerimiz sayfası verisi. ÖRNEK içeriktir: gerçek anlaşmalı oteller, yıldız ve konaklama tipleri
 * girilene kadar sayfada "Örnek" etiketiyle gösterilir (fiyat yazılmaz).
 */
export interface Hotel {
  name: string;
  stars: 3 | 4 | 5;
  area: string;
  board: string;
  features: string[];
  sample?: boolean;
}

export interface HotelRegion {
  id: string;
  title: string;
  intro: string;
  highlights: { title: string; text: string }[];
  hotels: Hotel[];
}

export const hotelRegions: HotelRegion[] = [
  {
    id: "alanya",
    title: "Alanya Otelleri",
    intro:
      "Akdeniz'in turkuaz kıyısında, Alanya Kalesi'nin eteğinde uzanan Alanya; uzun kumsalları, tarihi dokusu ve canlı sahil hayatıyla yaz tatilinin en sevilen adreslerinden biri. Niğkoç Turizm ile Alanya'da konaklamanızı bütçenize ve beklentinize göre birlikte planlayalım.",
    highlights: [
      { title: "Kleopatra Plajı", text: "Altın kumlu, berrak sulu ve ailelerin favorisi." },
      { title: "Alanya Kalesi", text: "Selçuklu surları ve eşsiz körfez manzarası." },
      { title: "Damlataş Mağarası", text: "Sarkıt ve dikitleriyle doğal bir ferahlık." },
      { title: "Tersane ve Kızılkule", text: "Tarihi liman çevresinde yürüyüş ve gezi." },
    ],
    hotels: [
      { name: "Sahil Resort Otel", stars: 5, area: "Kleopatra Plajı çevresi", board: "Her Şey Dahil", features: ["Denize yakın", "Açık ve kapalı havuz", "Çocuk kulübü"], sample: true },
      { name: "Kale Manzaralı Butik Otel", stars: 4, area: "Alanya Merkez", board: "Oda Kahvaltı", features: ["Merkezi konum", "Çatı terası", "Yürüyüş mesafesinde çarşı"], sample: true },
      { name: "Aile Tatil Köyü", stars: 4, area: "Oba – Konaklı", board: "Her Şey Dahil", features: ["Geniş bahçe", "Aquapark", "Ücretsiz servis"], sample: true },
    ],
  },
];
