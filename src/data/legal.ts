import { DEFAULT_COMPANY, getCompany, type Company } from "@/lib/site-settings";

export interface LegalDoc { slug: string; title: string; sections: { h: string; p: string[] }[] }

export const buildLegalDocs = (c: Company): LegalDoc[] => [
  {
    slug: "paket-tur-sozlesmesi", title: "Paket Tur Sözleşmesi",
    sections: [
      { h: "1. Taraflar", p: [`Satıcı: ${c.legalName}, TÜRSAB Belge No: ${c.tursabBelgeNo}, Adres: ${c.adres}.`, "Alıcı: Rezervasyon formunda bilgileri yer alan tüketici."] },
      { h: "2. Sözleşmenin Konusu", p: ["Sözleşme; seçilen paket turun ulaşım, konaklama, rehberlik ve diğer hizmetlerinin, 6502 sayılı Kanun ve Paket Tur Sözleşmeleri Yönetmeliği çerçevesinde sunulmasına ilişkindir."] },
      { h: "3. Fiyat ve Ödeme", p: ["Fiyatlar KDV dahil TL cinsindendir. Fiyata dahil ve hariç hizmetler tur sayfasında ayrıca listelenir. Ödeme planı rezervasyon onayında alıcıya yazılı olarak bildirilir."] },
      { h: "4. Asgari Katılımcı", p: ["Tur için asgari katılımcı sayısı tur sayfasında belirtilir. Bu sayıya ulaşılamazsa satıcı, hareketten en geç 20 gün önce alıcıyı bilgilendirerek turu iptal edebilir ve ücretin tamamını iade eder."] },
      { h: "5. Cayma ve İptal", p: ["Alıcının iptal hakkı ve iade oranları “İptal ve İade Koşulları” sayfasında yer alır. Tur programında esaslı değişiklik yapılması halinde alıcı, ücretsiz cayma veya alternatif tur talep etme hakkına sahiptir."] },
      { h: "6. Uyuşmazlık", p: ["Uyuşmazlıklarda Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri yetkilidir."] },
    ],
  },
  {
    slug: "on-bilgilendirme-formu", title: "Ön Bilgilendirme Formu",
    sections: [
      { h: "Satıcı Bilgileri", p: [`${c.legalName} · ${c.adres} · ${c.telefon} · ${c.eposta} · TÜRSAB Belge No: ${c.tursabBelgeNo} (${c.tursabGrup} Grubu)`] },
      { h: "Hizmetin Temel Nitelikleri", p: ["Varış noktası, güzergâh, ulaşım türü, konaklama, öğünler, rehberlik ve program, her tur sayfasında gün gün belirtilmiştir."] },
      { h: "Toplam Fiyat", p: ["Vergiler dahil toplam fiyat rezervasyon sırasında gösterilir. Ek ücretler (müze girişleri, isteğe bağlı turlar vb.) fiyata dahil olmayanlar bölümünde listelenir."] },
      { h: "Cayma Hakkı ve İade", p: ["Cayma ve iade koşulları ilgili sayfada kademeli olarak yer alır. Tur iptali halinde ödenen tutar eksiksiz iade edilir."] },
      { h: "Sigorta", p: ["Zorunlu seyahat sağlık ve kaza sigortası tüm paket turlarda fiyata dahildir."] },
    ],
  },
  {
    slug: "iptal-ve-iade-kosullari", title: "İptal ve İade Koşulları",
    sections: [
      { h: "Kademeli İade Oranları", p: ["Hareketten 30 gün ve öncesi: %90 iade", "29 – 15 gün: %60 iade", "14 – 7 gün: %30 iade", "Son 7 gün: iade yapılmaz."] },
      { h: "Acenta Kaynaklı İptal", p: ["Asgari katılımcı sayısına ulaşılamaması halinde tur, hareketten en geç 20 gün önce bildirilerek iptal edilir ve ücretin tamamı iade edilir."] },
      { h: "İade Süreci", p: ["Onaylanan iadeler, ödemenin yapıldığı yönteme, yasal süreler içinde aktarılır."] },
    ],
  },
  {
    slug: "kvkk-aydinlatma-metni", title: "KVKK Aydınlatma Metni",
    sections: [
      { h: "Veri Sorumlusu", p: [`${c.legalName} (${c.adres}) 6698 sayılı Kişisel Verilerin Korunması Kanunu kapsamında veri sorumlusudur.`] },
      { h: "İşlenen Veriler ve Amaçlar", p: ["Ad soyad, telefon, e-posta ve rezervasyon bilgileri; rezervasyon ve sözleşme süreçlerinin yürütülmesi, iletişim ve yasal yükümlülüklerin yerine getirilmesi amacıyla işlenir."] },
      { h: "Aktarım ve Saklama", p: ["Veriler; otel, ulaşım ve sigorta tedarikçilerine yalnızca hizmetin ifası için ve yasal sürelerle sınırlı olarak aktarılır ve saklanır."] },
      { h: "Haklarınız", p: [`KVKK madde 11 kapsamındaki taleplerinizi ${c.eposta} adresine iletebilirsiniz.`] },
    ],
  },
  {
    slug: "uyelik-sozlesmesi", title: "Üyelik Sözleşmesi",
    sections: [
      { h: "1. Taraflar", p: [`Bu sözleşme, ${c.legalName} (${c.adres}) ile internet sitesine üye olan kullanıcı arasında kurulur.`] },
      { h: "2. Üyelik", p: ["Üyelik ücretsizdir. Üye, kayıt sırasında verdiği ad, soyad, telefon ve e-posta bilgilerinin doğru ve güncel olmasından, şifresinin gizliliğinden sorumludur."] },
      { h: "3. Hizmetin Kapsamı", p: ["Üyelik; rezervasyonlarınızı görüntülemenizi, favori turlarınızı ve iletişim bilgilerinizi hızlıca kullanmanızı sağlar. Rezervasyonlar ayrıca Paket Tur Sözleşmesi hükümlerine tabidir."] },
      { h: "4. Ticari İletiler", p: ["Kampanya ve tanıtım mesajları yalnızca üyenin kayıt sırasında verdiği açık onay ile gönderilir. Onay dilediğiniz zaman geri alınabilir; bunun için bize e-posta ile ya da telefonla ulaşmanız yeterlidir."] },
      { h: "5. Kişisel Veriler", p: ["Kişisel verileriniz KVKK Aydınlatma Metni kapsamında işlenir."] },
      { h: "6. Fesih", p: [`Üye dilediği zaman üyeliğinin silinmesini ${c.eposta} adresinden talep edebilir. Acenta, kötüye kullanım halinde üyeliği sonlandırabilir.`] },
    ],
  },
  {
    slug: "gizlilik-ve-cerez-politikasi", title: "Gizlilik ve Çerez Politikası",
    sections: [
      { h: "Çerezler", p: ["Sitemiz, çalışması için zorunlu çerezleri ve tercihinize bağlı olarak analiz çerezlerini kullanabilir. Tercihinizi çerez bandından belirleyebilirsiniz."] },
      { h: "Gizlilik", p: ["Kişisel verileriniz üçüncü kişilerle pazarlama amacıyla paylaşılmaz."] },
    ],
  },
];

/** Başlık/bağlantı listesi (metin, şirket bilgisine göre canlı üretilir: getLegalDoc). */
export const legalDocs: LegalDoc[] = buildLegalDocs(DEFAULT_COMPANY);
export const getLegalDoc = (slug: string) => buildLegalDocs(getCompany()).find((d) => d.slug === slug);
