/**
 * Otellerimiz sayfası verisi. Yıldız, konum ve olanaklar genel rezervasyon kaynaklarına göredir (resmî doğrulama ve güncel fiyat için
 * otel/tedarikçi ile teyit edin); sayfada fiyat yazılmaz, müşteri WhatsApp ile bilgi ve fiyat ister.
 * Fotoğraflar Wikimedia Commons'tan lisanslıdır; lisans gereği yazar bilgisi kartta gösterilir.
 */
export interface PhotoCredit { author: string; license: string; url: string }

export interface Hotel {
  name: string;
  stars: 3 | 4 | 5;
  area: string;
  board?: string;
  features: string[];
  /** Ek açıklama (ör. işletme adı değişikliği). */
  note?: string;
  photo?: { src: string; alt: string; credit: PhotoCredit };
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
      {
        name: "Mukarnas Spa & Resort", stars: 5, area: "Okurcalar (Alara)", board: "Her Şey Dahil",
        features: ["Denize sıfır", "Spa", "Su parkı", "Çocuk kulübü"],
        photo: { src: "/img/photos/otel-mukarnas.webp", alt: "Mukarnas Spa & Resort, Okurcalar: balkonlu otel binası ve palmiyeli bahçe",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MUKARNAS_HOTEL_5_(2015)_-_panoramio_(6).jpg" } },
      },
      {
        name: "Meryan Hotel", stars: 5, area: "Okurcalar (Alara)", board: "Ultra Her Şey Dahil",
        features: ["Özel plaj (yaklaşık 50 m)", "Kaydıraklı havuz", "Çocuk oyun parkı", "337 oda"],
        photo: { src: "/img/photos/otel-meryan.webp", alt: "Meryan Hotel, Okurcalar: bahçe ve otel binası",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MERYAN_HOTEL_5_(2015)_-_panoramio_(5).jpg" } },
      },
      {
        name: "Water Planet Hotel & Aqua Park", stars: 4, area: "Okurcalar", board: "Konaklama tipi için bilgi alın",
        features: ["Su parkı", "Özel plaj", "Büyük havuz alanı"],
        note: "Rezervasyon sitelerinde “A Good Life Utopia Family Resort” (eski adı Water Planet) adıyla da yer alır.",
        photo: { src: "/img/photos/otel-water-planet.webp", alt: "Water Planet Hotel, Okurcalar: havuz ve şezlonglar önünde otel binası",
          credit: { author: "Falk2", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:J22_320_Hotel_%C2%BBWater_Planet%C2%AB.jpg" } },
      },
    ],
  },
];
