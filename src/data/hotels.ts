/**
 * Otellerimiz sayfası verisi. Yıldız, konum ve olanaklar genel rezervasyon kaynaklarına göredir (resmî doğrulama ve güncel fiyat için
 * otel/tedarikçi ile teyit edin); sayfada fiyat yazılmaz, müşteri WhatsApp ile bilgi ve fiyat ister.
 * Fotoğraflar Wikimedia Commons'tan lisanslıdır; lisans gereği yazar bilgisi kartta gösterilir.
 */
export interface PhotoCredit { author: string; license: string; url: string }

export interface Hotel {
  name: string;
  /** Kaynaklar yıldızda anlaşamıyorsa boş bırakılır; kartta yıldız gösterilmez. */
  stars?: 3 | 4 | 5;
  area: string;
  board?: string;
  /** Bir iki cümlelik tanıtım. */
  description?: string;
  features: string[];
  /** Ek açıklama (ör. işletme adı değişikliği). */
  note?: string;
  photo?: { src: string; alt: string; credit: PhotoCredit };
  sample?: boolean;
}

export interface HotelRegion {
  id: string;
  /** Başlığın üstündeki etiket (deniz/bölge adı). */
  tag: string;
  title: string;
  intro: string;
  /** Bölge fotoğrafı lisanslıysa yazar bilgisi. */
  photoCredit?: PhotoCredit;
  highlights: { title: string; text: string }[];
  hotels: Hotel[];
}

