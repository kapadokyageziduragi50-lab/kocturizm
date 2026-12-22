export interface Campaign {
  slug: string; title: string; subtitle: string; badge: string; href: string; grad: string;
  validUntil: string; conditions: string[];
  /** Kart düğmesi yazısı (yoksa "Fırsatı Gör →") */
  cta?: string;
  /** Başlıkta vurgulanacak kısım (sarı-turuncu parlak yazı) */
  highlight?: string;
  /** Etiket (rozet) turuncu-sarı degrade olsun */
  badgeGradient?: boolean | "green" | "pink" | "yellow";
  /** Etiketin başında yeşil çiçek simgesi */
  badgeIcon?: "flower" | "percent";
  /** Metnin altında vurgulu fiyat satırı, örn. "9.500 TL'den başlayan fiyatlarla" */
  priceNote?: string;
  /** Büyük ve kalın başlık (vurgu rengi olmadan) */
  bigTitle?: boolean;
  /** Başlığın sonunda simge */
  titleIcon?: "sun";
}

export const campaigns: Campaign[] = [
  { slug: "karadeniz-yayla-sezonu", badge: "🔥 Erken Rezervasyon Fırsatı!", badgeGradient: "green", title: "Batum & Doğu Karadeniz Turu!", bigTitle: true, subtitle: "Ayder Yaylası’nda konaklama ayrıcalığıyla Karadeniz’in eşsiz güzelliklerini keşfet!", priceNote: "9.500 TL’den başlayan fiyatlarla", cta: "Turu İncele →", href: "/turlar/batum-dogu-karadeniz-turu", grad: "from-emerald-700 to-teal-500", validUntil: "2027-02-28", conditions: ["28 Şubat’a kadar 9.500 TL’dir.", "Şimdi rezervasyonda ön koltuklar senin olsun."] },
  { slug: "gap-kultur-rotasi", badge: "İlkbahar Sezonu", badgeIcon: "flower", title: "Mezopotamya’nın büyüsünü keşfet!", bigTitle: true, subtitle: "Göbeklitepe’den Mezopotamya’ya uzanan eşsiz Mardin, Midyat, Diyarbakır ve Şanlıurfa seni bekliyor!", href: "/turlar?kategori=gap&indirim=1", grad: "from-orange-700 to-amber-500", validUntil: "2027-03-31", conditions: ["Uçaklı GAP turlarında geçerlidir.", "İptal ve iade koşulları tur sözleşmesine tabidir."] },
  { slug: "ege-yaz-sezonu", badge: "Erken Rezervasyon Fırsatları", badgeIcon: "percent", badgeGradient: "yellow", title: "Ege’nin maviliğine unutulmaz bir yolculuk!", bigTitle: true, titleIcon: "sun", subtitle: "Masalsı koylar, begonvilli sokaklar, tarihi kasabalar ve eşsiz Ege manzaraları…", href: "/turlar?kategori=ege", grad: "from-pink-600 to-rose-400", validUntil: "2027-06-30", conditions: ["Seçili hareket tarihlerinde geçerlidir.", "Kontenjanla sınırlıdır.", "Diğer kampanyalarla birleştirilemez."] },
];
