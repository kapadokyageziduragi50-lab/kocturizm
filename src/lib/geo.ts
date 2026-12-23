import type { Tour } from "@/data/tours";

/** Yurt içi turların coğrafi bölgesi (kategoriden türetilir). */
const GEO: Record<string, string> = { kapadokya: "İç Anadolu", karadeniz: "Karadeniz", gap: "Güneydoğu Anadolu", ege: "Ege", antalya: "Akdeniz", istanbul: "Marmara" };
export const geoRegionOf = (t: Tour) => GEO[t.category] ?? t.region;

/** Yurt dışı turlar için ülke → kıta (bilinmeyenler "Diğer"). */
const CONTINENT: Record<string, string> = {
  "İtalya": "Avrupa", "Fransa": "Avrupa", "İspanya": "Avrupa", "Yunanistan": "Avrupa", "Portekiz": "Avrupa", "Almanya": "Avrupa", "Hollanda": "Avrupa", "Belçika": "Avrupa", "İsviçre": "Avrupa", "Avusturya": "Avrupa",
  "Çekya": "Avrupa", "Macaristan": "Avrupa", "Polonya": "Avrupa", "Hırvatistan": "Avrupa", "Bosna-Hersek": "Avrupa", "Sırbistan": "Avrupa", "Karadağ": "Avrupa", "Arnavutluk": "Avrupa", "Bulgaristan": "Avrupa", "Romanya": "Avrupa",
  "Slovenya": "Avrupa", "Kuzey Makedonya": "Avrupa", "Balkanlar": "Avrupa", "İngiltere": "Avrupa", "İrlanda": "Avrupa", "İsveç": "Avrupa", "Norveç": "Avrupa", "Finlandiya": "Avrupa", "Danimarka": "Avrupa", "Malta": "Avrupa", "İzlanda": "Avrupa",
  "Japonya": "Uzak Doğu", "Çin": "Uzak Doğu", "Güney Kore": "Uzak Doğu", "Tayland": "Uzak Doğu", "Vietnam": "Uzak Doğu", "Endonezya": "Uzak Doğu", "Malezya": "Uzak Doğu", "Singapur": "Uzak Doğu", "Maldivler": "Uzak Doğu",
  "Birleşik Arap Emirlikleri": "Orta Doğu", "Dubai": "Orta Doğu", "Ürdün": "Orta Doğu", "Mısır": "Orta Doğu", "Katar": "Orta Doğu", "Suudi Arabistan": "Orta Doğu", "İsrail": "Orta Doğu", "Umman": "Orta Doğu",
  "Gürcistan": "Asya", "Azerbaycan": "Asya", "Özbekistan": "Asya", "Kazakistan": "Asya", "Hindistan": "Asya",
  "ABD": "Amerika", "Amerika": "Amerika", "Kanada": "Amerika", "Meksika": "Amerika", "Brezilya": "Amerika", "Küba": "Amerika",
  "Fas": "Afrika", "Tunus": "Afrika", "Güney Afrika": "Afrika", "Kenya": "Afrika", "Tanzanya": "Afrika",
};
export const continentOf = (country: string) => CONTINENT[country] ?? "Diğer";
