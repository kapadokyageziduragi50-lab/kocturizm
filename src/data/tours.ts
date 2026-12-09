export type CategoryId = "kapadokya" | "karadeniz" | "gap" | "ege" | "antalya" | "istanbul" | "kiralama" | "bilet" | "balkanlar" | "gurcistan";
export type GroupId = "yurtici" | "yurtdisi" | "kiralama" | "bilet";
export type Transport = "ucak" | "otobus" | "karma";

export interface DayPlan { day: number; title: string; description: string }

export interface Tour {
  slug: string;
  title: string;
  category: CategoryId;
  destination: string;
  region: string;
  summary: string;
  transport: Transport;
  departureCity: string;
  nights: number;
  days: number;
  price: number;
  oldPrice?: number;
  departures: string[]; // ISO tarihleri
  minPeople: number;
  maxPeople: number;
  rating: number;
  reviewCount: number;
  highlights: string[];
  itinerary: DayPlan[];
  included: string[];
  excluded: string[];
  hotel: string;
  cancellationPolicy: string;
  /** Gerekli belgeler (kimlik/pasaport/vize) */
  documents?: string;
  /** Hareket başına toplam koltuk (yoksa örnek formül kullanılır) */
  capacity?: number;
  /** Ülke (yurt dışı turlarında filtre için) */
  country?: string;
  /** Kart köşesi tema rozeti (Doğa Turu, Kültür Turu…) */
  badge?: string;
  /** Yönetimden yüklenen fotoğraflar (dosya adları; /api/foto/<ad>) */
  photos?: string[];
  /** Çocuk fiyatı, yetişkin fiyatının yüzdesi (yoksa %75) */
  childPercent?: number;
  /** Fiyat birimi açıklaması (yoksa "kişi başı"): örn. "araç / gün", "kişi / gidiş-dönüş" */
  priceUnit?: string;
  /** Program bölümü başlığı (yoksa "Gün Gün Tur Programı") */
  programTitle?: string;
  /** Asgari kişi sayısı sağlanamazsa iptalin en geç kaç gün önce bildirileceği (yoksa 20) */
  cancelNoticeDays?: number;
  /** Bu tura özel biniş / buluşma noktaları (yoksa kalkış şehrine göre varsayılan liste) */
  boardingPoints?: string[];
  /** Çocuk fiyatı uygulanan yaş aralığı (yoksa "2-12") */
  childAges?: string;
  /** Tur kodu: "Niğkoç-101" (yoksa kayıtta otomatik verilir) */
  tourCode?: string;
  /** Haftalık sefer günü (0=Pazar … 6=Cumartesi): her hafta bu günde hareket vardır; önümüzdeki 26 hafta otomatik üretilir */
  weeklyDay?: number;
  /** "Tur Hakkında Önemli Bilgilendirme" kutusu (her öğe bir paragraf) */
  importantNotice?: string[];
  /** "Tur Öne Çıkanlar" maddelerinde onay işareti yerine konum simgesi */
  highlightIcon?: "pin";
  /** "Tur Öne Çıkanlar" başlığı yerine gösterilecek başlık */
  highlightsTitle?: string;
  /** "Önemli Bilgiler" bölümünün altında gösterilen tura özel uyarı bloğu */
  extraInfo?: { title: string; items: string[]; note?: string; navLabel?: string };
  /** Tura özel iade tablosu (sözleşme bölümünde standart/günübirlik tablo yerine gösterilir) */
  cancellationTiers?: { range: string; refund: string }[];
  /** Yönetici iade önerisi: hareketten en az minDays gün önce iptalde %refundPercent iade */
  cancelRule?: { minDays: number; refundPercent: number };
}

export const categories: { id: CategoryId; group: GroupId; name: string; tagline: string }[] = [
  { id: "kapadokya", group: "yurtici", name: "Kapadokya Turları", tagline: "Peri bacaları, balon ve yeraltı şehirleri" },
  { id: "karadeniz", group: "yurtici", name: "Karadeniz Turları", tagline: "Yaylalar, şelaleler ve yeşilin her tonu" },
  { id: "gap", group: "yurtici", name: "GAP Turları", tagline: "Mardin, Urfa, Nemrut ve Gaziantep lezzetleri" },
  { id: "ege", group: "yurtici", name: "Ege Turları", tagline: "Efes, Pamukkale, Bodrum ve zeytin kokulu koylar" },
  { id: "antalya", group: "yurtici", name: "Antalya Turları", tagline: "Kaleiçi, Aspendos, Düden ve Akdeniz'in turkuaz koyları" },
  { id: "istanbul", group: "yurtici", name: "İstanbul Turları", tagline: "Boğaz, tarihi yarımada ve iki kıtanın buluştuğu şehir" },
  { id: "kiralama", group: "kiralama", name: "Otobüs Kiralama", tagline: "Grup, okul, düğün ve kurumsal seyahatler için şoförlü araçlar" },
  { id: "bilet", group: "bilet", name: "Uçak Bileti", tagline: "Yurt içi uçuşlarda uygun fiyatlı gidiş-dönüş biletler" },
  { id: "balkanlar", group: "yurtdisi", name: "Balkan Turları", tagline: "Saraybosna, Mostar ve Balkan masalı şehirleri" },
  { id: "gurcistan", group: "yurtdisi", name: "Gürcistan Turları", tagline: "Batum, Tiflis ve Kafkasya'nın yeşil vadileri" },
];

