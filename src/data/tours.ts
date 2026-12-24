export type CategoryId = "kapadokya" | "karadeniz" | "gap" | "ege" | "marmara" | "icanadolu" | "antalya" | "istanbul" | "kiralama" | "bilet" | "balkanlar" | "gurcistan" | "misir";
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
  /** Önemli bilgilendirme kutusunun rengi (varsayılan sarı). */
  importantNoticeTone?: "orange" | "pink";
  /** Hareket noktaları kutusunun başlığı (varsayılan "Tur Hareket Noktaları"). */
  boardingTitle?: string;
  /** Konaklama kutusunun başlığı (varsayılan "Konaklama"). */
  lodgingTitle?: string;
  /** Konaklama kutusunda otel metnini gizler (başlık ve kontenjan kalır). */
  hideHotelText?: boolean;
  /** Konaklama kutusundaki "Kontenjan" satırını gizler. */
  hideCapacity?: boolean;
  /** Yalnızca kendi çıkış şehri sayfasında (/turlar?sehir=…) listelenir; tüm turlar, ana sayfa ve benzer turlarda görünmez. */
  cityOnly?: boolean;
  /** Sabit Euro fiyatı (kişi başı): sayfada ve kartlarda bu gösterilir; `price` bunun TL karşılığıdır (ödeme TL hesaplanır). */
  priceEur?: number;
  /** Otel seçenekleri: tarih seçildikten sonra sorulur; seçilen otelin kişi başı fiyatı (TL, varsa Euro gösterimi) tur fiyatının yerine geçer. */
  hotelOptions?: HotelOption[];
  /** Hareket tarihinin yanında gösterilen not, örn. "Kurban Bayramına Özel" (tarih seçimi ve tarih tablosu). */
  departureLabel?: string;
  /** Tur güzergâhının Google Haritalar bağlantısı (program bölümünde "Güzergâhı Haritada Gör" düğmesi). */
  routeUrl?: string;
  /** Küçük gömülü harita için güzergâh durakları (sırasıyla; ilk = başlangıç, son = varış). */
  routeStops?: string[];
  /** Programın altında ekstra turlar + toplu alım paketi kutusu. icon: sehir | atv | tekne | piramit | nil */
  extraPackage?: { title: string; items: { text: string; price: string; icon: string }[]; regularPrice: string; packageLabel: string; packagePrice: string };
  /** Arama motorları için sayfa başlığı ve açıklaması (yoksa tur adı ve özeti kullanılır). */
  seoTitle?: string;
  seoDescription?: string;
  seoKeywords?: string[];
  /** Önemli bilgilendirme kutusunun başlığı (varsayılan "Tur Hakkında Önemli Bilgilendirme"). */
  importantNoticeTitle?: string;
  /** Önemli bilgilendirme kutusunu hareket tarihleri tablosunun altında gösterir. */
  importantNoticeAfterDates?: boolean;
  /** Önemli bilgilendirme kutusunda gösterilecek büyük simgeler. */
  importantNoticeIcons?: ("plaj" | "tekne")[];
  /** "Tur Öne Çıkanlar" maddelerinde onay işareti yerine konum simgesi */
  highlightIcon?: "pin";
  /** "Tur Öne Çıkanlar" başlığı yerine gösterilecek başlık */
  highlightsTitle?: string;
  /** "Tur Öne Çıkanlar" bölümü sayfanın başında değil, tur programının altında gösterilir. */
  highlightsAfterProgram?: boolean;
  /** Hareket noktaları kutusundaki "Aracımız aşağıdaki nokta ve saatlerde…" satırını gizler (uçaklı turlar). */
  hideBoardingIntro?: boolean;
  /** Tur sayfasında "Paket Tur Sözleşmesi ve Ön Bilgilendirme" bölümünü gizler (satışa açılmadan önce geri açılmalıdır). */
  hideContract?: boolean;
  /** Tur sayfasında "Sık Sorulan Sorular" bölümünü gizler. */
  hideFaq?: boolean;
  /** Fiyat "başlayan fiyatlarla" (en düşük kişi başı fiyat) olarak gösterilir. */
  priceFrom?: boolean;
  /** Hareket / buluşma noktası kutusu programın başında değil, programdan sonra gösterilir. */
  boardingAfterProgram?: boolean;
  /** Turun ayrıca listelendiği ek kategoriler (örn. yurt dışı turun Karadeniz/yurt içi listesinde de görünmesi) */
  extraCategories?: CategoryId[];
  /** Tur programının sonunda mavi kutuda gösterilen kısa not (örn. dönüş saati) */
  programNote?: string;
  /** Süre etiketi yerine gösterilecek metin (örn. "Günübirlik Tur") */
  durationText?: string;
  /** Biniş noktası adı → harita bağlantısı (Tur Hareket Noktaları kutusunda "Konumu aç" olarak görünür) */
  boardingLinks?: Record<string, string>;
  /** Tur Hareket Noktaları kutusunun altında gösterilen uyarı notu */
  boardingNote?: string;
  /** true ise tur sayfasındaki "Konaklama / Kontenjan" kutusu gösterilmez */
  hideLodging?: boolean;
  /** true ise "Önemli Bilgiler" içindeki bagaj maddesi gösterilmez */
  hideBaggage?: boolean;
  /** "Önemli Bilgiler" bölümünün altında gösterilen tura özel uyarı bloğu */
  extraInfo?: { title: string; items: string[]; note?: string; navLabel?: string; priceBox?: boolean };
  /** Tura özel iade tablosu (sözleşme bölümünde standart/günübirlik tablo yerine gösterilir) */
  cancellationTiers?: { range: string; refund: string }[];
  /** Yönetici iade önerisi: hareketten en az minDays gün önce iptalde %refundPercent iade */
  cancelRule?: { minDays: number; refundPercent: number };
}