export const hotelRegions: HotelRegion[] = [
  {
    id: "alanya",
    tag: "Akdeniz",
    title: "Alanya Otelleri",
    intro:
      "Akdeniz'in turkuaz kıyısında, Alanya Kalesi'nin eteğinde uzanan Alanya; uzun kumsalları, tarihi dokusu ve canlı sahil hayatıyla yaz tatilinin en sevilen adreslerinden biri. Niğkoç Turizm ile Alanya'da konaklamanızı bütçenize ve beklentinize göre birlikte planlayalım.",
    highlights: [
      { title: "Kleopatra Plajı", text: "Altın kumlu, berrak sulu ve ailelerin favorisi." },
      { title: "Alanya Kalesi", text: "Selçuklu surları ve eşsiz körfez manzarası." },
      { title: "Damlataş Mağarası", text: "Sarkıt ve dikitleriyle doğal bir ferahlık." },
      { title: "Tersane ve Kızılkule", text: "Tarihi liman çevresinde yürüyüş ve gezi." },
    ],
    hotels: [
      {
        name: "Mukarnas Spa & Resort", stars: 5, area: "Okurcalar (Alara)", board: "Her Şey Dahil",
        features: ["Denize sıfır", "Spa", "Su parkı", "Çocuk kulübü"],
        photo: { src: "/img/photos/otel-mukarnas.webp", alt: "Mukarnas Spa & Resort, Okurcalar: balkonlu otel binası ve palmiyeli bahçe",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MUKARNAS_HOTEL_5_(2015)_-_panoramio_(6).jpg" } },
      },
      {
        name: "Meryan Hotel", stars: 5, area: "Okurcalar (Alara)", board: "Ultra Her Şey Dahil",
        features: ["Özel plaj (yaklaşık 50 m)", "Kaydıraklı havuz", "Çocuk oyun parkı", "337 oda"],
        photo: { src: "/img/photos/otel-meryan.webp", alt: "Meryan Hotel, Okurcalar: bahçe ve otel binası",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MERYAN_HOTEL_5_(2015)_-_panoramio_(5).jpg" } },
      },
      {
        name: "Water Planet Hotel & Aqua Park", stars: 4, area: "Okurcalar", board: "Konaklama tipi için bilgi alın",
        features: ["Su parkı", "Özel plaj", "Büyük havuz alanı"],
        note: "Rezervasyon sitelerinde “A Good Life Utopia Family Resort” (eski adı Water Planet) adıyla da yer alır.",
        photo: { src: "/img/photos/otel-water-planet.webp", alt: "Water Planet Hotel, Okurcalar: havuz ve şezlonglar önünde otel binası",
          credit: { author: "Falk2", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:J22_320_Hotel_%C2%BBWater_Planet%C2%AB.jpg" } },
      },
    ],
  },
  {
    id: "belek",
    tag: "Akdeniz",
    title: "Belek Otelleri",
    intro: "Uzun kum plajları, çam ormanları ve golf sahalarıyla Belek, Antalya'nın büyük tatil köyleri bölgesi. Aile tatili ve her şey dahil konaklama arayanların ilk duraklarından.",
    photoCredit: { author: "Lee Vilenski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Kaya_Belek,_2014_(54142).jpg" },
    highlights: [
      { title: "Belek sahili", text: "Kilometrelerce uzanan kum plaj." },
      { title: "The Land of Legends", text: "Tema parkı ve su kaydırakları (Kadriye)." },
      { title: "Aspendos", text: "Roma tiyatrosu, kısa bir yolculukla." },
      { title: "Golf sahaları", text: "Türkiye'nin en bilinen golf bölgesi." },
    ],
    hotels: [
      {
        name: "Rixos Premium Belek", stars: 5, area: "Belek, Serik", board: "Konaklama tipi için bilgi alın",
        description: "Çam ormanı içinde, uzun bir kum plajın önünde yer alan büyük tatil köyü. Çocuk kulübü ve spa merkezi var.",
        features: ["Kum plaj", "Spa", "Çocuk kulübü", "The Land of Legends erişimi"],
        photo: { src: "/img/photos/otel-rixos-belek.webp", alt: "Rixos Premium Belek: kule biçimli villalar, havuz ve çam ormanı",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:RIXOS_PREMIUM_BELEK_5_(2015)_-_panoramio.jpg" } },
      },
      {
        name: "Kaya Belek", stars: 5, area: "Kadriye, Serik", board: "Ultra Her Şey Dahil",
        description: "Belek'in Kadriye tarafında, denize yakın aile oteli. Kaydıraklı havuzları ve kapalı ısıtmalı havuzu bulunuyor.",
        features: ["Su kaydırakları", "Kapalı havuz", "Spa ve Türk hamamı", "Mini kulüp"],
        photo: { src: "/img/photos/otel-kaya-belek.webp", alt: "Kaya Belek: balkondan havuz, palmiyeler ve deniz manzarası",
          credit: { author: "Lee Vilenski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Kaya_Belek,_2014_(30404).jpg" } },
      },
      {
        name: "Belconti Resort Hotel", stars: 5, area: "İskele Mevkii, Belek", board: "Ultra Her Şey Dahil",
        description: "Denize sıfır, bahçe içinde geniş bir tatil köyü. Kendi kum plajı, su parkı ve spor alanları var.",
        features: ["Denize sıfır", "Özel kum plaj", "Su parkı", "Tenis kortu"],
        photo: { src: "/img/photos/otel-belconti.webp", alt: "Belconti Resort Hotel, Belek: ağaçlar arasında havuz, su kaydırakları ve deniz",
          credit: { author: "Хомелка", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Belconti_Resort_Hotel,_Belek_07.jpg" } },
      },
    ],
  },
  {
    id: "side",
    tag: "Akdeniz",
    title: "Side Otelleri",
    intro: "Antik kentin içinde deniz tatili: Side, sığ ve kumlu plajlarıyla çocuklu ailelerin, tarihi dokusuyla gezmeyi sevenlerin tercihi.",
    photoCredit: { author: "Saffron Blaze", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Antalya_Side_Apollo.jpg" },
    highlights: [
      { title: "Apollon Tapınağı", text: "Deniz kıyısında gün batımı manzarası." },
      { title: "Side Antik Tiyatrosu", text: "Kentin merkezinde Roma dönemi tiyatro." },
      { title: "Manavgat Şelalesi", text: "Side'ye yakın, serin bir mola." },
      { title: "Sorgun sahili", text: "Çam ormanıyla çevrili kum plaj." },
    ],
    hotels: [
      {
        name: "Side Prenses Resort Hotel & Spa", stars: 5, area: "Side, Manavgat", board: "Her Şey Dahil",
        description: "Side merkezine yakın, özel plajına yaklaşık 300 metre mesafede. Kapalı ve açık havuzları ile spa merkezi var.",
        features: ["Özel plaj (yaklaşık 300 m)", "Açık ve kapalı havuz", "Su parkı", "Spa"],
        photo: { src: "/img/photos/otel-side-prenses.webp", alt: "Side Prenses Resort Hotel: kemerli cam cephe ve palmiyeler",
          credit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_Side_Prenses_in_2015_6394.jpg" } },
      },
      {
        name: "TUI Blue Xanthe", stars: 5, area: "Evrenseki, Manavgat", board: "Ultra Her Şey Dahil",
        description: "Alçak katlı binaları bahçeye yayılan otel. Kendi kumlu plajına yaklaşık 100 metre mesafede.",
        features: ["Kum plaj (yaklaşık 100 m)", "Birden çok açık havuz", "Spa", "Aile odaları"],
        note: "Eski adı The Xanthe Resort & Spa.",
        photo: { src: "/img/photos/otel-xanthe.webp", alt: "TUI Blue Xanthe, Evrenseki: bahçe ve alçak katlı otel binası",
          credit: { author: "Rene Nueesch", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Xanthe_-_panoramio.jpg" } },
      },
      {
        name: "Ali Bey Resort Sorgun", stars: 5, area: "Sorgun, Manavgat", board: "Her Şey Dahil",
        description: "Geniş yeşil alan içinde, plajı misafirlerine ait tatil köyü. Tenis olanakları ve su parkıyla biliniyor.",
        features: ["Özel kum plaj", "Su parkı", "Tenis kortları", "Çocuk havuzu"],
        photo: { src: "/img/photos/otel-ali-bey-sorgun.webp", alt: "Ali Bey Resort Sorgun: yeşil bahçe ve kırmızı çatılı otel binaları",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Alibey_Resort_Side_5_-_panoramio_(1).jpg" } },
      },
    ],
  },
  {
    id: "kemer",
    tag: "Akdeniz",
    title: "Kemer Otelleri",
    intro: "Toros Dağları'nın denize indiği yerde, çam ormanları ve berrak koylarla çevrili. Beldibi'den Tekirova'ya uzanan sahil doğa ile denizi bir arada isteyenler için.",
    photoCredit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Kemer_town_beach_and_sea_9713_panorama.jpg" },
    highlights: [
      { title: "Phaselis Antik Kenti", text: "Üç limanlı, denize girilebilen ören yeri." },
      { title: "Olympos Teleferik", text: "Tahtalı Dağı zirvesine çıkış." },
      { title: "Göynük Kanyonu", text: "Doğa yürüyüşü ve serin sular." },
      { title: "Çıralı ve Yanartaş", text: "Sakin plaj ve sönmeyen alevler." },
    ],
    hotels: [
      {
        name: "Güral Premier Tekirova", stars: 5, area: "Tekirova, Kemer", board: "Ultra Her Şey Dahil",
        description: "Phaselis Antik Kenti'ne yakın, denize sıfır büyük tatil köyü. Çok sayıda havuzu ve restoranı var.",
        features: ["Denize sıfır", "Özel plaj", "Su parkı", "Spa"],
        photo: { src: "/img/photos/otel-gural-tekirova.webp", alt: "Güral Premier Tekirova: gün batımında sahil, palmiye ve şezlonglar",
          credit: { author: "Saken Kenzhebayev", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:GURAL_Premier_-_panoramio.jpg" } },
      },
      {
        name: "Rixos Sungate", stars: 5, area: "Beldibi, Kemer", board: "Ultra Her Şey Dahil",
        description: "Dağ ve deniz arasında, uzun bir özel sahili ve iskeleleri olan tatil köyü. Çocuklar için ince kumlu plaj alanı ayrılmış.",
        features: ["Denize sıfır", "Özel plaj ve iskele", "Su parkı", "Spa"],
      },
      {
        name: "Rixos Premium Tekirova", stars: 5, area: "Tekirova, Kemer", board: "Konaklama tipi için bilgi alın",
        description: "Tekirova sahilinin sakin ucunda, yeşillikler içinde. Çocuk ve genç kulüpleriyle ailelere uygun.",
        features: ["Plaj", "Su parkı", "Spa", "Çocuk kulübü"],
      },
    ],
  },
  {
    id: "bodrum",
    tag: "Ege",
    title: "Bodrum Otelleri",
    intro: "Beyaz evleri, begonvilli sokakları ve birbirinden güzel koylarıyla Bodrum; sakin koy tatili de, canlı akşamlar da isteyenlere uygun.",
    highlights: [
      { title: "Bodrum Kalesi", text: "Sualtı Arkeoloji Müzesi'ne ev sahipliği yapar." },
      { title: "Gümüşlük", text: "Gün batımı ve sahil lokantaları." },
      { title: "Bodrum Marina", text: "Akşam yürüyüşü ve alışveriş." },
      { title: "Tekne turları", text: "Koyları denizden keşfetmek için." },
    ],
    hotels: [
      {
        name: "Voyage Torba", stars: 5, area: "Torba, Bodrum", board: "Her Şey Dahil",
        description: "Torba koyunda, bahçe içinde alçak katlı yapılardan oluşan tatil köyü. Bodrum merkeze yaklaşık 6 km.",
        features: ["Özel plaj", "5 açık havuz", "Su kaydırakları", "Spa"],
        photo: { src: "/img/photos/otel-voyage-torba.webp", alt: "Voyage Torba, Bodrum: büyük havuz ve beyaz alçak katlı binalar",
          credit: { author: "BSRF", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Voyage_Torba_09.jpg" } },
      },
      {
        name: "Lujo Hotel Bodrum", stars: 5, area: "Güvercinlik, Bodrum", board: "Her Şey Dahil",
        description: "Kendi yarımadasına yayılan denize sıfır otel. Farklı beklentilere göre ayrılmış plaj alanları var.",
        features: ["Denize sıfır", "Özel kum plajlar", "Alakart restoranlar", "Spa"],
        photo: { src: "/img/photos/otel-lujo.webp", alt: "Lujo Hotel Bodrum: Güvercinlik koyunda plaj, marina ve yamaçtaki otel binaları",
          credit: { author: "Lujo Hotel", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Lujo_Hotel_in_Guvercinlik_Bay.jpg" } },
      },
      {
        name: "Blue Dreams Resort", stars: 5, area: "Torba, Bodrum", board: "Ultra Her Şey Dahil",
        description: "Yamaca kurulu, koy manzaralı otel. Denize inen özel plajı ve çocuklara yönelik etkinlikleri var.",
        features: ["Özel plaj", "Açık ve kapalı havuz", "Su parkı", "Mini kulüp"],
        photo: { src: "/img/photos/otel-blue-dreams.webp", alt: "Blue Dreams Resort, Torba: yukarıdan koy, iskele ve havuz manzarası",
          credit: { author: "Lee Vilenski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Blue_Dreams_Resort_%26_Spa,_Bodrum,_Turkey.jpg" } },
      },
    ],
  },
  {
    id: "marmaris-fethiye",
    tag: "Ege ve Akdeniz",
    title: "Marmaris ve Fethiye Otelleri",
    intro: "Yeşille mavinin buluştuğu koylar: Marmaris'in uzun sahili ve İçmeler, Fethiye'nin dünyaca tanınan Ölüdeniz'i aynı ilin iki ayrı güzelliği.",
    photoCredit: { author: "Mstyslav Chernov", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Marmaris_harbor_(aerial_view),_Mu%C4%9Fla_Province,_southwest_Turkey,_Mediterranean_(cropped).jpg" },
    highlights: [
      { title: "Ölüdeniz", text: "Turkuaz lagün ve yamaç paraşütü." },
      { title: "Kelebekler Vadisi", text: "Tekneyle ulaşılan doğal koy." },
      { title: "Marmaris Kalesi", text: "Liman manzaralı müze kale." },
      { title: "Dalyan", text: "Kaunos kaya mezarları ve İztuzu." },
    ],
    hotels: [
      {
        name: "Labranda Mares Marmaris", stars: 5, area: "İçmeler, Marmaris", board: "Her Şey Dahil",
        description: "Marmaris ile İçmeler arasında, bahçe içinde deniz kenarı otel. Odaları balkonlu.",
        features: ["Deniz kenarı", "Özel plaj", "Açık havuz", "Spa"],
        note: "Eski adı Grand Yazıcı Mares.",
        photo: { src: "/img/photos/otel-mares.webp", alt: "Labranda Mares Marmaris: balkonlu otel binası ve arkada deniz",
          credit: { author: "Aw58", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Marmaris,_hotel_Mares_-_1_X_2011_r.SDC12214.jpg" } },
      },
      {
        name: "Casa De Maris Spa & Resort Hotel", stars: 5, area: "Marmaris", board: "Her Şey Dahil",
        description: "Plajın hemen önünde, 16 yaş ve üzeri misafir kabul eden yetişkin oteli.",
        features: ["Yetişkin oteli (16+)", "Özel plaj", "Açık havuz", "Spa"],
        photo: { src: "/img/photos/otel-casa-de-maris.webp", alt: "Casa De Maris, Marmaris: sahilde şemsiyeler ve otel cephesi",
          credit: { author: "geoka.ru", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Casa_De_Maris_Spa_%5E_Resort_-_panoramio.jpg" } },
      },
      {
        name: "Ölüdeniz Beach Resort by Z Hotels", stars: 4, area: "Ölüdeniz, Fethiye", board: "Her Şey Dahil",
        description: "Begonvilli bahçe içinde renkli, alçak katlı yapılar. Ölüdeniz sahiline yürüme mesafesinde.",
        features: ["Sahile yürüme mesafesi", "Açık ve kapalı havuz", "Türk hamamı", "Çocuk kulübü"],
        photo: { src: "/img/photos/otel-oludeniz-resort.webp", alt: "Ölüdeniz Beach Resort: begonviller ve bahçe içindeki alçak binalar",
          credit: { author: "Andrzej Szkopiński", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_oludeniz_resort_-_panoramio_(2).jpg" } },
      },
    ],
  },
  {
    id: "kusadasi",
    tag: "Ege",
    title: "Kuşadası Otelleri",
    intro: "Hem deniz hem tarih: Efes Antik Kenti'ne yakınlığı, plajları ve hareketli çarşısıyla Kuşadası kısa tatiller için de çok uygun.",
    photoCredit: { author: "Özlem Demiir", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:G%C3%BCvercin_Ada.jpg" },
    highlights: [
      { title: "Efes Antik Kenti", text: "Celsus Kütüphanesi ve büyük tiyatro." },
      { title: "Güvercinada", text: "Surlarla çevrili, köprüyle ulaşılan ada." },
      { title: "Dilek Yarımadası", text: "Milli park içinde bakir koylar." },
      { title: "Şirince", text: "Taş evleriyle tarihi köy." },
    ],
    hotels: [
      {
        name: "DoubleTree by Hilton Kuşadası", area: "Kuşadası merkez", board: "Konaklama tipi için bilgi alın",
        description: "Yat limanının karşısında şehir oteli. Çarşıya ve sahile yürüyerek ulaşmak isteyenler için uygun.",
        features: ["Marina karşısı", "Açık ve kapalı havuz", "Spa", "Fitness"],
        photo: { src: "/img/photos/otel-doubletree-kusadasi.webp", alt: "DoubleTree by Hilton Kuşadası: gece mavi ışıklı otel cephesi",
          credit: { author: "Zeynel Cebeci", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Double_Tree_by_Hilton_Hotel,_Ku%C5%9Fadas%C4%B1.jpg" } },
      },
      {
        name: "Ladonia Hotels Adakule", stars: 5, area: "Bayraklıdede, Kuşadası", board: "Her Şey Dahil",
        description: "Özel bir koyda, kayalık kıyıların arasında. İki kuleli yapısıyla kolayca tanınıyor.",
        features: ["Özel plaj", "Açık ve kapalı havuz", "Çocuk havuzu", "Sauna"],
        note: "Eski adı Alkoçlar Adakule.",
        photo: { src: "/img/photos/otel-adakule.webp", alt: "Ladonia Hotels Adakule, Kuşadası: yamaçta iki kuleli otel binası",
          credit: { author: "Peter", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Alko%C3%A7lar_Adakule_Hotel,_Ku%C5%9Fadas%C4%B1.jpg" } },
      },
      {
        name: "Richmond Ephesus Resort", stars: 5, area: "Pamucak, Selçuk", board: "Her Şey Dahil",
        description: "Efes'e ve Selçuk'a yakın, Pamucak sahilinde aile oteli. Tarih gezisi ile deniz tatilini birleştirmek isteyenlere uygun.",
        features: ["Denize sıfır", "Özel plaj", "Su parkı", "Spa"],
        photo: { src: "/img/photos/otel-richmond-ephesus.webp", alt: "Richmond Ephesus Resort, Pamucak: palmiyeli bahçe ve otel binası",
          credit: { author: "Dguendel", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Ephesus_Strand,_Hotel_Richmond_Ephesus_Resort.jpg" } },
      },
    ],
  },
  {
    id: "cesme",
    tag: "Ege",
    title: "Çeşme Otelleri",
    intro: "Rüzgârı, ince kumlu Ilıca plajı ve taş evli Alaçatı'sıyla Çeşme, İzmir'in en gözde sahil ilçesi.",
    photoCredit: { author: "David Broad", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Cesme_Turkey_from_Sheraton_-_panoramio.jpg" },
    highlights: [
      { title: "Ilıca Plajı", text: "İnce kum ve sığ, berrak su." },
      { title: "Alaçatı", text: "Taş evler, dar sokaklar ve rüzgâr sörfü." },
      { title: "Çeşme Kalesi", text: "Liman manzaralı müze kale." },
      { title: "Ayayorgi Koyu", text: "Plaj kulüpleriyle bilinen koy." },
    ],
    hotels: [
      {
        name: "Sheraton Çeşme Hotel, Resort & Spa", stars: 5, area: "Ilıca, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Ilıca sahilinde, kendi kum plajı olan büyük otel. Çeşme merkeze yaklaşık 3 km.",
        features: ["Denize sıfır", "Kum plaj", "Spa", "Havuz"],
        photo: { src: "/img/photos/otel-sheraton-cesme.webp", alt: "Sheraton Çeşme: palmiyeler arkasında otel binası",
          credit: { author: "Nihat1988", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:SHERATON_HOTEL_(CESME_ILICA)_-_panoramio.jpg" } },
      },
      {
        name: "Altın Yunus Hotel & Spa", stars: 5, area: "Boyalık, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Kendi marinasının yanında, deniz kenarında köklü bir tesis. Boyalık Plajı'na yürüme mesafesinde.",
        features: ["Özel plaj", "Marina yanı", "Açık havuz", "Kapalı tuzlu su havuzu"],
        photo: { src: "/img/photos/otel-altin-yunus.webp", alt: "Altın Yunus Çeşme: marinadaki tekneler ve beyaz otel binası",
          credit: { author: "Nihat1988", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Cesme_Ilica_-_Altin_Yunus_Hotel_-_panoramio.jpg" } },
      },
      {
        name: "Sisus Marina Hotel", stars: 4, area: "Dalyan, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Dalyan yat limanına yakın, daha küçük ölçekli otel. Misafirler Ayayorgi'deki plaj kulübünü kullanabiliyor.",
        features: ["Marinaya yakın", "Açık havuz", "Çocuk havuzu", "Plaj kulübü"],
        photo: { src: "/img/photos/otel-sisus.webp", alt: "Sisus Hotel, Çeşme Dalyan: beyaz otel binası",
          credit: { author: "Bir_Ege_Hikayesi ©", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Sisus_Hotel_-_Dalyan-CESME_-_panoramio.jpg" } },
      },
    ],
  },
  {
    id: "kapadokya",
    tag: "İç Anadolu",
    title: "Kapadokya Otelleri",
    intro: "Deniz yerine peri bacaları, vadiler ve gün doğumunda balonlar. Kapadokya her mevsim gidilebilen, Niğde'ye en yakın tatil bölgesi.",
    highlights: [
      { title: "Göreme Açık Hava Müzesi", text: "Kaya oyma kiliseler ve freskler." },
      { title: "Uçhisar Kalesi", text: "Bölgenin en yüksek seyir noktası." },
      { title: "Derinkuyu Yeraltı Şehri", text: "Kat kat inen yeraltı yerleşimi." },
      { title: "Balon turu", text: "Hava uygunsa gün doğumunda." },
    ],
    hotels: [
      {
        name: "Uçhisar Kaya Otel", area: "Uçhisar, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Güvercinlik Vadisi'nin kayalarına oyulmuş otel. Uçhisar Kalesi'ne yaklaşık 300 metre.",
        features: ["Kaya oyma odalar", "Vadi manzarası", "Açık ve kapalı havuz", "Spa"],
        photo: { src: "/img/photos/otel-uchisar-kaya.webp", alt: "Uçhisar Kaya Otel: vadiye bakan teras ve havuz",
          credit: { author: "ykeiko", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Uchisar_Kaya_Hotel,_%E3%82%A6%E3%83%81%E3%83%92%E3%82%B5%E3%83%BC%E3%83%AB%E3%83%BB%E3%82%AB%E3%83%A4%E3%83%BB%E3%83%9B%E3%83%86%E3%83%AB_-_panoramio.jpg" } },
      },
      {
        name: "Dinler Hotels Ürgüp", stars: 5, area: "Ürgüp, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Ürgüp merkeze yakın, büyük gruplara da uygun otel. Kapalı ve mevsimlik açık havuzu var.",
        features: ["Açık ve kapalı havuz", "Spa ve Türk hamamı", "Sauna", "Restoran"],
        photo: { src: "/img/photos/otel-dinler-urgup.webp", alt: "Dinler Hotels Ürgüp: açık büfede meyve ve tatlılar",
          credit: { author: "János Korom Dr.", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Dinler_400IMG_20190316_185117_(48031024942).jpg" } },
      },
    ],
  },
];