export const groups: { id: GroupId; name: string; tagline: string }[] = [
  { id: "yurtici", name: "Yurt İçi Turları", tagline: "Türkiye'nin eşsiz şehirlerini ve büyüleyici doğa güzelliklerini keşfet." },
  { id: "yurtdisi", name: "Yurt Dışı Turları", tagline: "Dünyayı keşfet, yeni kültürler ve unutulmaz anılar biriktir." },
  { id: "kiralama", name: "Otobüs Kiralama", tagline: "Grubunuza uygun otobüs, midibüs ve minibüs; deneyimli şoförlerle güvenle yolculuk." },
  { id: "bilet", name: "Uçak Bileti", tagline: "Yurt içi uçuşlar için fiyat karşılaştırması yapmadan, tek yerden bilet alın." },
];

export const transportLabels: Record<Transport, string> = {
  ucak: "Uçaklı",
  otobus: "Otobüslü",
  karma: "Uçak + Otobüs",
};

const standardCancel =
  "Hareketten 30 gün ve öncesinde iptalde ücretin %90'ı, 29-15 gün arası %60'ı, 14-7 gün arası %30'u iade edilir; son 7 günde iade yapılmaz. Asgari katılımcı sayısına ulaşılamazsa tur, en geç 20 gün önce bildirilerek iptal edilir ve ücretin tamamı iade edilir.";

export type RawTour = Omit<Tour, "departures"> & { departureDays: string[] };

