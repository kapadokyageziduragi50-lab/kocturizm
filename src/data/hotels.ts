/**
 * Otellerimiz sayfası verisi. Yıldızlar Kültür ve Turizm Bakanlığı belgeli tesis listesindendir (23.12.2026,
 * https://www.ktb.gov.tr/genel/searchhotelgenel.aspx); listede sınıfı olmayan otelde `stars` boş kalır. Konum ve olanaklar genel
 * rezervasyon kaynaklarına göredir, otel/tedarikçi ile teyit edin. Sayfada fiyat yazılmaz, müşteri WhatsApp ile bilgi ve fiyat ister.
 * Fotoğraf otelin KENDİSİNE aittir; temsili veya bölge fotoğrafı kullanılmaz. Fotoğrafı olmayan otel sitede gösterilmez: `photo` eklenince
 * kendiliğinden listeye girer. Mevcut fotoğraflar Wikimedia Commons'tan lisanslıdır; lisans gereği yazar bilgisi kartta gösterilir.
 */
import type { HotelRegionId } from "./hotel-regions";
import type { HotelTypeId } from "./hotel-types";

export interface PhotoCredit { author: string; license: string; url: string }

export interface Hotel {
  name: string;
  /** Bakanlık listesinde yıldız sınıfı yoksa boş bırakılır (özel konaklama, basit konaklama); kartta yıldız gösterilmez. */
  stars?: 3 | 4 | 5;
  area: string;
  board?: string;
  /** Bir iki cümlelik tanıtım. */
  description?: string;
  features: string[];
  /** Tatil seçeneği sayfalarında (`/otellerimiz/tatil/…`) hangi başlıklarda çıkacağı; 5 yıldızlılar "deluxe"te kendiliğinden yer alır. */
  types?: Exclude<HotelTypeId, "deluxe">[];
  /** Ek açıklama (ör. işletme adı değişikliği). */
  note?: string;
  /** Otelin kendi fotoğrafı; boşsa otel listelenmez. */
  photo?: { src: string; alt: string; credit?: PhotoCredit };
  sample?: boolean;
}

export interface HotelRegion {
  id: HotelRegionId;
  title: string;
  /** Yıldızsız bungalov bölgesi (Sapanca): sayfada "otel" yerine "bungalov" yazılır. */
  kind?: "bungalov";
  intro: string;
  /** Bölge fotoğrafı lisanslıysa yazar bilgisi. */
  photoCredit?: PhotoCredit;
  highlights: { title: string; text: string }[];
  hotels: Hotel[];
}

