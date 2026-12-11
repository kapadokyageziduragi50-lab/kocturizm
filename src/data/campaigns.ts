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
  { slug: "kapadokya-erken-rezervasyon", badge: "Kışa Özel İndirim", badgeGradient: true, title: "Kapadokya’da gökyüzüne dokun!", subtitle: "Aşk Vadisi’nde balonları izle, istersen sen de havalan! Balona binişlerde %5’e varan indirim & sürpriz ekstralar seni bekliyor!", cta: "Fırsatı Keşfet →", highlight: "gökyüzüne dokun!", href: "/turlar?kategori=kapadokya&indirim=1", grad: "from-navy to-[#2a5cb8]", validUntil: "2027-02-28", conditions: ["Seçili hareket tarihlerinde geçerlidir.", "Kontenjanla sınırlıdır.", "Diğer kampanyalarla birleştirilemez."] },
  { slug: "karadeniz-yayla-sezonu", badge: "🔥 Erken Rezervasyon Fırsatı!", badgeGradient: "green", title: "Batum & Doğu Karadeniz Turu!", bigTitle: true, subtitle: "Ayder Yaylası’nda konaklama ayrıcalığıyla Karadeniz’in eşsiz güzelliklerini keşfet!", priceNote: "9.500 TL’den başlayan fiyatlarla", cta: "Turu İncele →", href: "/turlar/batum-dogu-karadeniz-turu", grad: "from-emerald-700 to-teal-500", validUntil: "2027-04-30", conditions: ["Mayıs-Ağustos hareketlerinde geçerlidir.", "Fiyat kişi başıdır, KDV dahildir."] },
  { slug: "gap-kultur-rotasi", badge: "İlkbahar Sezonu", badgeIcon: "flower", title: "Mezopotamya’nın büyüsünü keşfet!", bigTitle: true, subtitle: "Göbeklitepe’den Mezopotamya’ya uzanan eşsiz Mardin, Midyat, Diyarbakır ve Şanlıurfa seni bekliyor!", href: "/turlar?kategori=gap&indirim=1", grad: "from-orange-700 to-amber-500", validUntil: "2027-03-31", conditions: ["Uçaklı GAP turlarında geçerlidir.", "İptal ve iade koşulları tur sözleşmesine tabidir."] },
  { slug: "ege-yaz-sezonu", badge: "Erken Rezervasyon Fırsatları", badgeIcon: "percent", badgeGradient: "yellow", title: "Ege’nin maviliğine unutulmaz bir yolculuk!", bigTitle: true, titleIcon: "sun", subtitle: "Masalsı koylar, begonvilli sokaklar, tarihi kasabalar ve eşsiz Ege manzaraları…", href: "/turlar?kategori=ege", grad: "from-pink-600 to-rose-400", validUntil: "2027-06-30", conditions: ["Seçili hareket tarihlerinde geçerlidir.", "Kontenjanla sınırlıdır.", "Diğer kampanyalarla birleştirilemez."] },
];