const baseTours: RawTour[] = [
  {
    slug: "kapadokya-balon-ucakli-3-gece", badge: "Popüler Tur",
    title: "Uçaklı Kapadokya Turu: Balon, Göreme ve Yeraltı Şehri",
    category: "kapadokya", destination: "Kapadokya", region: "Nevşehir",
    summary: "İstanbul çıkışlı uçuşla Nevşehir'e inin; Göreme Açık Hava Müzesi, Uçhisar ve Derinkuyu'yu keşfedin, isteğe bağlı balon turuyla gün doğumunu gökyüzünde karşılayın.",
    transport: "ucak", departureCity: "İstanbul", nights: 3, days: 4, price: 14900, oldPrice: 16800,
    departureDays: ["03-12", "04-09", "05-14", "06-11"],
    minPeople: 10, maxPeople: 30, rating: 4.8, reviewCount: 412,
    highlights: ["Göreme Açık Hava Müzesi", "Derinkuyu Yeraltı Şehri", "Paşabağları Peri Bacaları", "Uçhisar Kalesi panoraması", "Mağara otelde konaklama"],
    itinerary: [
      { day: 1, title: "İstanbul – Nevşehir – Uçhisar", description: "Sabah uçuşu ile Nevşehir Kapadokya Havalimanı'na varış. Uçhisar Kalesi ve Güvercinlik Vadisi gezisi, akşam otelde yemek." },
      { day: 2, title: "Göreme ve Paşabağları", description: "Opsiyonel balon turu (sabah). Göreme Açık Hava Müzesi, Avanos çömlek atölyesi, Paşabağları ve Devrent Vadisi. Akşam isteğe bağlı Türk gecesi." },
      { day: 3, title: "Derinkuyu ve Ihlara", description: "Derinkuyu Yeraltı Şehri, Ihlara Vadisi yürüyüşü, Selime Manastırı. Akşam serbest zaman." },
      { day: 4, title: "Ürgüp – Nevşehir – İstanbul", description: "Ürgüp'te yöresel ürün durağı, ardından havalimanına transfer ve İstanbul'a dönüş uçuşu." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "3 gece konaklama (kahvaltı dahil)", "Havalimanı ve tur transferleri", "Profesyonel rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Balon turu (yaklaşık ₺9.500)", "Müze girişleri", "Öğle ve akşam yemekleri", "Kişisel harcamalar"],
    hotel: "Göreme / Uçhisar bölgesi 4* butik mağara otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "dogu-karadeniz-yaylalar-ucakli", badge: "Doğa Turu",
    title: "Uçaklı Batum Dahil Doğu Karadeniz & Yaylalar Turu",
    category: "karadeniz", destination: "Trabzon – Rize – Ayder", region: "Doğu Karadeniz",
    summary: "Sümela Manastırı, Uzungöl, Ayder Yaylası ve Zil Kale… Trabzon girişli, Rize çıkışlı tam kapsamlı Karadeniz rotası.",
    transport: "ucak", departureCity: "İstanbul", nights: 4, days: 5, price: 18750, oldPrice: 21200,
    departureDays: ["05-21", "06-18", "07-09", "08-06"],
    minPeople: 12, maxPeople: 35, rating: 4.9, reviewCount: 538,
    highlights: ["Sümela Manastırı", "Uzungöl", "Ayder Yaylası ve kaplıcaları", "Zil Kale ve Fırtına Vadisi", "Ayasofya Müzesi (Trabzon)"],
    itinerary: [
      { day: 1, title: "İstanbul – Trabzon", description: "Uçuş, Trabzon şehir turu: Ayasofya, Atatürk Köşkü, Boztepe çay bahçesi." },
      { day: 2, title: "Sümela – Uzungöl", description: "Altındere Vadisi'nde Sümela Manastırı ziyareti, Uzungöl'de serbest zaman ve konaklama." },
      { day: 3, title: "Rize – Ayder Yaylası", description: "Çay bahçeleri, Zil Kale ve Fırtına Vadisi, Ayder'de kaplıca ve yayla yemeği." },
      { day: 4, title: "Çamlıhemşin – Pokut", description: "Çamlıhemşin köprüleri, Pokut Yaylası manzarası (hava koşullarına bağlı), Rize'de çay tadımı." },
      { day: 5, title: "Rize – Artvin Havalimanı – İstanbul", description: "Transfer ve İstanbul'a dönüş uçuşu." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "4 gece otel (kahvaltı + 2 akşam yemeği)", "Tüm transferler", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Öğle yemekleri", "Kişisel harcamalar"],
    hotel: "Uzungöl ve Ayder'de 3-4* dağ otelleri", cancellationPolicy: standardCancel,
  },
  {
    slug: "bati-karadeniz-amasra-safranbolu",
    title: "Batı Karadeniz Turu: Amasra, Safranbolu, Abant",
    category: "karadeniz", destination: "Amasra – Safranbolu", region: "Batı Karadeniz",
    summary: "UNESCO listesindeki Safranbolu evleri, Amasra'nın tarihi limanı ve Abant Gölü'nde doğa yürüyüşü.",
    transport: "otobus", departureCity: "İstanbul", nights: 2, days: 3, price: 6200,
    departureDays: ["04-16", "05-07", "09-17", "10-08"],
    minPeople: 15, maxPeople: 45, rating: 4.7, reviewCount: 301,
    highlights: ["Safranbolu Çarşı ve Hıdırlık Tepesi", "Amasra Kalesi", "Inkumu sahili", "Abant Gölü"],
    itinerary: [
      { day: 1, title: "İstanbul – Abant – Safranbolu", description: "Abant Gölü'nde mola, öğleden sonra Safranbolu eski çarşı ve konak gezisi." },
      { day: 2, title: "Amasra – Bartın", description: "Amasra Kalesi, Küçük Liman, Tarihi Çarşı ve Inkumu sahili." },
      { day: 3, title: "Yedigöller / Dönüş", description: "Bolu üzerinden İstanbul'a dönüş." },
    ],
    included: ["Otobüs ile ulaşım", "2 gece otel (kahvaltı dahil)", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Öğle ve akşam yemekleri"],
    hotel: "Safranbolu tarihi konak otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "gap-mardin-sanliurfa-nemrut-ucakli", badge: "Tarihi Tur",
    title: "Uçaklı GAP Turu: Mardin, Şanlıurfa, Göbeklitepe ve Nemrut",
    category: "gap", destination: "Mardin – Şanlıurfa – Adıyaman", region: "Güneydoğu Anadolu",
    summary: "Taş sokaklarıyla Mardin, 12.000 yıllık Göbeklitepe, Balıklıgöl ve Nemrut Dağı'nda gün batımı.",
    transport: "ucak", departureCity: "İstanbul", nights: 4, days: 5, price: 21900, oldPrice: 24500,
    departureDays: ["03-26", "04-23", "05-28", "09-24"],
    minPeople: 10, maxPeople: 30, rating: 4.9, reviewCount: 276,
    highlights: ["Göbeklitepe", "Mardin Eski Şehir ve Deyrulzafaran", "Balıklıgöl ve Harran", "Nemrut Dağı gün batımı", "Dara Antik Kenti"],
    itinerary: [
      { day: 1, title: "İstanbul – Mardin", description: "Uçuş, Mardin Eski Şehir yürüyüşü, Zinciriye Medresesi, akşam Mardin mutfağı." },
      { day: 2, title: "Deyrulzafaran – Dara – Şanlıurfa", description: "Deyrulzafaran Manastırı, Dara Antik Kenti, Şanlıurfa yolculuğu." },
      { day: 3, title: "Göbeklitepe – Balıklıgöl – Harran", description: "Göbeklitepe, Balıklıgöl, Gümrük Hanı ve Harran kümbet evleri." },
      { day: 4, title: "Nemrut Dağı", description: "Atatürk Barajı, Karakuş Tümülüsü, Cendere Köprüsü ve Nemrut'ta gün batımı." },
      { day: 5, title: "Adıyaman – İstanbul", description: "Adıyaman Havalimanı'ndan dönüş uçuşu." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "4 gece otel (kahvaltı dahil)", "Tüm şehirler arası ulaşım", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Öğle ve akşam yemekleri"],
    hotel: "Mardin taş otel, Şanlıurfa 4* otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "gaziantep-lezzet-turu-otobus",
    title: "Gaziantep Gastronomi ve Zeugma Turu",
    category: "gap", destination: "Gaziantep – Kilis", region: "Güneydoğu Anadolu",
    summary: "Baklava atölyesi, Zeugma Mozaik Müzesi, bakırcılar çarşısı ve Antep sofrasında lezzet yolculuğu.",
    transport: "karma", departureCity: "Niğde", nights: 2, days: 3, price: 9800,
    departureDays: ["04-02", "05-14", "10-15", "11-12"],
    minPeople: 12, maxPeople: 30, rating: 4.7, reviewCount: 188,
    highlights: ["Zeugma Mozaik Müzesi", "Baklava atölyesi", "Bakırcılar Çarşısı", "Gaziantep Kalesi"],
    itinerary: [
      { day: 1, title: "Niğde – Gaziantep", description: "Uçuş, Gaziantep Kalesi, Bakırcılar Çarşısı ve katmer kahvaltısı / akşam beyran." },
      { day: 2, title: "Zeugma ve Rumkale", description: "Zeugma Mozaik Müzesi, Yesemek, Rumkale tekne turu (sezonluk)." },
      { day: 3, title: "Baklava atölyesi – Dönüş", description: "Baklava yapım atölyesi ve alışveriş, dönüş uçuşu." },
    ],
    included: ["Uçak bileti", "2 gece otel (kahvaltı dahil)", "Transferler", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Yemekler (opsiyonel)"],
    hotel: "Gaziantep 4* otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "ege-efes-pamukkale-otobus", badge: "Doğa Turu",
    title: "Efes, Şirince ve Pamukkale Turu",
    category: "ege", destination: "İzmir – Efes – Pamukkale", region: "Ege",
    summary: "Antik Efes, Meryem Ana Evi, Şirince şarap tadımı ve Pamukkale travertenlerinde gün batımı.",
    transport: "otobus", departureCity: "İzmir", nights: 2, days: 3, price: 5400,
    departureDays: ["03-19", "04-16", "05-21", "06-18"],
    minPeople: 15, maxPeople: 45, rating: 4.7, reviewCount: 744,
    highlights: ["Efes Antik Kenti", "Şirince Köyü", "Pamukkale travertenleri", "Hierapolis Antik Havuz"],
    itinerary: [
      { day: 1, title: "İzmir – Efes – Şirince", description: "Efes Antik Kenti, Meryem Ana Evi, Şirince'de yöresel şarap ve sabun tadımı." },
      { day: 2, title: "Pamukkale – Hierapolis", description: "Travertenler, Antik Havuz ve Hierapolis Antik Tiyatrosu." },
      { day: 3, title: "Afrodisias – İzmir", description: "Afrodisias Antik Kenti ve İzmir'e dönüş." },
    ],
    included: ["Otobüs ile ulaşım", "2 gece otel (kahvaltı dahil)", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Antik havuz girişi", "Öğle ve akşam yemekleri"],
    hotel: "Selçuk ve Pamukkale 4* termal otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "bodrum-datca-mavi-yolculuk",
    title: "Bodrum – Datça – Knidos Koyları Turu",
    category: "ege", destination: "Bodrum – Datça", region: "Ege / Akdeniz",
    summary: "Bodrum Kalesi, Datça'nın badem çiçekleri, Knidos Antik Kenti ve Akyarlar koylarında yüzme molaları.",
    transport: "ucak", departureCity: "İstanbul", nights: 3, days: 4, price: 12600, oldPrice: 14200,
    departureDays: ["05-28", "06-25", "07-16", "09-10"],
    minPeople: 10, maxPeople: 28, rating: 4.8, reviewCount: 219,
    highlights: ["Bodrum Sualtı Arkeoloji Müzesi", "Knidos Antik Kenti", "Datça Eski Datça köyü", "Tekne turu ve yüzme molaları"],
    itinerary: [
      { day: 1, title: "İstanbul – Bodrum", description: "Uçuş, Bodrum Kalesi ve Marina gezisi." },
      { day: 2, title: "Bodrum – Datça", description: "Marmaris üzerinden Datça'ya, Eski Datça ve Hayıtbükü." },
      { day: 3, title: "Knidos ve tekne turu", description: "Knidos Antik Kenti, koy turu ve yüzme molaları." },
      { day: 4, title: "Datça – Bodrum – İstanbul", description: "Serbest zaman, Bodrum Havalimanı'ndan dönüş." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "3 gece otel (kahvaltı dahil)", "Tekne turu", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Öğle ve akşam yemekleri"],
    hotel: "Bodrum ve Datça 4* butik oteller", cancellationPolicy: standardCancel,
  },
  {
    slug: "antalya-kaleici-aspendos-ucakli",
    title: "Antalya Kaleiçi, Aspendos ve Düden Turu",
    category: "antalya", destination: "Antalya – Perge – Aspendos", region: "Akdeniz",
    summary: "Kaleiçi sokakları, Hadrian Kapısı, Perge ve Aspendos antik kentleri, Düden Şelalesi ve tekne turu.",
    transport: "ucak", departureCity: "İstanbul", nights: 3, days: 4, price: 11400, oldPrice: 12900,
    departureDays: ["04-09", "05-14", "06-11", "09-17"],
    minPeople: 10, maxPeople: 30, rating: 4.7, reviewCount: 305,
    highlights: ["Kaleiçi ve Hadrian Kapısı", "Aspendos Antik Tiyatrosu", "Perge Antik Kenti", "Düden Şelalesi ve tekne turu"],
    itinerary: [
      { day: 1, title: "İstanbul – Antalya", description: "Uçuş, Kaleiçi ve eski liman yürüyüşü, Hadrian Kapısı." },
      { day: 2, title: "Perge – Aspendos – Side", description: "Perge Antik Kenti, Aspendos Tiyatrosu ve Side Apollon Tapınağı." },
      { day: 3, title: "Düden ve tekne turu", description: "Yukarı Düden Şelalesi, Antalya koylarında tekne turu ve yüzme molası." },
      { day: 4, title: "Antalya – İstanbul", description: "Serbest zaman, Antalya Havalimanı'ndan dönüş." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "3 gece otel (kahvaltı dahil)", "Tekne turu", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze ve ören yeri girişleri", "Öğle ve akşam yemekleri"],
    hotel: "Kaleiçi çevresinde 4* otel", cancellationPolicy: standardCancel,
  },
  {
    slug: "istanbul-bogaz-tarihi-yarimada", badge: "Kültür Turu",
    title: "İstanbul Boğaz ve Tarihi Yarımada Kültür Turu",
    category: "istanbul", destination: "İstanbul", region: "Marmara",
    summary: "Ayasofya, Topkapı, Sultanahmet, Boğaz vapur turu ve Kapalıçarşı; rehber eşliğinde iki kıtanın şehri.",
    transport: "otobus", departureCity: "Niğde", nights: 2, days: 3, price: 4950,
    departureDays: ["03-27", "04-24", "05-29", "10-09"],
    minPeople: 15, maxPeople: 45, rating: 4.6, reviewCount: 512,
    highlights: ["Ayasofya ve Sultanahmet", "Topkapı Sarayı", "Boğaz vapur turu", "Kapalıçarşı ve Mısır Çarşısı"],
    itinerary: [
      { day: 1, title: "Niğde – İstanbul", description: "Sabah hareket, öğleden sonra Sultanahmet Meydanı ve Yerebatan Sarnıcı." },
      { day: 2, title: "Tarihi Yarımada", description: "Ayasofya, Topkapı Sarayı, Kapalıçarşı ve Mısır Çarşısı." },
      { day: 3, title: "Boğaz – Niğde", description: "Boğaz vapur turu, Ortaköy gezisi ve Niğde'ye dönüş." },
    ],
    included: ["Otobüs ile ulaşım", "2 gece otel (kahvaltı dahil)", "Boğaz vapur turu", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Müze girişleri", "Öğle ve akşam yemekleri"],
    hotel: "Sultanahmet / Fatih 3-4* otel", cancellationPolicy: standardCancel,
  },
];

const crossBorder = standardCancel;

const extraTours: RawTour[] = [
  {
    slug: "kiralama-46-kisilik-luks-otobus", title: "46+1 Lüks Otobüs Kiralama (Şoförlü)",
    category: "kiralama", destination: "Türkiye geneli", region: "Türkiye geneli",
    summary: "Okul, düğün, kurumsal gezi ve şehirlerarası grup seyahatleri için klimalı, geniş bagajlı 46+1 lüks otobüs. Şoför ve yakıt dahil.",
    transport: "otobus", departureCity: "Niğde", nights: 0, days: 1, price: 20000, priceUnit: "araç / gün",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 4, capacity: 4, rating: 0, reviewCount: 0,
    highlights: ["46 yolcu kapasitesi","Klima, TV ve USB şarj","Deneyimli profesyonel şoför","Günlük ve çok günlük kiralama"],
    itinerary: [
      { day: 1, title: "Teslim ve güzergâh", description: "Araç belirlenen adresten alınır; güzergâh ve saatler önceden birlikte planlanır." },
    ],
    included: ["Şoförlü araç", "Yakıt ve otoyol/köprü geçişleri", "Koltuk sigortası (ZMMS ve yolcu)", "KDV"],
    excluded: ["Şoför yemek ve konaklaması (gece kalışlarında)", "Güzergâh dışı ek kilometre", "Kişisel harcamalar"],
    hotel: "Konaklama yok (araç kiralama hizmeti)", cancellationPolicy: standardCancel,
  },
  {
    slug: "kiralama-29-kisilik-midibus", title: "29 Kişilik Midibüs Kiralama (Şoförlü)",
    category: "kiralama", destination: "Türkiye geneli", region: "Türkiye geneli",
    summary: "Orta ölçekli gruplar için konforlu midibüs; şehir içi transfer, tur ve organizasyonlar için uygundur.",
    transport: "otobus", departureCity: "Niğde", nights: 0, days: 1, price: 15000, priceUnit: "araç / gün",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 4, capacity: 4, rating: 0, reviewCount: 0,
    highlights: ["29 yolcu kapasitesi","Rahat bagaj alanı","Klima ve müzik sistemi","Şehir içi ve şehirlerarası"],
    itinerary: [
      { day: 1, title: "Teslim ve güzergâh", description: "Araç belirlenen adresten alınır; güzergâh ve saatler önceden birlikte planlanır." },
    ],
    included: ["Şoförlü araç", "Yakıt ve otoyol/köprü geçişleri", "Koltuk sigortası (ZMMS ve yolcu)", "KDV"],
    excluded: ["Şoför yemek ve konaklaması (gece kalışlarında)", "Güzergâh dışı ek kilometre", "Kişisel harcamalar"],
    hotel: "Konaklama yok (araç kiralama hizmeti)", cancellationPolicy: standardCancel,
  },
  {
    slug: "kiralama-16-kisilik-vip-minibus", title: "16 Kişilik VIP Minibüs Kiralama / Transfer",
    category: "kiralama", destination: "Türkiye geneli", region: "Türkiye geneli",
    summary: "Havalimanı transferi, küçük gruplar ve VIP karşılama için deri koltuklu minibüs.",
    transport: "otobus", departureCity: "Niğde", nights: 0, days: 1, price: 10000, priceUnit: "araç / gün",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 6, capacity: 6, rating: 0, reviewCount: 0,
    highlights: ["16 yolcu kapasitesi","VIP deri koltuk","Havalimanı karşılama","Saatlik veya günlük kiralama"],
    itinerary: [
      { day: 1, title: "Teslim ve güzergâh", description: "Araç belirlenen adresten alınır; güzergâh ve saatler önceden birlikte planlanır." },
    ],
    included: ["Şoförlü araç", "Yakıt ve otoyol/köprü geçişleri", "Koltuk sigortası (ZMMS ve yolcu)", "KDV"],
    excluded: ["Şoför yemek ve konaklaması (gece kalışlarında)", "Güzergâh dışı ek kilometre", "Kişisel harcamalar"],
    hotel: "Konaklama yok (araç kiralama hizmeti)", cancellationPolicy: standardCancel,
  },
  {
    slug: "bilet-istanbul-ankara", title: "İstanbul – Ankara Uçak Bileti",
    category: "bilet", destination: "İstanbul – Ankara", region: "Yurt içi uçuş",
    summary: "İstanbul ile Ankara arasında günde onlarca seferle gidiş-dönüş uçak bileti. Fiyatlar örnektir.",
    transport: "ucak", departureCity: "İstanbul", nights: 0, days: 1, price: 2450, oldPrice: 2890, priceUnit: "kişi / gidiş-dönüş",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 60, capacity: 60, rating: 4.6, reviewCount: 120,
    highlights: ["Günde çok sayıda sefer","8 kg kabin bagajı","Esnek dönüş tarihi","Anında e-bilet"],
    itinerary: [
      { day: 1, title: "Uçuş", description: "Seçtiğiniz tarihte gidiş uçuşu; dönüş tarihi rezervasyon sonrası temsilcimizle netleştirilir." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "Kabin bagajı (8 kg)", "Vergi ve havalimanı harçları"],
    excluded: ["Ek bagaj", "Koltuk seçimi", "Yemek ve içecek"],
    hotel: "Konaklama yok (uçak bileti)", cancellationPolicy: standardCancel,
    documents: "Yurt içi uçuşlarda T.C. kimlik kartı veya geçerli pasaport gerekir; yolcu adı kimlikteki gibi yazılmalıdır.",
  },
  {
    slug: "bilet-istanbul-izmir", title: "İstanbul – İzmir Uçak Bileti",
    category: "bilet", destination: "İstanbul – İzmir", region: "Yurt içi uçuş",
    summary: "İzmir Adnan Menderes seferleri için uygun fiyatlı gidiş-dönüş bilet. Fiyatlar örnektir.",
    transport: "ucak", departureCity: "İstanbul", nights: 0, days: 1, price: 2290, priceUnit: "kişi / gidiş-dönüş",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 60, capacity: 60, rating: 4.6, reviewCount: 96,
    highlights: ["Sabah ve akşam seferleri","8 kg kabin bagajı","Anında e-bilet"],
    itinerary: [
      { day: 1, title: "Uçuş", description: "Seçtiğiniz tarihte gidiş uçuşu; dönüş tarihi rezervasyon sonrası temsilcimizle netleştirilir." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "Kabin bagajı (8 kg)", "Vergi ve havalimanı harçları"],
    excluded: ["Ek bagaj", "Koltuk seçimi", "Yemek ve içecek"],
    hotel: "Konaklama yok (uçak bileti)", cancellationPolicy: standardCancel,
    documents: "Yurt içi uçuşlarda T.C. kimlik kartı veya geçerli pasaport gerekir; yolcu adı kimlikteki gibi yazılmalıdır.",
  },
  {
    slug: "bilet-istanbul-antalya", title: "İstanbul – Antalya Uçak Bileti",
    category: "bilet", destination: "İstanbul – Antalya", region: "Yurt içi uçuş",
    summary: "Antalya tatili için gidiş-dönüş bilet; yaz sezonunda erken alımda avantaj. Fiyatlar örnektir.",
    transport: "ucak", departureCity: "İstanbul", nights: 0, days: 1, price: 2790, oldPrice: 3190, priceUnit: "kişi / gidiş-dönüş",
    departureDays: ["01-12","01-19","01-26","02-02","02-09","02-16","02-23","03-02","03-09","03-16","04-06","04-20","05-04","05-18"], minPeople: 1, maxPeople: 60, capacity: 60, rating: 4.7, reviewCount: 143,
    highlights: ["Erken alım avantajı","8 kg kabin bagajı","Anında e-bilet"],
    itinerary: [
      { day: 1, title: "Uçuş", description: "Seçtiğiniz tarihte gidiş uçuşu; dönüş tarihi rezervasyon sonrası temsilcimizle netleştirilir." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "Kabin bagajı (8 kg)", "Vergi ve havalimanı harçları"],
    excluded: ["Ek bagaj", "Koltuk seçimi", "Yemek ve içecek"],
    hotel: "Konaklama yok (uçak bileti)", cancellationPolicy: standardCancel,
    documents: "Yurt içi uçuşlarda T.C. kimlik kartı veya geçerli pasaport gerekir; yolcu adı kimlikteki gibi yazılmalıdır.",
  },
  {
    slug: "balkanlar-saraybosna-mostar-ucakli", badge: "Özel Rota", title: "Uçaklı Saraybosna ve Mostar Turu",
    category: "balkanlar", destination: "Saraybosna – Mostar", region: "Bosna-Hersek", country: "Bosna-Hersek",
    summary: "Başçarşı, Latin Köprüsü ve Mostar Köprüsü; Osmanlı mirası ve doğasıyla Balkanların kalbine yolculuk.",
    transport: "ucak", departureCity: "İstanbul", nights: 3, days: 4, price: 21400,
    departureDays: ["04-09", "05-07", "06-04", "09-10", "10-08"], minPeople: 10, maxPeople: 30, rating: 4.8, reviewCount: 143,
    highlights: ["Saraybosna Başçarşı", "Mostar Köprüsü", "Blagay Tekkesi", "Kravice Şelaleleri"],
    itinerary: [
      { day: 1, title: "İstanbul – Saraybosna", description: "Uçuş, Başçarşı, Gazi Hüsrev Bey Camii ve Latin Köprüsü." },
      { day: 2, title: "Saraybosna – Mostar", description: "Konjic üzerinden Mostar'a, Mostar Köprüsü ve eski çarşı." },
      { day: 3, title: "Blagay ve Kravice", description: "Blagay Tekkesi, Počitelj ve Kravice Şelaleleri." },
      { day: 4, title: "Saraybosna – İstanbul", description: "Serbest zaman ve dönüş uçuşu." },
    ],
    included: ["Gidiş-dönüş uçak bileti", "3 gece otel (kahvaltı dahil)", "Transferler", "Rehberlik", "Zorunlu seyahat sigortası"],
    excluded: ["Giriş ücretleri", "Öğle ve akşam yemekleri"],
    hotel: "Saraybosna 4* otel", cancellationPolicy: crossBorder,
    documents: "Pasaport zorunludur. Giriş şartlarını (vize/vizesiz) seyahat öncesi doğrulayın; temsilcimiz rezervasyonda bilgilendirir.",
  },
];

// Veritabanında (panelden / betikle) oluşturulmuş, koda taşınmış turlar: scripts/export-tours.mjs bu dosyayı üretir.
import dbTours from "./db-tours.json";
const allTours = [...baseTours, ...extraTours, ...(dbTours as unknown as RawTour[])];
/** Veritabanına ilk kurulumda yazılan örnek turlar. */
export const seedTours: RawTour[] = allTours;
export const standardCancellation = standardCancel;

const DAY = 86_400_000;

/** "MM-DD" günlerini bugünden itibaren gelecekteki ilk uygun tarihe çevirir (bugün + 3 gün sonrası). */
export function upcomingDepartures(days: string[], now = new Date()): string[] {
  const cutoff = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() + 3 * DAY;
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return days
    .map((md) => {
      const [m, d] = md.split("-").map(Number);
      let t = new Date(now.getFullYear(), m - 1, d);
      if (t.getTime() < cutoff) t = new Date(now.getFullYear() + 1, m - 1, d);
      return iso(t);
    })
    .sort();
}

/** Her hafta aynı günde (0=Pazar … 6=Cumartesi) sefer: bugün + 3 gün sonrasından itibaren `weeks` hafta. */
export function weeklyDepartures(weekday: number, weeks = 26, now = new Date()): string[] {
  const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const t = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 3);
  while (t.getDay() !== weekday) t.setDate(t.getDate() + 1);
  return Array.from({ length: weeks }, (_, i) => iso(new Date(t.getFullYear(), t.getMonth(), t.getDate() + i * 7)));
}

/** Günübirlik tur: konaklamasız, kiralama ve bilet dışı. Bunlarda ortak iptal/iade koşulları uygulanır. */
export const isDayTrip = (t: { category: CategoryId; nights: number }) => t.nights === 0 && t.category !== "kiralama" && t.category !== "bilet";

export const dayTripCancellation = [
  "Tur rezervasyonu kesinleştirildikten sonra katılımcının kendi isteğiyle rezervasyonunu iptal etmesi durumunda, iptal talebinin tur başlangıcına kalan süre ve ilgili mevzuat çerçevesinde değerlendirilmesi esastır.",
  "Tur başlangıcından 72 saat öncesine kadar yapılan iptal taleplerinde, hukuken uygulanabilir olması ve müşteriye önceden bildirilmiş bulunması şartıyla, %20 iptal bedeli kesilerek kalan tutar iade edilir.",
  "Tur başlangıcına son 72 saat kala yapılan iptallerde, önceden bildirilen ve hukuken geçerli iptal koşulları ile oluşan belgelenebilir zararlar dikkate alınır. İade yapılamayacak durumlar ilgili mevzuat çerçevesinde değerlendirilir.",
  "Katılımcı, rezervasyon işlemini tamamlayarak kendisine sunulan iptal ve iade koşullarını okuduğunu ve kabul ettiğini beyan eder.",
  "Turun acenta tarafından iptal edilmesi durumunda tüketicinin yasal hakları saklıdır.",
].join("\n\n");
export const dayTripTiers = [
  { range: "Tur başlangıcından 72 saat öncesine kadar", refund: "%20 iptal bedeli kesilir, kalan tutar iade edilir" },
  { range: "Son 72 saat", refund: "Belgelenebilir zararlar dikkate alınır" },
];

export const hydrate = ({ departureDays, ...t }: RawTour): Tour => ({
  ...t,
  cancellationPolicy: isDayTrip(t) ? dayTripCancellation : t.cancellationPolicy,
  // Günübirlik turlarda çocuk fiyatı yetişkinle aynıdır
  ...(isDayTrip(t) ? { childPercent: 100 } : {}),
  departures: [...new Set([...upcomingDepartures(departureDays), ...(t.weeklyDay != null ? weeklyDepartures(t.weeklyDay) : [])])].sort(),
});

export const getTours = (): Tour[] => allTours.map(hydrate);
export const getTourBySlug = (slug: string) => getTours().find((t) => t.slug === slug);
export const getToursByCategory = (c: CategoryId) => getTours().filter((t) => t.category === c);
export const getRelatedTours = (t: Tour) =>
  getTours().filter((x) => x.slug !== t.slug && x.category === t.category).slice(0, 3);
/** Otobüs kiralama: tarih/kontenjan/kişi sayısı yok; fiyat teklifle (WhatsApp/telefon) netleşir. */
export const isRental = (t: { category: CategoryId }) => t.category === "kiralama";
/** Konaklamalı turlarda rezervasyonda otel oda tipi seçilir (günübirlik, kiralama ve bilet hariç). */
export const hasRooms = (t: { category: CategoryId; nights: number }) => t.nights > 0 && !isRental(t);
export const getGroupOfCategory = (c: CategoryId) => categories.find((x) => x.id === c)!.group;
/** Biniş / buluşma noktaları (örnek operasyon verisi; gerçek noktalar acenta tarafından teyit edilmelidir). */
const boarding: Record<string, { ucak: string[]; otobus: string[] }> = {
  "İstanbul": { ucak: ["İstanbul Havalimanı (IST)", "Sabiha Gökçen Havalimanı (SAW)"], otobus: ["Esenler Otogarı", "Harem Otogarı"] },
  "Niğde": { ucak: ["Kayseri Erkilet Havalimanı (ASR)", "Nevşehir Kapadokya Havalimanı (NAV)"], otobus: ["Niğde Otogarı"] },
  "Ankara": { ucak: ["Ankara Esenboğa Havalimanı (ESB)"], otobus: ["AŞTİ Otogarı", "Kızılay Meydanı"] },
  "İzmir": { ucak: ["İzmir Adnan Menderes Havalimanı (ADB)"], otobus: ["İzmir Otogarı", "Alsancak Garı"] },
};
export function getBoardingPoints(t: Pick<Tour, "departureCity" | "transport" | "boardingPoints">): string[] {
  if (t.boardingPoints?.length) return t.boardingPoints;
  const b = boarding[t.departureCity];
  if (!b) return [`${t.departureCity} (buluşma noktası rezervasyonda bildirilir)`];
  return t.transport === "ucak" ? b.ucak : t.transport === "otobus" ? b.otobus : [...b.ucak, ...b.otobus];
}

export const allSlugs = () => allTours.map((t) => t.slug);

export const cancellationTiers = [
  { range: "30 gün ve öncesi", refund: "%90 iade" },
  { range: "29 – 15 gün", refund: "%60 iade" },
  { range: "14 – 7 gün", refund: "%30 iade" },
  { range: "Son 7 gün", refund: "İade yapılmaz" },
];
