import type { CategoryId } from "./tours";

export interface Photo { src: string; alt: string }

const p = (name: string, alt: string): Photo => ({ src: `/img/photos/${name}.webp`, alt });

export const photos = {
  mardin: p("mardin", "Gün batimında Mardin'in taş evleri, kubbeler ve minareler"),
  bodrum: p("bodrum", "Bodrum Kalesi ve marina manzarası"),
  pamukkale: p("pamukkale", "Pamukkale travertenleri ve turkuaz havuzlar"),
  uzungol: p("uzungol", "Uzungöl, sisli dağlar ve göl yansıması"),
  antalya: p("antalya", "Antalya Kaleiçi ve eski liman"),
  izmir: p("izmir", "İzmir Kordon, Saat Kulesi ve gün batimı"),
  kapadokya: p("kapadokya", "Kapadokya'da peri bacaları ve gökyüzünde balonlar"),
  istanbul: p("istanbul", "İstanbul Boğazı, Ortaköy Camii ve vapur"),
};

/** Tura özel fotoğraflar (ilki kapak). Burada olmayan turlar kategori görseline, o da yoksa çizime düşer. */
const bySlug: Record<string, Photo[]> = {
  "kapadokya-balon-ucakli-3-gece": [photos.kapadokya],
  "dogu-karadeniz-yaylalar-ucakli": [photos.uzungol],
  "gap-mardin-sanliurfa-nemrut-ucakli": [photos.mardin],
  "ege-efes-pamukkale-otobus": [photos.pamukkale, photos.izmir],
  "bodrum-datca-mavi-yolculuk": [photos.bodrum],
  "antalya-kaleici-aspendos-ucakli": [photos.antalya],
  "istanbul-bogaz-tarihi-yarimada": [photos.istanbul],
  "kiralama-29-kisilik-midibus": [
    p("k29-yan", "Isuzu Novolux 29 kişilik midibüs, önden ve yandan görünüm"),
    p("k29-on", "Isuzu Novolux midibüs, önden görünüm ve mavi koltuklu yolcu salonu"),
  ],
  "kiralama-46-kisilik-luks-otobus": [
    p("k46-yan", "Mercedes-Benz Travego 46+1 lüks otobüs, önden ve yandan görünüm"),
    p("k46-on", "Mercedes-Benz Travego otobüs, önden görünüm"),
    p("k46-ic", "Travego otobüs, ön cephe ve geniş ön cam"),
    p("k46-koltuk", "Otobüs içi: kırmızı-siyah deri koltuklar, perdeler ve kol dayama"),
    p("k46-kokpit2", "Otobüs şoför kabini: direksiyon, ekran ve geri görüş kamerası"),
  ],
};

/** Bölgeyi temsil eden kategori görselleri (aynı bölgedeki diğer turlar için). */
const byCategory: Partial<Record<CategoryId, Photo>> = {
  kapadokya: photos.kapadokya,
  karadeniz: photos.uzungol,
  gap: photos.mardin,
  ege: photos.pamukkale,
  antalya: photos.antalya,
  istanbul: photos.istanbul,
  kiralama: p("kiralama-otobus", "Gün batımında karlı yolda ilerleyen Nigkoç Turizm otobüsü"),
  bilet: p("ucak-bileti", "Mavi gökyüzünde uçan yolcu uçağı"),
};

export function getTourPhotos(slug: string, category: CategoryId, uploaded?: string[], alt = ""): Photo[] {
  if (uploaded?.length) return uploaded.map((n, i) => ({ src: `/api/foto/${n}`, alt: alt ? `${alt} (${i + 1})` : "Tur fotoğrafı" }));
  return bySlug[slug] ?? (byCategory[category] ? [byCategory[category]!] : []);
}

/** Ana sayfadaki grup kartı görselleri (olmayanlar çizim kullanır). */
export const groupPhotos: Partial<Record<string, Photo>> = {
  yurtici: p("grup-yurtici", "Efes Celsus Kütüphanesi antik kenti, Türkiye"),
  yurtdisi: p("grup-yurtdisi", "Gün batımında Paris ve Eyfel Kulesi"),
  kiralama: p("grup-kiralama-otobus", "Gün batımında karlı ormanlık yolda ilerleyen Nigkoç Turizm otobüsü"),
  bilet: p("grup-ucak-bileti", "Bulutların üzerinde uçan yolcu uçağı"),
};

export const heroPhoto = photos.kapadokya;

/** Ana sayfa üst alanında sırayla kayan fotoğraflar (ilki ilk yüklenen). */
export const heroSlides: { photo: Photo; city: string }[] = [
  { photo: photos.kapadokya, city: "Kapadokya" },
  { photo: photos.mardin, city: "Mardin" },
  { photo: photos.bodrum, city: "Bodrum" },
  { photo: photos.pamukkale, city: "Pamukkale" },
  { photo: photos.uzungol, city: "Uzungöl" },
  { photo: photos.antalya, city: "Antalya" },
  { photo: photos.izmir, city: "İzmir" },
  { photo: photos.istanbul, city: "İstanbul" },
];