export const categories: { id: CategoryId; group: GroupId; name: string; tagline: string }[] = [
  { id: "kapadokya", group: "yurtici", name: "Kapadokya Turları", tagline: "Peri bacaları, balon ve yeraltı şehirleri" },
  { id: "karadeniz", group: "yurtici", name: "Karadeniz Turları", tagline: "Yaylalar, şelaleler ve yeşilin her tonu" },
  { id: "gap", group: "yurtici", name: "GAP Turları", tagline: "Mardin, Urfa, Nemrut ve Gaziantep lezzetleri" },
  { id: "marmara", group: "yurtici", name: "Marmara Bölgesi Turları", tagline: "Bursa, Çanakkale, Eskişehir ve İstanbul" },
  { id: "icanadolu", group: "yurtici", name: "İç Anadolu Turları", tagline: "Ankara, Konya ve Anadolu bozkırının kültür durakları" },
  { id: "ege", group: "yurtici", name: "Ege Turları", tagline: "Efes, Pamukkale, Bodrum ve zeytin kokulu koylar" },
  { id: "antalya", group: "yurtici", name: "Antalya Turları", tagline: "Kaleiçi, Aspendos, Düden ve Akdeniz'in turkuaz koyları" },
  { id: "istanbul", group: "yurtici", name: "İstanbul Turları", tagline: "Boğaz, tarihi yarımada ve iki kıtanın buluştuğu şehir" },
  { id: "kiralama", group: "kiralama", name: "Otobüs Kiralama", tagline: "Grup, okul, düğün ve kurumsal seyahatler için şoförlü araçlar" },
  { id: "bilet", group: "bilet", name: "Uçak Bileti", tagline: "Yurt içi uçuşlarda uygun fiyatlı gidiş-dönüş biletler" },
  { id: "balkanlar", group: "yurtdisi", name: "Balkan Turları", tagline: "Saraybosna, Mostar ve Balkan masalı şehirleri" },
  { id: "gurcistan", group: "yurtdisi", name: "Gürcistan Turları", tagline: "Batum, Tiflis ve Kafkasya'nın yeşil vadileri" },
  { id: "misir", group: "yurtdisi", name: "Mısır Turları", tagline: "Kahire, Giza piramitleri ve Kızıldeniz'in Sharm El Sheikh kıyıları" },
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

const baseTours: RawTour[] = [];


const extraTours: RawTour[] = [
  {
    slug: "kiralama-46-kisilik-luks-otobus", title: "46+1 Lüks Otobüs Kiralama (Şoförlü)",
    category: "kiralama", destination: "Türkiye geneli", region: "Türkiye geneli",
    summary: "Niğde otobüs kiralama hizmetinde güvenilir, konforlu ve ekonomik çözümler Niğkoç Turizm'de! Okul gezileri, üniversite gezileri, personel taşımacılığı, şirket organizasyonları, özel turlar, şehir içi ve şehirler arası otobüs kiralama ihtiyaçlarınız için profesyonel hizmet sunuyoruz. Niğde merkezli firmamız, Nevşehir ve Kayseri başta olmak üzere Türkiye genelinde deneyimli ekibi ve konforlu araç seçenekleriyle hizmetinizdedir. Günlük, haftalık ve özel organizasyonlara yönelik otobüs ve araç kiralama hizmetleri için Niğkoç Turizm ile iletişime geçin. Niğde otobüs kiralama, Niğde otobüs tutma ve şehirler arası otobüs kiralama ihtiyaçlarınızda doğru adres Niğkoç Turizm!",
    seoTitle: "Niğde Otobüs Kiralama | Niğkoç Turizm", seoDescription: "Niğde otobüs kiralama hizmeti! Okul gezisi, personel taşımacılığı, tur ve organizasyonlar için Niğkoç Turizm. Niğde, Nevşehir ve Kayseri.",
    seoKeywords: ["Niğde otobüs kiralama","Niğde otobüs tutma","Niğde araç kiralama","Niğde tur otobüsü kiralama","Niğde otobüs kiralama fiyatları","Niğde şehirler arası otobüs kiralama","Niğde okul gezisi otobüsü","Niğde personel servisi ve taşımacılığı"],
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
    summary: "Niğde otobüs kiralama hizmetinde güvenilir, konforlu ve ekonomik çözümler Niğkoç Turizm'de! Okul gezileri, üniversite gezileri, personel taşımacılığı, şirket organizasyonları, özel turlar, şehir içi ve şehirler arası otobüs kiralama ihtiyaçlarınız için profesyonel hizmet sunuyoruz. Niğde merkezli firmamız, Nevşehir ve Kayseri başta olmak üzere Türkiye genelinde deneyimli ekibi ve konforlu araç seçenekleriyle hizmetinizdedir. Günlük, haftalık ve özel organizasyonlara yönelik otobüs ve araç kiralama hizmetleri için Niğkoç Turizm ile iletişime geçin. Niğde otobüs kiralama, Niğde otobüs tutma ve şehirler arası otobüs kiralama ihtiyaçlarınızda doğru adres Niğkoç Turizm!",
    seoTitle: "Niğde Otobüs Kiralama | Niğkoç Turizm", seoDescription: "Niğde otobüs kiralama hizmeti! Okul gezisi, personel taşımacılığı, tur ve organizasyonlar için Niğkoç Turizm. Niğde, Nevşehir ve Kayseri.",
    seoKeywords: ["Niğde otobüs kiralama","Niğde otobüs tutma","Niğde araç kiralama","Niğde tur otobüsü kiralama","Niğde otobüs kiralama fiyatları","Niğde şehirler arası otobüs kiralama","Niğde okul gezisi otobüsü","Niğde personel servisi ve taşımacılığı"],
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
    slug: "kiralama-16-kisilik-vip-minibus", title: "16/18 Kişilik Minibüs Kiralama / Transfer",
    category: "kiralama", destination: "Türkiye geneli", region: "Türkiye geneli",
    summary: "Niğde otobüs kiralama hizmetinde güvenilir, konforlu ve ekonomik çözümler Niğkoç Turizm'de! Okul gezileri, üniversite gezileri, personel taşımacılığı, şirket organizasyonları, özel turlar, şehir içi ve şehirler arası otobüs kiralama ihtiyaçlarınız için profesyonel hizmet sunuyoruz. Niğde merkezli firmamız, Nevşehir ve Kayseri başta olmak üzere Türkiye genelinde deneyimli ekibi ve konforlu araç seçenekleriyle hizmetinizdedir. Günlük, haftalık ve özel organizasyonlara yönelik otobüs ve araç kiralama hizmetleri için Niğkoç Turizm ile iletişime geçin. Niğde otobüs kiralama, Niğde otobüs tutma ve şehirler arası otobüs kiralama ihtiyaçlarınızda doğru adres Niğkoç Turizm!",
    seoTitle: "Niğde Otobüs Kiralama | Niğkoç Turizm", seoDescription: "Niğde otobüs kiralama hizmeti! Okul gezisi, personel taşımacılığı, tur ve organizasyonlar için Niğkoç Turizm. Niğde, Nevşehir ve Kayseri.",
    seoKeywords: ["Niğde otobüs kiralama","Niğde otobüs tutma","Niğde araç kiralama","Niğde tur otobüsü kiralama","Niğde otobüs kiralama fiyatları","Niğde şehirler arası otobüs kiralama","Niğde okul gezisi otobüsü","Niğde personel servisi ve taşımacılığı"],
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
];

// Veritabanında (panelden / betikle) oluşturulmuş, koda taşınmış turlar: scripts/export-tours.mjs bu dosyayı üretir.
import dbTours from "./db-tours.json";
// Sıra: önce db-tours.json (yeni eklenenler en başta), sonra diğerleri. Sitedeki varsayılan liste sırası budur.
/** Sitedan kaldırılan turlar: sunucu açılırken veritabanından silinir (rezervasyonu olan pasife alınır). Böylece kaldırma pull ile herkese ulaşır. */
export const removedTourSlugs: string[] = [
  "dogu-karadeniz-yaylalar-ucakli",
  "kapadokya-balon-ucakli-3-gece",
  "bati-karadeniz-amasra-safranbolu",
  "gap-mardin-sanliurfa-nemrut-ucakli",
  "gaziantep-lezzet-turu-otobus",
  "ege-efes-pamukkale-otobus",
  "bodrum-datca-mavi-yolculuk",
  "antalya-kaleici-aspendos-ucakli",
  "istanbul-bogaz-tarihi-yarimada",
  "balkanlar-saraybosna-mostar-ucakli"
];

const allTours = [...(dbTours as unknown as RawTour[]), ...baseTours, ...extraTours];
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
  // Günübirlik ve tüm yurt içi turlarda çocuk fiyatı yetişkinle aynıdır
  ...(isDayTrip(t) || categories.find((c) => c.id === t.category)?.group === "yurtici" ? { childPercent: 100 } : {}),
  departures: [...new Set([...upcomingDepartures(departureDays), ...(t.weeklyDay != null ? weeklyDepartures(t.weeklyDay) : [])])].sort(),
});

