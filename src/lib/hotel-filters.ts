import type { Hotel } from "@/data/hotels";

/** Otel filtresindeki olanaklar: karttaki olanak yazılarından bulunur, ayrıca veri girilmez. */
export const hotelAmenities: { id: string; label: string; test: RegExp }[] = [
  { id: "plaj", label: "Denize veya göle yakın", test: /plaj|deniz(e sıfır| kenarı)|sahil|göl(e| kıyısı)/i },
  { id: "havuz", label: "Havuz", test: /havuz/i },
  { id: "kapali-havuz", label: "Kapalı veya ısıtmalı havuz", test: /kapalı (tuzlu su )?havuz|ısıtmalı/i },
  { id: "termal", label: "Termal", test: /termal/i },
  { id: "spa", label: "Spa ve hamam", test: /spa|hamam|sauna/i },
  { id: "aquapark", label: "Su parkı ve kaydırak", test: /su parkı|kaydıra[kğ]/i },
  { id: "cocuk", label: "Çocuklara uygun", test: /çocuk|mini kulüp|aile/i },
  { id: "restoran", label: "Restoran", test: /restoran/i },
  { id: "jakuzi", label: "Jakuzi", test: /jakuzi/i },
  { id: "somine", label: "Şömine", test: /şömine/i },
];

export const hasAmenity = (h: Hotel, id: string) => {
  const a = hotelAmenities.find((x) => x.id === id);
  return !!a && h.features.some((f) => a.test.test(f.toLocaleLowerCase("tr")));
};

/** Konaklama tipi belli değilse (bilgi alın) filtrede yer almaz. */
export const knownBoard = (h: Hotel) => (h.board && !/bilgi alın/i.test(h.board) ? h.board : undefined);