const allRegions: HotelRegion[] = [
  {
    id: "alanya",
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
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-mukarnas.webp", alt: "Mukarnas Spa & Resort, Okurcalar: balkonlu otel binası ve palmiyeli bahçe",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MUKARNAS_HOTEL_5_(2015)_-_panoramio_(6).jpg" } },
      },
      {
        name: "Meryan Hotel", stars: 5, area: "Okurcalar (Alara)", board: "Ultra Her Şey Dahil",
        features: ["Özel plaj (yaklaşık 50 m)", "Kaydıraklı havuz", "Çocuk oyun parkı", "337 oda"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-meryan.webp", alt: "Meryan Hotel, Okurcalar: bahçe ve otel binası",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:MERYAN_HOTEL_5_(2015)_-_panoramio_(5).jpg" } },
      },
      {
        name: "Water Planet Hotel & Aqua Park", stars: 4, area: "Okurcalar", board: "Konaklama tipi için bilgi alın",
        features: ["Su parkı", "Özel plaj", "Büyük havuz alanı"],
        types: ["aquapark"],
        note: "Rezervasyon sitelerinde “A Good Life Utopia Family Resort” (eski adı Water Planet) adıyla da yer alır.",
        photo: { src: "/img/photos/otel-water-planet.webp", alt: "Water Planet Hotel, Okurcalar: havuz ve şezlonglar önünde otel binası",
          credit: { author: "Falk2", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:J22_320_Hotel_%C2%BBWater_Planet%C2%AB.jpg" } },
      },
      {
        name: "Kleopatra Beach Hotel", stars: 4, area: "Kleopatra Plajı, Alanya", board: "Her Şey Dahil",
        description: "Kleopatra Plajı'na birkaç dakika yürüme mesafesinde, kendi kum plajı olan otel.",
        features: ["Plaja yakın", "Özel kum plaj", "Şehir merkezine yakın"],
      },
      {
        name: "Elysee Beach Hotel", stars: 3, area: "Kleopatra Plajı, Alanya", board: "Konaklama tipi için bilgi alın",
        description: "Kleopatra Plajı kıyısında, denize sıfır, orta ölçekli bir otel. Denizi ve merkezi bir arada isteyenler için.",
        features: ["Denize sıfır", "Açık havuz", "Çocuk havuzu", "Hamam ve sauna"],
      },
      {
        name: "Time Beach Hotel", stars: 3, area: "Damlataş, Alanya", board: "Konaklama tipi için bilgi alın",
        description: "Damlataş Plajı'na yaklaşık 3 dakika yürüme mesafesinde sade bir şehir oteli. Misafirler halk plajını kullanıyor.",
        features: ["Plaja yürüme mesafesi", "Merkeze yakın", "Deniz manzaralı oda seçeneği"],
      },
      {
        name: "Aska Just In Beach", stars: 5, area: "Avsallar (İncekum), Alanya", board: "Her Şey Dahil",
        description: "İncekum'da denize sıfır, kendi kum plajı olan otel. Alanya merkezine yaklaşık 23 km.",
        features: ["Denize sıfır", "Özel kum plaj", "Deniz manzaralı açık havuz", "Spa"],
        photo: { src: "/img/photos/otel-aska-just-in-beach.webp", alt: "Aska Just In Beach, Avsallar: balkonlu otel binası ve bahçesi",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:ASKA_JUST_IN_BEACH_5_-_panoramio_(1).jpg" } },
      },
      {
        name: "Aska Bayview Resort", stars: 5, area: "İncekum, Okurcalar", board: "Her Şey Dahil",
        description: "İncekum'da kendi plajı olan, palmiyeli havuz bahçesiyle ailelere uygun otel.",
        features: ["Özel plaj", "Açık havuz", "Çocuk havuzu", "Tenis kortu"],
        photo: { src: "/img/photos/otel-aska-bayview.webp", alt: "Aska Bayview Resort, Okurcalar: palmiyeler ve havuz önünde otel binası",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Aska_Bayview_4_-_panoramio_(2).jpg" } },
      },
      {
        name: "Kahya Resort Aqua & Spa", stars: 5, area: "Payallar, Alanya", board: "Ultra Her Şey Dahil",
        description: "Alanya merkezine yaklaşık 16 km. Plajı yolun karşısında, alt geçitle geçiliyor.",
        features: ["Özel plaj", "Su kaydırakları", "Açık havuz", "Spa ve hamam"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-kahya-resort.webp", alt: "Kahya Resort Aqua & Spa, Alanya: otelin giriş kapısı",
          credit: { author: "E v Schoonhoven", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Receptie,_Kahya_Resort_%5E_Aqua_-_panoramio.jpg" } },
      },
    ],
  },
  {
    id: "belek",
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
        types: ["villa"],
        photo: { src: "/img/photos/otel-rixos-belek.webp", alt: "Rixos Premium Belek: kule biçimli villalar, havuz ve çam ormanı",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:RIXOS_PREMIUM_BELEK_5_(2015)_-_panoramio.jpg" } },
      },
      {
        name: "Kaya Belek", stars: 5, area: "Kadriye, Serik", board: "Ultra Her Şey Dahil",
        description: "Belek'in Kadriye tarafında, denize yakın aile oteli. Kaydıraklı havuzları ve kapalı ısıtmalı havuzu bulunuyor.",
        features: ["Su kaydırakları", "Kapalı havuz", "Spa ve Türk hamamı", "Mini kulüp"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-kaya-belek.webp", alt: "Kaya Belek: balkondan havuz, palmiyeler ve deniz manzarası",
          credit: { author: "Lee Vilenski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Kaya_Belek,_2014_(30404).jpg" } },
      },
      {
        name: "Belconti Resort Hotel", stars: 5, area: "İskele Mevkii, Belek", board: "Ultra Her Şey Dahil",
        description: "Denize sıfır, bahçe içinde geniş bir tatil köyü. Kendi kum plajı, su parkı ve spor alanları var.",
        features: ["Denize sıfır", "Özel kum plaj", "Su parkı", "Tenis kortu"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-belconti.webp", alt: "Belconti Resort Hotel, Belek: ağaçlar arasında havuz, su kaydırakları ve deniz",
          credit: { author: "Хомелка", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Belconti_Resort_Hotel,_Belek_07.jpg" } },
      },
      {
        name: "Papillon Belvil", stars: 4, area: "Belek, Serik", board: "Her Şey Dahil",
        description: "Denize sıfır, geniş kumsalı olan aile oteli. Büyükler ve çocuklar için su kaydırakları var.",
        features: ["Denize sıfır", "Özel kum plaj", "Su kaydırakları", "Spa ve kapalı havuz"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-papillon-belvil.webp", alt: "Papillon Belvil, Belek: ağaçlar arasında kırmızı çatılı alçak otel binaları",
          credit: { author: "Andrii Svyrydenko", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Papillon_Belvil_5%5E_%5E_HV-1_-_panoramio_(3).jpg" } },
      },
      {
        name: "Mercure Antalya Belek", stars: 4, area: "Belek, Serik", board: "Konaklama tipi için bilgi alın",
        description: "The Land of Legends'a yaklaşık 10 dakika araç mesafesinde modern otel. Plaja otelin servisiyle gidiliyor.",
        features: ["Açık ve kapalı havuz", "Çocuk havuzu", "Spa", "Plaj servisi"],
      },
      {
        name: "Prenses Sealine Beach Hotel", stars: 3, area: "Boğazkent, Serik", board: "Her Şey Dahil",
        description: "Boğazkent sahiline yaklaşık 200 metre mesafede, uygun ölçekli bir otel. Misafirler halk plajını kullanıyor.",
        features: ["Sahile yakın (yaklaşık 200 m)", "Açık havuz", "Çocuk havuzu", "Sauna ve hamam"],
      },
      {
        name: "Black Royal Belek", stars: 3, area: "Boğazkent, Serik", board: "Konaklama tipi için bilgi alın",
        description: "48 odalı, üç katlı küçük otel. Sakin bir konaklama arayanlara uygun.",
        features: ["Mevsimlik açık havuz", "Restoran", "24 saat resepsiyon"],
      },
      {
        name: "Gloria Golf Resort", stars: 5, area: "Belek", board: "Ultra Her Şey Dahil",
        description: "Golf sahalarıyla tanınan, geniş havuzlu tatil oteli. Golf kulübü ücretlidir.",
        features: ["Golf sahaları", "Su parkı", "Isıtmalı havuz", "Çocuk kulübü"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-gloria-golf.webp", alt: "Gloria Golf Resort, Belek: köprülü büyük havuz ve arkada otel binası",
          credit: { author: "R-E-AL", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:2005-04_Belek_(36).jpg" } },
      },
      {
        name: "Limak Atlantis", stars: 5, area: "Belek", board: "Ultra Her Şey Dahil",
        description: "Denize sıfır, iskelesi ve kum-çakıl plajı olan otel. Belek merkezine yaklaşık 4 km.",
        features: ["Denize sıfır", "Su parkı", "Kapalı ısıtmalı havuz", "Çocuk su parkı"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-limak-atlantis.webp", alt: "Limak Atlantis, Belek: otel binası ve havuz",
          credit: { author: "Carambol", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Limak_Atlantis_Resort_%26_Hotel_(Antalya)-2020-02-16_-07.jpg" } },
      },
      {
        name: "Papillon Ayscha", stars: 5, area: "Belek", board: "Konaklama tipi için bilgi alın",
        description: "Çam ve palmiyeler arasında, denize sıfır konumda, iskelesi olan aile oteli.",
        features: ["Denize sıfır", "Su kaydırakları", "Açık ve kapalı havuz", "Tenis kortu"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-papillon-ayscha.webp", alt: "Papillon Ayscha, Belek: ağaçlarla çevrili büyük havuz",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:PAPILLON_AYSCHA_5_(2015)_-_panoramio_(1).jpg" } },
      },
      {
        name: "Robinson Nobilis", stars: 5, area: "Belek", board: "Her Şey Dahil",
        description: "Nehir kenarında, golf sahası tesisin içinde olan otel. Plaja köprüyle geçiliyor.",
        features: ["Golf sahası", "Açık ve kapalı havuz", "Spa", "Çocuk kulübü"],
        photo: { src: "/img/photos/otel-robinson-nobilis.webp", alt: "Robinson Nobilis, Belek: havuz ve arkada otel binaları",
          credit: { author: "R-E-AL", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:2010-11-21-Belek-Hotel-6.JPG" } },
      },
      {
        name: "Susesi Luxury Resort", stars: 5, area: "Belek", board: "Ultra Her Şey Dahil",
        description: "Denize sıfır, yaklaşık 300 metre özel plajı olan otel. Oda seçenekleri arasında villa da var.",
        features: ["Denize sıfır", "Su kaydırakları", "Spa ve hamam", "Villa seçeneği"],
        types: ["aquapark", "villa"],
        photo: { src: "/img/photos/otel-susesi.webp", alt: "Susesi Luxury Resort, Belek: otel binalarının yukarıdan görünümü",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:SU_SESI_DELUXE_5(2015)_-_panoramio_(1).jpg" } },
      },
      {
        name: "Adam & Eve Hotel", stars: 5, area: "İskele Mevkii, Belek", board: "Her Şey Dahil",
        description: "Yalnızca yetişkin misafir kabul eden, denize sıfır tasarım oteli.",
        features: ["Yetişkin oteli (16+)", "Denize sıfır", "Açık ve kapalı havuz"],
        types: ["yetiskin"],
        note: "Misafir yaş sınırı rezervasyon sitelerinde 16 veya 18 olarak geçiyor, rezervasyondan önce teyit edilir.",
        photo: { src: "/img/photos/otel-adam-eve.webp", alt: "Adam & Eve Hotel, Belek: uzun havuz ve deniz manzarası",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:ROYAL_ADAM_%5E_EVE_5_(2015)_-_panoramio_(2).jpg" } },
      },
    ],
  },
  {
    id: "side",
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
        types: ["aquapark"],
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
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-ali-bey-sorgun.webp", alt: "Ali Bey Resort Sorgun: yeşil bahçe ve kırmızı çatılı otel binaları",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Alibey_Resort_Side_5_-_panoramio_(1).jpg" } },
      },
      {
        name: "Can Garden Beach", stars: 4, area: "Çolaklı, Manavgat", board: "Konaklama tipi için bilgi alın",
        description: "Side'nin batısındaki Çolaklı sahilinde, bahçe içinde deniz kenarı otel.",
        features: ["Özel plaj", "Açık havuzlar", "Fitness", "Sauna"],
      },
      {
        name: "TUI Blue Palm Garden", stars: 4, area: "Kızılağaç, Manavgat", board: "Her Şey Dahil",
        description: "Bahçeye yayılan 15 villa tipi binada 363 oda. Kendi plajı ve geniş spor alanlarıyla ailelere uygun.",
        features: ["Özel plaj", "Su kaydırakları", "Çocuk kulübü", "Tenis ve mini golf"],
        types: ["aquapark"],
        note: "Eski adı Iberotel Palm Garden.",
      },
      {
        name: "Side Bay Hotel", stars: 3, area: "Side, Manavgat", board: "Konaklama tipi için bilgi alın",
        description: "Side merkeze yaklaşık 1,5 km, plaja kısa yürüme mesafesinde bir aile oteli.",
        features: ["Plaja yürüme mesafesi", "Açık havuz", "Çocuk havuzu", "Türk hamamı ve sauna"],
      },
      {
        name: "Nomad Hotel Side", stars: 3, area: "Side Antik Kent çevresi", board: "Konaklama tipi için bilgi alın",
        description: "Antik kente ve plaja birkaç dakika yürüme mesafesinde, yalnızca yetişkin misafir kabul eden küçük otel.",
        features: ["Yetişkin oteli", "Plaja yürüme mesafesi", "Teras ve bahçe", "Restoran"],
        types: ["yetiskin"],
      },
      {
        name: "Royal Dragon Hotel", stars: 5, area: "Evrenseki, Side", board: "Ultra Her Şey Dahil",
        description: "Uzak Doğu mimarisiyle dikkat çeken, denize sıfır ve kendi kum plajı olan otel.",
        features: ["Denize sıfır", "Özel kum plaj", "Açık havuz", "Spa ve sauna"],
        photo: { src: "/img/photos/otel-royal-dragon.webp", alt: "Royal Dragon Hotel, Side: otelin tabelalı girişi",
          credit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_Royal_Dragon_Hotel_in_2015_6350.jpg" } },
      },
      {
        name: "Paloma Oceana Resort", stars: 5, area: "Kumköy, Side", board: "Ultra Her Şey Dahil",
        description: "Side'ye yaklaşık 5 km, denize sıfır ve kendi kum plajı olan otel.",
        features: ["Denize sıfır", "Özel kum plaj", "Açık ve kapalı havuz", "Spa"],
        photo: { src: "/img/photos/otel-paloma-oceana.webp", alt: "Paloma Oceana Resort, Side: havuz ve otel binası",
          credit: { author: "Elelicht", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_paloma_oceana_resort2.JPG" } },
      },
      {
        name: "Crystal Sunset Luxury Resort & Spa", stars: 5, area: "Kumköy, Side", board: "Her Şey Dahil",
        description: "Side merkeze yaklaşık 2 km. Plaja yaklaşık 400 metre yürüyüş yolu veya servisle gidiliyor.",
        features: ["Su kaydırakları", "Kapalı havuz", "Çocuk havuzu", "Plaja servis"],
        types: ["aquapark"],
        note: "Rezervasyon sitelerinde “Crystal Sunset Pearl Collection” adıyla da yer alır.",
        photo: { src: "/img/photos/otel-crystal-sunset.webp", alt: "Crystal Sunset Luxury Resort & Spa, Side: turkuaz kubbeli otel binası",
          credit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_Crystal_Sunset_in_2015_6387.jpg" } },
      },
      {
        name: "Side Star Resort", stars: 5, area: "Side", board: "Ultra Her Şey Dahil",
        description: "Yaklaşık 250 metre kum plajı olan, denize sıfır aile oteli.",
        features: ["Denize sıfır", "Su kaydırağı", "Açık ve kapalı havuz", "Hamam ve sauna"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-side-star-resort.webp", alt: "Side Star Resort, Side: şezlonglar ve otel binası",
          credit: { author: "MrPepanos", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Side_Star_Resort_-_panoramio_(5).jpg" } },
      },
      {
        name: "Side Crown Palace", stars: 5, area: "Side", board: "Ultra Her Şey Dahil",
        description: "Kendi plajı, su parkı ve çocuk kulübü olan büyük aile oteli.",
        features: ["Özel plaj", "Su parkı", "Açık ve kapalı havuz", "Çocuk kulübü"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-side-crown-palace.webp", alt: "Side Crown Palace, Side: otel binası ve tabelası",
          credit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_Crown_Palace_in_2013_3568.jpg" } },
      },
      {
        name: "İz Flower Side Beach Hotel", stars: 4, area: "Side", board: "Her Şey Dahil",
        description: "Palmiyeli havuz bahçesi ve kendi plajı olan, deniz kenarında otel.",
        features: ["Özel plaj", "Açık havuz", "Sauna ve hamam"],
        photo: { src: "/img/photos/otel-iz-flower.webp", alt: "İz Flower Side Beach Hotel, Side: havuz, palmiyeler ve otel binaları",
          credit: { author: "Elelicht", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Side_Iz_Flower_Hotel_2.JPG" } },
      },
    ],
  },
  {
    id: "kemer",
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
        types: ["aquapark", "tatil-koyu"],
        photo: { src: "/img/photos/otel-gural-tekirova.webp", alt: "Güral Premier Tekirova: gün batımında sahil, palmiye ve şezlonglar",
          credit: { author: "Saken Kenzhebayev", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:GURAL_Premier_-_panoramio.jpg" } },
      },
      {
        name: "Rixos Sungate", stars: 5, area: "Beldibi, Kemer", board: "Ultra Her Şey Dahil",
        description: "Dağ ve deniz arasında, uzun bir özel sahili ve iskeleleri olan tatil köyü. Çocuklar için ince kumlu plaj alanı ayrılmış.",
        features: ["Denize sıfır", "Özel plaj ve iskele", "Su parkı", "Spa"],
        types: ["aquapark"],
      },
      {
        name: "Rixos Premium Tekirova", stars: 5, area: "Tekirova, Kemer", board: "Konaklama tipi için bilgi alın",
        description: "Tekirova sahilinin sakin ucunda, yeşillikler içinde. Çocuk ve genç kulüpleriyle ailelere uygun.",
        features: ["Plaj", "Su parkı", "Spa", "Çocuk kulübü"],
        types: ["aquapark", "villa"],
      },
      {
        name: "Martı Myra", stars: 4, area: "Tekirova, Kemer", board: "Her Şey Dahil",
        description: "Çam ağaçlarıyla çevrili bahçe içinde, kendi plajı olan tatil oteli.",
        features: ["Özel plaj", "Su parkı", "Tenis kortları", "Mini kulüp"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-marti-myra.webp", alt: "Martı Myra, Tekirova: palmiye ve çam ağaçlı bahçede şezlonglar",
          credit: { author: "Sinan Şahin", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Mart%C4%B1_Myra_Bah%C3%A7e..._-_panoramio.jpg" } },
      },
      {
        name: "Ambassador Plaza", stars: 4, area: "Kemer merkez", board: "Her Şey Dahil",
        description: "Kemer merkezinde, sahilde kendi iskelesi ve plaj barı olan otel.",
        features: ["Plaj ve iskele", "Açık havuzlar", "Fitness", "Türk hamamı"],
      },
      {
        name: "Olympos Lodge", stars: 3, area: "Çıralı, Kemer", board: "Konaklama tipi için bilgi alın",
        description: "Çıralı sahilinin yanında, yemyeşil bir bahçe içinde küçük ve sakin otel.",
        features: ["Plaja çok yakın", "Büyük bahçe", "Sauna", "Restoran"],
      },
      {
        name: "Fame Beach Hotel", stars: 3, area: "Kemer merkez", board: "Konaklama tipi için bilgi alın",
        description: "Kemer merkezine yürüme mesafesinde, önünde kum ve çakıl karışık plajı olan otel.",
        features: ["Plaj önünde", "Mevsimlik açık havuz", "Çocuk havuzu", "Bahçe"],
      },
      {
        name: "Nirvana Dolce Vita", stars: 5, area: "Tekirova, Kemer", board: "Her Şey Dahil",
        description: "Tekirova'da kendi koyu olan, denize sıfır büyük tatil oteli.",
        features: ["Özel koy ve plaj", "Su parkı", "Açık ve kapalı havuz", "Spa", "Çocuk kulübü"],
        types: ["aquapark"],
        note: "Eski adı Amara Dolce Vita.",
        photo: { src: "/img/photos/otel-nirvana-dolce-vita.webp", alt: "Nirvana Dolce Vita, Tekirova: denizden otel binası ve plaj",
          credit: { author: "Saken Kenzhebayev", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Amara_Dolce_Vita,_07995_Tekirova-Kemer-Antalya,_Turkey_-_panoramio_(1).jpg" } },
      },
      {
        name: "Akka Antedon Hotel", stars: 5, area: "Beldibi, Kemer", board: "Her Şey Dahil",
        description: "Denize sıfır, yaklaşık 285 metre kum-çakıl plajı olan otel. Kış aylarında kapalı olabilir.",
        features: ["Denize sıfır", "Su kaydırakları", "Spa"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-akka-antedon.webp", alt: "Akka Antedon Hotel, Kemer: ağaçlar arasında kaydıraklı havuz",
          credit: { author: "edykbo", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Akka_Antedon_5_-_panoramio_(1).jpg" } },
      },
      {
        name: "İmeros Hotel", stars: 3, area: "Beldibi, Kemer", board: "Konaklama tipi için bilgi alın",
        description: "40 oda ve havuzun iki yanındaki 21 bungalovdan oluşan küçük otel.",
        features: ["Açık havuz", "Çocuk havuzu", "Bungalov seçeneği", "Restoran"],
        photo: { src: "/img/photos/otel-imeros.webp", alt: "İmeros Hotel, Kemer: havuz ve kenarında ahşap bungalovlar",
          credit: { author: "Sergey Sukhinin", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:%D0%91%D0%B0%D1%81%D1%81%D0%B5%D0%B9%D0%BD_%D0%BE%D1%82%D0%B5%D0%BB%D1%8F_%22%D0%98%D0%BC%D0%B5%D1%80%D0%BE%D1%81%22_-_panoramio.jpg" } },
      },
    ],
  },
  {
    id: "bodrum",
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
        types: ["aquapark", "tatil-koyu"],
        photo: { src: "/img/photos/otel-voyage-torba.webp", alt: "Voyage Torba, Bodrum: büyük havuz ve beyaz alçak katlı binalar",
          credit: { author: "BSRF", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Voyage_Torba_09.jpg" } },
      },
      {
        name: "Lujo Hotel Bodrum", stars: 5, area: "Güvercinlik, Bodrum", board: "Her Şey Dahil",
        description: "Kendi yarımadasına yayılan denize sıfır otel. Farklı beklentilere göre ayrılmış plaj alanları var.",
        features: ["Denize sıfır", "Özel kum plajlar", "Alakart restoranlar", "Spa"],
        types: ["villa"],
        photo: { src: "/img/photos/otel-lujo.webp", alt: "Lujo Hotel Bodrum: Güvercinlik koyunda plaj, marina ve yamaçtaki otel binaları",
          credit: { author: "Lujo Hotel", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Lujo_Hotel_in_Guvercinlik_Bay.jpg" } },
      },
      {
        name: "Blue Dreams Resort", stars: 5, area: "Torba, Bodrum", board: "Ultra Her Şey Dahil",
        description: "Yamaca kurulu, koy manzaralı otel. Denize inen özel plajı ve çocuklara yönelik etkinlikleri var.",
        features: ["Özel plaj", "Açık ve kapalı havuz", "Su parkı", "Mini kulüp"],
        types: ["aquapark", "tatil-koyu"],
        photo: { src: "/img/photos/otel-blue-dreams.webp", alt: "Blue Dreams Resort, Torba: yukarıdan koy, iskele ve havuz manzarası",
          credit: { author: "Lee Vilenski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Blue_Dreams_Resort_%26_Spa,_Bodrum,_Turkey.jpg" } },
      },
      {
        name: "DoubleTree by Hilton Bodrum Marina Vista", stars: 4, area: "Bodrum Marina", board: "Konaklama tipi için bilgi alın",
        description: "Bodrum Marina'ya bakan merkezi otel. Çarşıya ve sahil yürüyüşüne yakın olmak isteyenler için.",
        features: ["Marina manzarası", "Açık havuz", "Çocuk havuzu", "Spa"],
      },
      {
        name: "Hotel Karia Princess", stars: 4, area: "Eskiçeşme, Bodrum merkez", board: "Konaklama tipi için bilgi alın",
        description: "Myndos Kapısı'na yaklaşık 300 metre, marinaya yaklaşık 600 metre mesafede şehir oteli. Mevsimlik hizmet veriyor.",
        features: ["Merkeze yakın", "Açık havuz", "Türk hamamı", "Sauna"],
      },
      {
        name: "Bitez Garden Life Hotel & Suites", stars: 3, area: "Bitez, Bodrum", board: "Her Şey Dahil",
        description: "Bitez Plajı'na yaklaşık 5 dakika yürüme mesafesinde aile oteli. Yaz sezonunda açık.",
        features: ["3 açık havuz", "Çocuk havuzu", "Türk hamamı", "Plaja yürüme mesafesi"],
      },
      {
        name: "Tropicana Beach Hotel", stars: 3, area: "Gümbet, Bodrum", board: "Konaklama tipi için bilgi alın",
        description: "Gümbet'te, plajı yolun hemen karşısında olan aile işletmesi. Stüdyo ve apart daire seçenekleri var.",
        features: ["Plaj yolun karşısında", "Açık havuz", "Çocuk havuzu", "Apart daire seçeneği"],
      },
      {
        name: "Zeniya Bodrum Beach Resort", stars: 4, area: "Gümbet, Bodrum", board: "Konaklama tipi için bilgi alın",
        description: "Denize yaklaşık 100 metre, Bodrum merkezine yaklaşık 1 km mesafede otel.",
        features: ["Denize yakın", "Açık havuz", "Su kaydırağı", "Sauna ve hamam"],
        types: ["aquapark"],
        note: "Rezervasyon sitelerinde “Bodrum Beach Resort” adıyla da yer alır.",
        photo: { src: "/img/photos/otel-bodrum-beach.webp", alt: "Zeniya Bodrum Beach Resort, Gümbet: beyaz otel binaları",
          credit: { author: "karel291", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Bodrum,_Mu%C4%9Fla_Province,_Turkey_-_panoramio_(3).jpg" } },
      },
      {
        name: "Serpina Hotel", stars: 3, area: "Gümbet, Bodrum", board: "Oda ve Kahvaltı",
        description: "16 yaş ve üzeri misafir kabul eden, plaja kısa yürüme mesafesinde küçük otel.",
        features: ["Yetişkin oteli (16+)", "Plaja yürüme mesafesi", "Açık havuz"],
        types: ["yetiskin"],
        photo: { src: "/img/photos/otel-serpina.webp", alt: "Serpina Hotel, Gümbet: otelin yoldan görünümü ve tabelası",
          credit: { author: "Vano111ru", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Serpina_Hotel.jpg" } },
      },
    ],
  },
  {
    id: "marmaris-fethiye",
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
        types: ["yetiskin"],
        photo: { src: "/img/photos/otel-casa-de-maris.webp", alt: "Casa De Maris, Marmaris: sahilde şemsiyeler ve otel cephesi",
          credit: { author: "geoka.ru", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_Casa_De_Maris_Spa_%5E_Resort_-_panoramio.jpg" } },
      },
      {
        name: "Ölüdeniz Beach Resort by Z Hotels", area: "Ölüdeniz, Fethiye", board: "Her Şey Dahil",
        description: "Begonvilli bahçe içinde renkli, alçak katlı yapılar. Ölüdeniz sahiline yürüme mesafesinde.",
        features: ["Sahile yürüme mesafesi", "Açık ve kapalı havuz", "Türk hamamı", "Çocuk kulübü"],
        photo: { src: "/img/photos/otel-oludeniz-resort.webp", alt: "Ölüdeniz Beach Resort: begonviller ve bahçe içindeki alçak binalar",
          credit: { author: "Andrzej Szkopiński", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_oludeniz_resort_-_panoramio_(2).jpg" } },
      },
      {
        name: "Sundia by Liberty Ölüdeniz", stars: 4, area: "Belcekız, Ölüdeniz, Fethiye", board: "Her Şey Dahil",
        description: "Belcekız sahiline yaklaşık 150 metre mesafede aile oteli.",
        features: ["Sahile yakın (yaklaşık 150 m)", "Açık havuzlar", "Çocuk kulübü", "Spa"],
      },
      {
        name: "Elite World Marmaris", stars: 4, area: "İçmeler, Marmaris", board: "Her Şey Dahil",
        description: "İçmeler sahiline yakın, 16 yaş ve üzeri misafir kabul eden yetişkin oteli.",
        features: ["Yetişkin oteli (16+)", "Özel plaj", "Açık havuz", "Spa"],
        types: ["yetiskin"],
      },
      {
        name: "Karbel Sun Hotel", stars: 3, area: "Ölüdeniz, Fethiye", board: "Konaklama tipi için bilgi alın",
        description: "Ölüdeniz sahiline yaklaşık beş dakika yürüme mesafesinde, bahçeli küçük otel.",
        features: ["Sahile yürüme mesafesi", "Mevsimlik açık havuz", "Bahçe", "Havuz barı"],
      },
      {
        name: "Marmaris Beach Hotel", stars: 3, area: "Siteler, Marmaris", board: "Konaklama tipi için bilgi alın",
        description: "Uzunyalı sahilinde, plajın hemen önünde. Odalar deniz veya havuz manzaralı.",
        features: ["Plaj önünde", "Açık havuz", "Misafirlere ayrılmış plaj alanı"],
      },
      {
        name: "Turunç Hotel", stars: 5, area: "Turunç, Marmaris", board: "Her Şey Dahil",
        description: "Turunç koyunda, denize sıfır ve kendi plajı olan aile oteli. Marmaris merkeze yaklaşık 20 km.",
        features: ["Denize sıfır", "Özel plaj", "Su kaydırakları"],
        types: ["aquapark"],
        note: "Rezervasyon sitelerinde “Turunç Resort” adıyla da yer alır.",
        photo: { src: "/img/photos/otel-turunc.webp", alt: "Turunç Hotel, Marmaris: denizden otel ve plaj",
          credit: { author: "Krzysztof Gabrylewsk…", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_turunc_-_panoramio.jpg" } },
      },
    ],
  },
  {
    id: "kusadasi",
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
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-richmond-ephesus.webp", alt: "Richmond Ephesus Resort, Pamucak: palmiyeli bahçe ve otel binası",
          credit: { author: "Dguendel", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Ephesus_Strand,_Hotel_Richmond_Ephesus_Resort.jpg" } },
      },
      {
        name: "Ephesia Holiday Beach Club", stars: 4, area: "Kuşadası", board: "Konaklama tipi için bilgi alın",
        description: "Kendi kum plajı ve kaydıraklı havuzları olan geniş tatil tesisi. Çocuklu ailelere uygun.",
        features: ["Özel kum plaj", "Su kaydırakları", "Çocuk kulübü", "Spa"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-ephesia.webp", alt: "Ephesia Holiday Beach Club, Kuşadası (2005)",
          credit: { author: "Yurij", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Ephesia_Holiday_Beach_Club_in_2005.jpg" } },
      },
      {
        name: "Faustina Hotel & Spa", stars: 4, area: "Kuşadası (Dilek Yarımadası yönü)", board: "Konaklama tipi için bilgi alın",
        description: "Dilek Yarımadası Milli Parkı ve Zeus Mağarası'na yakın deniz kenarı oteli.",
        features: ["Deniz kenarı", "Açık havuz", "Sauna", "Fitness"],
      },
      {
        name: "Atlantique Holiday Club", stars: 3, area: "Long Beach, Kuşadası", board: "Her Şey Dahil",
        description: "Long Beach sahilinde, su parkı olan aile oteli.",
        features: ["Plaja yakın", "Su parkı", "Çocuk havuzu", "Türk hamamı"],
        types: ["aquapark"],
      },
      {
        name: "Rest & More by Dedeman Kuşadası Marina", stars: 3, area: "Atatürk Bulvarı, Kuşadası", board: "Konaklama tipi için bilgi alın",
        description: "Yat limanının karşısında şehir oteli. Marina ve sahil yürüme mesafesinde.",
        features: ["Marina karşısı", "Mevsimlik açık havuz", "Bahçe ve bar"],
      },
      {
        name: "Sealight Resort Hotel", stars: 5, area: "Yavansu, Kuşadası", board: "Ultra Her Şey Dahil",
        description: "Kadınlar Denizi'ne yakın, 465 odalı büyük tatil oteli.",
        features: ["Plaja yakın", "Su parkı", "Açık ve kapalı havuz", "Sauna"],
        types: ["aquapark"],
        photo: { src: "/img/photos/otel-sealight.webp", alt: "Sealight Resort Hotel, Kuşadası: gece ışıklandırılmış otel ve havuzlar",
          credit: { author: "Roy Egloff", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:TR.AY.Kusadasi_Sealight_Hotel_32_3x2-R_5K.jpg" } },
      },
      {
        name: "TUI Blue Ephesus", stars: 5, area: "Pamucak, Selçuk", board: "Her Şey Dahil",
        description: "Efes Antik Kenti'ne yaklaşık 5 km, denize sıfır tatil köyü. Aqua Fantasy su parkına giriş misafirlere ücretsiz.",
        features: ["Denize sıfır", "Aqua Fantasy su parkı", "Çocuk kulübü", "Spa"],
        types: ["aquapark", "tatil-koyu"],
        note: "Eski adı Aqua Fantasy Aquapark Hotel & Spa.",
        photo: { src: "/img/photos/otel-tui-ephesus.webp", alt: "TUI Blue Ephesus (Aqua Fantasy), Selçuk: havuz ve çevresindeki otel binaları",
          credit: { author: "Helfmann", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Hotel_%22Aqua_Fantasy%22_in_Kusadasi_-_panoramio.jpg" } },
      },
      {
        name: "Efe Boutique Hotel", stars: 3, area: "Güvercinada Caddesi, Kuşadası", board: "Oda ve Kahvaltı",
        description: "Güvercinada yolunda, sahil kenarında ve merkeze yakın butik otel. Havuzu yok.",
        features: ["Deniz manzaralı odalar", "Balkon", "Restoran"],
        photo: { src: "/img/photos/otel-efe.webp", alt: "Efe Boutique Hotel, Kuşadası: sahil yolundaki otel binası",
          credit: { author: "Zeynel Cebeci", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Efe_Boutique_Hotel,_Ku%C5%9Fadas%C4%B1.jpg" } },
      },
    ],
  },
  {
    id: "cesme",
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
        name: "Swissôtel Resort & Spa Çeşme", area: "Ilıca, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Ilıca sahilinde, kendi kum plajı olan büyük otel. Çeşme merkeze yaklaşık 3 km.",
        features: ["Denize sıfır", "Kum plaj", "Spa", "Havuz"],
        note: "Eski adı Sheraton Çeşme. Fotoğraf Sheraton dönemine aittir.",
        photo: { src: "/img/photos/otel-sheraton-cesme.webp", alt: "Swissôtel Çeşme (eski Sheraton): palmiyeler arkasında otel binası",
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
      {
        name: "La Quinta by Wyndham Çeşme", stars: 4, area: "Üniversite Mahallesi, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Çeşme merkeze yaklaşık 5 km, havuzlu modern otel.",
        features: ["Açık havuz", "Çocuk havuzu", "Fitness"],
      },
      {
        name: "Ramada by Wyndham Çeşme", stars: 3, area: "Dalyan, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Dalyan tarafında, bazı odaları deniz veya bahçe manzaralı otel.",
        features: ["Açık havuz", "Restoran", "Toplantı salonları"],
      },
      {
        name: "Kalinda Inn Ilıca", stars: 3, area: "Ilıca, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Ilıca Plajı'na yaklaşık 50 metre mesafede 48 odalı küçük otel. Havuzu yok, deniz hemen yanında.",
        features: ["Plaja çok yakın", "Sauna", "Restoran"],
      },
      {
        name: "Ilıca Hotel Spa & Wellness Thermal Resort", stars: 5, area: "Ilıca, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Kendi kum plajı ve termal havuzu olan büyük sahil oteli. Kapalı termal havuz yaz aylarında kapalı olabiliyor.",
        features: ["Termal havuz", "Kum plaj", "Açık ve kapalı havuz", "Spa"],
        types: ["termal"],
      },
      {
        name: "Boyalık Beach Hotel & Spa Thermal Resort", stars: 5, area: "Boyalık, Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Denize sıfır, yaklaşık 120 metrelik ince kumlu plajı ve iskelesi olan otel. Açık ve kapalı termal havuzu var.",
        features: ["Termal havuz", "Denize sıfır", "İnce kum plaj", "Spa ve Türk hamamı"],
        types: ["termal"],
      },
      {
        name: "Design Plus Seya Beach Hotel", stars: 5, area: "Çark Plajı, Alaçatı", board: "Konaklama tipi için bilgi alın",
        description: "Alaçatı'da Çark Plajı'nda, denize sıfır ve kendi plajı olan 190 odalı otel.",
        features: ["Denize sıfır", "Özel plaj", "Açık havuz", "Spa ve hamam"],
        photo: { src: "/img/photos/otel-seya-beach.webp", alt: "Design Plus Seya Beach Hotel, Alaçatı: kum plaj ve otel binası",
          credit: { author: "35_egeturk", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:S%C3%BCzer_Sun_Dreams_Beach_8_-_panoramio.jpg" } },
      },
      {
        name: "Pırıl Hotel Thermal & Beauty Spa", stars: 5, area: "Çeşme", board: "Konaklama tipi için bilgi alın",
        description: "Açık ve kapalı termal havuzları olan şehir oteli. Kapalı termal havuza çocuklar alınmıyor.",
        features: ["Termal havuz", "Açık havuz", "Spa ve hamam"],
        types: ["termal"],
        photo: { src: "/img/photos/otel-piril.webp", alt: "Pırıl Hotel, Çeşme: otel binaları arasında havuz",
          credit: { author: "BSRF", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:P%C4%B1r%C4%B1l_Hotel_01.jpg" } },
      },
      {
        name: "Babaylon Hotel", stars: 4, area: "Çiftlikköy, Çeşme", board: "Her Şey Dahil",
        description: "Çiftlikköy'de, yaklaşık 150 metre özel plajı ve iskelesi olan otel.",
        features: ["Özel plaj", "Açık havuz", "Altınkum Plajı'na yakın"],
        photo: { src: "/img/photos/otel-babaylon.webp", alt: "Babaylon Hotel, Çeşme: iskele, plaj ve tepede otel binası",
          credit: { author: "Nihat1988", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:HOTEL_BABAYLON_*_*_*_*_(Cesme_Ciftlikk%C3%B6y)_-_panoramio.jpg" } },
      },
    ],
  },
  {
    id: "kapadokya",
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
      {
        name: "Perissia Hotel & Convention Center", stars: 5, area: "Ürgüp, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Geniş arazi üzerinde büyük otel ve kongre merkezi. Kalabalık gruplar ve toplantılar için uygun.",
        features: ["Büyük gruplara uygun", "Kongre salonları", "Restoran ve bar", "Çocuk oyun alanı"],
      },
      {
        name: "Burcu Kaya Hotel", stars: 4, area: "Ortahisar, Ürgüp", board: "Konaklama tipi için bilgi alın",
        description: "Ortahisar tarafında, bahçe içinde 82 odalı otel. Havuzu yaz sezonunda açık.",
        features: ["Mevsimlik açık havuz", "Çocuk havuzu", "Bahçe", "2 restoran"],
      },
      {
        name: "Suhan Cappadocia Hotel & Spa", stars: 4, area: "Avanos, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Yaklaşık 450 odalı büyük tesis. Tur grupları ve ailelerin rahatça konaklayabileceği genişlikte.",
        features: ["Açık ve kapalı havuz", "Spa ve Türk hamamı", "Çocuk havuzu", "Restoran"],
      },
      {
        name: "Royal Stone Houses", stars: 3, area: "Göreme, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Göreme merkezine yaklaşık beş dakika yürüme mesafesinde küçük taş otel.",
        features: ["Taş mimari", "Teras", "Bahçe", "Merkeze yürüme mesafesi"],
      },
      {
        name: "Alp Hotel Cappadocia", stars: 3, area: "Avanos, Nevşehir", board: "Konaklama tipi için bilgi alın",
        description: "Avanos merkezine yaklaşık 1,5 km mesafede, havuzlu ve bahçeli otel.",
        features: ["Açık havuz", "Çocuk havuzu", "Bahçe", "Restoran ve bar"],
      },
      {
        name: "Roza Resort Thermal Hotel", stars: 4, area: "Kozaklı, Nevşehir", board: "Yarım Pansiyon",
        description: "Kaplıcalarıyla bilinen Kozaklı'da termal otel. Kadın ve erkek için ayrı termal havuzları bulunuyor.",
        features: ["Termal havuz", "Ayrı kadın ve erkek havuzu", "Çocuk havuzu", "Aile banyosu"],
        types: ["termal"],
      },
      {
        name: "Dere Suites Cappadocia", area: "Ürgüp", board: "Oda ve Kahvaltı",
        description: "Tarihi taş konakta, her odası farklı döşenmiş butik otel.",
        features: ["Kaya odalar", "Teras", "Kahvaltı dahil"],
        photo: { src: "/img/photos/otel-dere-suites.webp", alt: "Dere Suites Cappadocia, Ürgüp: taş konağın kemerli giriş kapısı",
          credit: { author: "Dere Suites", license: "CC BY 4.0", url: "https://commons.wikimedia.org/wiki/File:Dere_Suites_Cappadocia_6.jpg" } },
      },
      {
        name: "Sacred House", area: "Ürgüp", board: "Oda ve Kahvaltı",
        description: "Yaklaşık 250 yıllık Rum konağında, antika eşyalarla döşenmiş butik otel.",
        features: ["Kapalı havuz", "Spa ve sauna", "Taş odalar"],
        photo: { src: "/img/photos/otel-sacred-house.webp", alt: "Sacred House, Ürgüp: taş avlu ve merdivenler",
          credit: { author: "Dosseman", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:%C3%9Crg%C3%BCp_Sacred_House_hotel_1607.jpg" } },
      },
      {
        name: "Taka Ev Cave House", area: "Uçhisar", board: "Oda ve Kahvaltı",
        description: "Uçhisar Kalesi'ne yakın, vadi manzaralı küçük kaya oteli.",
        features: ["Kaya odalar", "Teras", "Jakuzili oda seçeneği"],
        photo: { src: "/img/photos/otel-taka-ev.webp", alt: "Taka Ev, Uçhisar: otelin terası ve kaya evler",
          credit: { author: "prilfish", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Taka_Ev_hotel_terrace.jpg" } },
      },
      {
        name: "Akuzun Hotel", area: "Ürgüp", board: "Oda ve Kahvaltı",
        description: "Ürgüp merkezinde, çarşıya yürüyerek ulaşılan taş bina.",
        features: ["Merkezi konum", "Teras", "Restoran"],
        photo: { src: "/img/photos/otel-akuzun.webp", alt: "Akuzun Hotel, Ürgüp: taş otel binası ve tabelası",
          credit: { author: "János Korom Dr.", license: "CC BY-SA 2.0", url: "https://commons.wikimedia.org/wiki/File:%C3%9Crg%C3%BCp_420DSC_0089_(48031204923).jpg" } },
      },
    ],
  },
  {
    id: "istanbul",
    title: "İstanbul Otelleri",
    intro: "İki kıtanın buluştuğu şehir: Sultanahmet'in tarihi, Taksim'in hareketi ve Boğaz'ın manzarası. Kısa şehir kaçamağı için de, uzun bir gezi için de her bütçeye uygun otel var.",
    highlights: [
      { title: "Ayasofya ve Sultanahmet Camii", text: "Tarihi yarımadanın kalbi." },
      { title: "Topkapı Sarayı", text: "Osmanlı sarayı ve Boğaz manzarası." },
      { title: "Kapalıçarşı", text: "Yüzyıllık çarşıda alışveriş." },
      { title: "Boğaz turu", text: "İstanbul'u denizden görmek için." },
    ],
    hotels: [
      {
        name: "The Marmara Taksim", stars: 5, area: "Taksim Meydanı, Beyoğlu", board: "Konaklama tipi için bilgi alın",
        description: "Taksim Meydanı'nda, metroya ve İstiklal Caddesi'ne birkaç adım mesafede köklü bir otel.",
        features: ["Meydanda", "Mevsimlik açık havuz", "Türk hamamı ve sauna", "Fitness"],
        photo: { src: "/img/photos/otel-marmara-taksim.webp", alt: "The Marmara Taksim oteli, Taksim Meydanı",
          credit: { author: "qwesy qwesy", license: "CC BY 3.0", url: "https://commons.wikimedia.org/wiki/File:Taksim_-_panoramio_(6).jpg" } },
      },
      {
        name: "Eresin Hotels Topkapı", stars: 5, area: "Millet Caddesi, Fatih", board: "Konaklama tipi için bilgi alın",
        description: "Tarihi surlara yakın, Millet Caddesi üzerinde büyük şehir oteli.",
        features: ["Kapalı havuz", "Çocuk havuzu", "Spa", "Sauna"],
      },
      {
        name: "Armada Istanbul Old City Hotel", stars: 4, area: "Ahırkapı, Sultanahmet", board: "Konaklama tipi için bilgi alın",
        description: "Ayasofya'ya yaklaşık 10 dakika yürüme mesafesinde. Çatı terasından Sultanahmet ve Marmara Denizi görünüyor.",
        features: ["Teras restoran", "Tarihi yarımada manzarası", "Sultanahmet'e yürüme mesafesi"],
      },
      {
        name: "Kalyon Hotel Istanbul", stars: 4, area: "Sahil yolu, Sultanahmet", board: "Konaklama tipi için bilgi alın",
        description: "Marmara sahilinde, Sultanahmet Meydanı'na yürüme mesafesinde. Deniz veya eski şehir manzaralı odaları var.",
        features: ["Deniz manzaralı oda seçeneği", "Teras ve bahçe", "Restoran"],
      },
      {
        name: "Hampton by Hilton Istanbul Old City", stars: 3, area: "Aksaray, Fatih", board: "Oda ve Kahvaltı",
        description: "Tramvay ve metroya yakın 73 odalı şehir oteli. Kapalıçarşı yürüyerek yaklaşık 18 dakika.",
        features: ["Toplu taşımaya yakın", "Fitness", "Restoran"],
      },
      {
        name: "Taksim Star Hotel", stars: 3, area: "Sıraselviler, Beyoğlu", board: "Konaklama tipi için bilgi alın",
        description: "Sıraselviler Caddesi'nde, Taksim Meydanı'na ve İstiklal Caddesi'ne yürüme mesafesinde.",
        features: ["Taksim'e yürüme mesafesi", "Restoran ve bar", "24 saat resepsiyon"],
      },
      {
        name: "CVK Park Bosphorus Hotel", stars: 5, area: "Gümüşsuyu, Taksim", board: "Konaklama tipi için bilgi alın",
        description: "Taksim Meydanı'na birkaç dakika yürüme mesafesinde, 450 odalı büyük şehir oteli.",
        features: ["Taksim'e yakın", "Boğaz manzaralı oda seçeneği", "Kapalı havuz", "Spa"],
        photo: { src: "/img/photos/otel-cvk-park.webp", alt: "CVK Park Bosphorus Hotel, Taksim: otelin girişi ve binası",
          credit: { author: "Basak", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:CVK_Park_Bosphorus_Hotel,_2022.jpg" } },
      },
      {
        name: "The Peninsula Istanbul", stars: 5, area: "Galataport, Karaköy", board: "Konaklama tipi için bilgi alın",
        description: "Karaköy sahilinde, tarihi yolcu salonunu da içine alan 177 odalı lüks otel.",
        features: ["Boğaz kıyısında", "Havuz", "Spa", "Restoran"],
        photo: { src: "/img/photos/otel-peninsula.webp", alt: "The Peninsula Istanbul, Karaköy: denizden otel binaları",
          credit: { author: "Antoloji", license: "CC0", url: "https://commons.wikimedia.org/wiki/File:The_Peninsula_Istanbul.jpg" } },
      },
      {
        name: "The Marmara Pera", stars: 4, area: "Tepebaşı, Beyoğlu", board: "Konaklama tipi için bilgi alın",
        description: "İstiklal Caddesi'ne birkaç adım, çatısında havuzu ve restoranı olan şehir oteli.",
        features: ["Çatı havuzu (sezonluk)", "İstiklal Caddesi'ne yakın", "Restoran"],
        photo: { src: "/img/photos/otel-marmara-pera.webp", alt: "The Marmara Pera, Beyoğlu: yüksek otel binası",
          credit: { author: "Chapultepec", license: "Public domain", url: "https://commons.wikimedia.org/wiki/File:The_Marmara_Pera_Hotel_Istanbul.jpg" } },
      },
      {
        name: "Holiday Inn Istanbul Old City", stars: 4, area: "Vezneciler, Fatih", board: "Konaklama tipi için bilgi alın",
        description: "Kapalıçarşı'ya yürüme mesafesinde, tramvay ve metroya yakın otel.",
        features: ["Kapalıçarşı'ya yakın", "Spa ve hamam", "Restoran"],
        photo: { src: "/img/photos/otel-holiday-inn-old-city.webp", alt: "Holiday Inn Istanbul Old City, Fatih: köşedeki otel binası",
          credit: { author: "BabelStone", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Holiday_Inn_Istanbul_Old_City.jpg" } },
      },
      {
        name: "ibis Istanbul West", stars: 3, area: "Halkalı, Küçükçekmece", board: "Konaklama tipi için bilgi alın",
        description: "Basın Ekspres yoluna yakın, 96 odalı sade ve ekonomik şehir oteli.",
        features: ["Ücretsiz otopark", "Restoran", "24 saat resepsiyon"],
        photo: { src: "/img/photos/otel-ibis-west.webp", alt: "ibis Istanbul West, Küçükçekmece: otelin ön cephesi",
          credit: { author: "Medelam", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:Ibis_Istanbul_West_(2025).jpg" } },
      },
    ],
  },
  {
    id: "karadeniz",
    title: "Karadeniz Otelleri",
    intro: "Yemyeşil yaylalar, sisli dağlar ve Uzungöl. Trabzon'dan Rize'ye ve Ayder'e uzanan bölge, yaz sıcağından kaçıp doğayla baş başa kalmak isteyenler için.",
    highlights: [
      { title: "Uzungöl", text: "Dağların arasında göl ve ahşap evler." },
      { title: "Sümela Manastırı", text: "Kayalıklara kurulu tarihi manastır." },
      { title: "Ayder Yaylası", text: "Şelale, kaplıca ve yayla havası." },
      { title: "Boztepe", text: "Trabzon'a ve denize tepeden bakış." },
    ],
    hotels: [
      {
        name: "Radisson Blu Hotel Trabzon", stars: 5, area: "Boztepe, Trabzon", board: "Konaklama tipi için bilgi alın",
        description: "Boztepe'de, şehre ve Karadeniz'e yüksekten bakan otel. Deniz manzaralı oda seçeneği var.",
        features: ["Deniz manzaralı oda seçeneği", "Kapalı havuz", "Spa ve Türk hamamı", "Fitness"],
      },
      {
        name: "Ramada Plaza by Wyndham Rize", stars: 5, area: "Engindere, Rize merkez", board: "Konaklama tipi için bilgi alın",
        description: "Rize merkezinde, Karadeniz manzaralı otel. Yayla gezileri için şehirde konaklamak isteyenlere uygun.",
        features: ["Kapalı havuz", "Çocuk havuzu", "Spa ve Türk hamamı", "Fitness"],
      },
      {
        name: "Royal Uzungöl Hotel & Spa", stars: 4, area: "Uzungöl, Çaykara", board: "Konaklama tipi için bilgi alın",
        description: "Uzungöl'e yaklaşık 1 km mesafede, dağların arasında otel.",
        features: ["Göle yürüme mesafesi", "Kapalı havuz", "Türk hamamı", "Sauna"],
      },
      {
        name: "Usta Park Hotel", stars: 4, area: "İskenderpaşa, Trabzon merkez", board: "Konaklama tipi için bilgi alın",
        description: "Trabzon Meydan Parkı'na birkaç dakika yürüme mesafesinde şehir oteli.",
        features: ["Meydana yürüme mesafesi", "Spa", "Fitness", "Restoran"],
      },
      {
        name: "Ayder Doğa Resort", stars: 3, area: "Ayder Yaylası, Çamlıhemşin", board: "Konaklama tipi için bilgi alın",
        description: "Ayder'de, Gelintülü Şelalesi'nin karşısında 40 odalı yayla oteli.",
        features: ["Şelale manzarası", "Manzaralı restoran", "Seyir terası", "Sauna"],
      },
      {
        name: "Horon Hotel", stars: 3, area: "İskenderpaşa, Trabzon merkez", board: "Konaklama tipi için bilgi alın",
        description: "Trabzon Meydan Parkı'na yaklaşık 200 metre mesafede sade şehir oteli.",
        features: ["Meydana yürüme mesafesi", "Türk mutfağı restoranı"],
      },
      {
        name: "Ridos Thermal Hotel & Spa", stars: 4, area: "Ilıcaköy, İkizdere, Rize", board: "Konaklama tipi için bilgi alın",
        description: "İkizdere vadisinde, dağların arasında termal otel. Kadınlara özel kapalı termal havuzu da var.",
        features: ["Termal havuz", "Aile banyosu", "Türk hamamı", "Fitness"],
        types: ["termal"],
      },
    ],
  },
  {
    id: "mardin",
    title: "Mardin Otelleri",
    intro: "Taş konakları, dar sokakları ve Mezopotamya ovasına açılan manzarasıyla Mardin. Eski şehirde konak havası da, yeni şehirde havuzlu büyük oteller de var; Midyat ayrı bir güzellik.",
    highlights: [
      { title: "Eski Mardin sokakları", text: "Taş evler, abbaralar ve çarşı." },
      { title: "Deyrulzafaran Manastırı", text: "Süryani mirasının önemli yapısı." },
      { title: "Kasımiye Medresesi", text: "Avlulu medrese ve ova manzarası." },
      { title: "Midyat", text: "Telkâri ustaları ve taş konaklar." },
    ],
    hotels: [
      {
        name: "Hilton Garden Inn Mardin", stars: 5, area: "Yenişehir, Artuklu", board: "Konaklama tipi için bilgi alın",
        description: "Yeni şehirde, alışveriş merkezine yürüme mesafesinde. Kasımiye Medresesi'ne yaklaşık 1 km.",
        features: ["Kapalı havuz", "Spa", "Restoran", "Ücretsiz otopark"],
      },
      {
        name: "Ramada Plaza by Wyndham Mardin", stars: 5, area: "Yalım, Artuklu", board: "Konaklama tipi için bilgi alın",
        description: "Şehrin girişinde, geniş havuz alanı olan büyük otel.",
        features: ["Açık ve kapalı havuz", "Çocuk havuzu", "Spa ve Türk hamamı", "Çocuk parkı"],
      },
      {
        name: "Yay Grand Hotel", stars: 4, area: "Yenişehir, Artuklu", board: "Konaklama tipi için bilgi alın",
        description: "Diyarbakır yolu üzerinde 288 odalı büyük otel. Aileler ve tur grupları için uygun.",
        features: ["Açık ve kapalı havuz", "Çocuk havuzları", "Spa", "Otopark"],
      },
      {
        name: "Ramada Encore by Wyndham Midyat", stars: 4, area: "Midyat", board: "Konaklama tipi için bilgi alın",
        description: "Eski Midyat'ı gezmek isteyenler için 47 odalı otel.",
        features: ["Isıtmalı kapalı havuz", "Türk hamamı ve sauna", "Çatı terası", "Fitness"],
      },
      {
        name: "Fairouz Konak Otel", stars: 3, area: "Gül Mahallesi, Eski Mardin", board: "Oda ve Kahvaltı",
        description: "Eski şehirde 16 odalı konak otel. Mardin Müzesi, Ulu Cami ve Zinciriye Medresesi çevresinde.",
        features: ["Konak otel", "Eski şehrin içinde", "Teras ve bahçe"],
      },
      {
        name: "The Green Park Mardin", stars: 3, area: "Savurkapı, Artuklu", board: "Konaklama tipi için bilgi alın",
        description: "Şehir merkezine yakın, bahçesi ve yazın açılan havuzu olan otel.",
        features: ["Mevsimlik açık havuz", "Bahçe", "Ücretsiz otopark"],
      },
      {
        name: "Kasr-ı Nehroz", area: "Midyat, Mardin", board: "Oda ve Kahvaltı",
        description: "Midyat'ın tarihi taş evlerinde, Gümüşçüler Çarşısı'na yakın 29 odalı konak otel.",
        features: ["Tarihi taş yapı", "Avlu", "Restoran"],
        photo: { src: "/img/photos/otel-kasri-nehroz.webp", alt: "Kasr-ı Nehroz, Midyat: masaların olduğu taş avlu",
          credit: { author: "Radosław Botev", license: "CC BY 3.0 pl", url: "https://commons.wikimedia.org/wiki/File:Kasr-%C4%B1_Nehroz_Hotel_in_Midyat.jpg" } },
      },
    ],
  },
  {
    id: "sapanca",
    title: "Sapanca Bungalovları",
    kind: "bungalov",
    intro: "Göl kıyısı, orman içi, havuzlu ve jakuzili bungalovlarıyla Sapanca. Hafta sonu kaçamağı, balayı ve aile tatili için sakin bir seçenek; İstanbul ve Ankara'dan ulaşımı da kolay.",
    highlights: [
      { title: "Sapanca Gölü", text: "Kıyıda yürüyüş, deniz bisikleti ve gün batımı." },
      { title: "Kırkpınar", text: "Göl kenarında kafeler ve bisiklet yolu." },
      { title: "Maşukiye", text: "Dere kenarında alabalık ve kahvaltı yerleri." },
      { title: "Kartepe", text: "Kışın kayak, yazın orman yürüyüşü." },
    ],
    hotels: [
      {
        name: "Loca Sapanca Bungalov", area: "Şükriye Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Sapanca merkeze yaklaşık 4,5 km, orman içinde bungalovlar. Son 500 metre taş yoldur.",
        features: ["Eve özel açık havuz", "Kapalı jakuzi", "Taş şömine", "Loft yatak katı"],
      },
      {
        name: "Sapanca Eres Bungalow", area: "Şükriye Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "İki katlı, 2 oda 1 salon bungalov. Kalabalık aileler için uygun.",
        features: ["Isıtmalı havuz", "Jakuzi", "Tam donanımlı mutfak", "Müstakil bahçe ve barbekü"],
      },
      {
        name: "Mayan Bungalows", area: "Akçay Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Sapanca merkeze yaklaşık 4 km, geniş bahçeli küçük bungalov tesisi. Jakuzi her evde yoktur, ev seçerken bize sorun.",
        features: ["Isıtmalı havuz", "Şömine", "Mutfak", "Bahçe ve teras"],
      },
      {
        name: "Club Armada Bungalov", area: "Uzunkum Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Sapanca Gölü'ne arabayla birkaç dakika mesafede, havuzlu bungalovlar.",
        features: ["Açık havuz", "Jakuzi", "Barbekü", "Bahçe ve piknik alanı"],
      },
      {
        name: "Woodlodge Country Sapanca", area: "Göl Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Her evin kendi havuzu olan ahşap bungalovlar. Havuz ısıtması yaz aylarında kapalıdır.",
        features: ["Eve özel havuz", "Balkon", "Mutfak", "Yerden ısıtma"],
      },
      {
        name: "Sunday Bungalow Resort", area: "Rüstempaşa Mahallesi, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Göl kıyısında 8 bungalov ve 16 küçük evden oluşan tesis. Sapanca Meydanı'na yaklaşık 800 metre.",
        features: ["Göl kıyısı", "Restoran", "Açık alan sporları", "Mini sinema"],
      },
      {
        name: "MSC Bungalov Sapanca", area: "Kırkpınar yönü, Sapanca", board: "Konaklama tipi için bilgi alın",
        description: "Göle ve Kırkpınar istasyonuna birkaç dakika yürüme mesafesinde. 4 yetişkin ve 2 çocuğa kadar konaklama.",
        features: ["Açık havuz", "Jakuzili veranda", "Şömine", "Mutfak ve özel bahçe"],
      },
    ],
  },
];

/** Sitede gösterilen oteller: yalnızca kendi fotoğrafı olanlar. */
const hotelRegions = allRegions.map((r) => ({ ...r, hotels: r.hotels.filter((h) => h.photo) }));

export const getHotelRegion = (id: string) => hotelRegions.find((r) => r.id === id);

/** Bir tatil seçeneğine uyan oteller, bölge bölge (oteli olmayan bölge gelmez). */
export const getHotelsByType = (type: HotelTypeId) =>
  hotelRegions
    .map((r) => ({ id: r.id, label: r.title, hotels: r.hotels.filter((h) => (type === "deluxe" ? h.stars === 5 : h.types?.includes(type))) }))
    .filter((g) => g.hotels.length > 0);