export const getTours = (): Tour[] => allTours.map(hydrate);
export const getTourBySlug = (slug: string) => getTours().find((t) => t.slug === slug);
export const getToursByCategory = (c: CategoryId) => getTours().filter((t) => t.category === c);
export const getRelatedTours = (t: Tour) =>
  getTours().filter((x) => x.slug !== t.slug && x.category === t.category).slice(0, 3);
/** Otobüs kiralama: tarih/kontenjan/kişi sayısı yok; fiyat teklifle (WhatsApp/telefon) netleşir. */
/** Genel tur listelerinde (ana sayfa, tüm turlar) görünen turlar: otobüs kiralama ve uçak bileti yalnızca kendi kategorisinde çıkar. */
export const isRegularTour = (t: { category: CategoryId }) => t.category !== "kiralama" && t.category !== "bilet";
export const isRental = (t: { category: CategoryId }) => t.category === "kiralama";
/** Konaklamalı turlarda rezervasyonda otel oda tipi seçilir (günübirlik, kiralama ve bilet hariç). */
/** single*: tek kişilik odada (tek kişi katılımda) kişi başı fiyat; yoksa genel single farkı uygulanır. */
export interface HotelOption { name: string; price: number; priceEur?: number; singlePrice?: number; singlePriceEur?: number }
/** Seçilen otel seçeneğinin indeksi (geçersizse 0); otel seçeneği yoksa null. */
export const pickHotel = (t: { hotelOptions?: HotelOption[] }, v: unknown): number | null => {
  if (!t.hotelOptions?.length) return null;
  const i = Math.floor(Number(v));
  return Number.isInteger(i) && i >= 0 && i < t.hotelOptions.length ? i : 0;
};
/** Seçilen otele göre kişi başı fiyat (TL ve varsa Euro). single: tek kişilik oda; otelin single fiyatı varsa o kullanılır (ownSingle=true, genel single farkı alınmaz). */
export const hotelPrice = <T extends { price: number; priceEur?: number; hotelOptions?: HotelOption[] }>(t: T, i: number | null, single = false) => {
  const h = i === null ? undefined : t.hotelOptions?.[i];
  if (h && single && h.singlePrice) return { price: h.singlePrice, priceEur: h.singlePriceEur, ownSingle: true };
  return h ? { price: h.price, priceEur: h.priceEur, ownSingle: false } : { price: t.price, priceEur: t.priceEur, ownSingle: false };
};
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
