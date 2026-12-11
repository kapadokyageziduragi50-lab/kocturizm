export interface Campaign {
  slug: string; title: string; subtitle: string; badge: string; href: string; grad: string;
  validUntil: string; conditions: string[];
  /** Kart düğmesi yazısı (yoksa "Fırsatı Gör →") */
  cta?: string;
  /** Başlıkta vurgulanacak kısım (sarı-turuncu parlak yazı) */
  highlight?: string;
  /** Etiket (rozet) turuncu-sarı degrade olsun */
  badgeGradient?: boolean;
}

export const campaigns: Campaign[] = [
  { slug: "kapadokya-erken-rezervasyon", badge: "Kışa Özel İndirim", badgeGradient: true, title: "Kapadokya’da gökyüzüne dokun!", subtitle: "Aşk Vadisi’nde balonları izle, istersen sen de havalan! Balona binişlerde %5’e varan indirim & sürpriz ekstralar seni bekliyor!", cta: "Fırsatı Keşfet →", highlight: "gökyüzüne dokun!", href: "/turlar?kategori=kapadokya&indirim=1", grad: "from-navy to-[#2a5cb8]", validUntil: "2027-02-28", conditions: ["Seçili hareket tarihlerinde geçerlidir.", "Kontenjanla sınırlıdır.", "Diğer kampanyalarla birleştirilemez."] },
  { slug: "karadeniz-yayla-sezonu", badge: "Yayla Sezonu", title: "Doğu Karadeniz yaylaları: Ayder, Uzungöl, Sümela", subtitle: "4 gece 5 gün uçaklı turda 2.450 TL'ye varan avantaj.", href: "/turlar?kategori=karadeniz&indirim=1", grad: "from-emerald-700 to-teal-500", validUntil: "2027-04-30", conditions: ["Mayıs-Ağustos hareketlerinde geçerlidir.", "Fiyat kişi başıdır, KDV dahildir."] },
  { slug: "gap-kultur-rotasi", badge: "Kültür Rotası", title: "GAP'ta Göbeklitepe'den Nemrut'a unutulmaz yolculuk", subtitle: "Mardin, Şanlıurfa ve Adıyaman tek turda.", href: "/turlar?kategori=gap&indirim=1", grad: "from-orange-700 to-amber-500", validUntil: "2027-03-31", conditions: ["Uçaklı GAP turlarında geçerlidir.", "İptal ve iade koşulları tur sözleşmesine tabidir."] },
];
