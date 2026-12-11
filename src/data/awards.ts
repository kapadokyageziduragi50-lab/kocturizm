/** Ana sayfadaki "Niğkoç Travel Ödüllerimiz" bölümü. Yalnızca gerçek ödüller yazılır; liste boşsa bölüm görünmez.
 *  image: public altındaki ödül görseli, year: ödül yılı, org: veren kurum (varsa). */
export interface Award { title: string; org?: string; year?: string; image?: string; text?: string }

export const awards: Award[] = [
  { year: "2022", title: "Trendsetter: Yılın Trend Belirleyen Şirketi Ödülü", image: "/img/oduller/2022-trendsetter.webp" },
  { year: "2024", title: "Yılın Turizm Markası Ödülü", image: "/img/oduller/2024-yilin-turizm-markasi.webp" },
  { year: "2026", title: "Tüketici Kalite Ödülü", image: "/img/oduller/2026-tuketici-kalite.webp" },
];
