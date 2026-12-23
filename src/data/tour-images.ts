import type { CategoryId } from "./tours";

export interface Photo { src: string; alt: string; /** Liste kartında kapak olarak gösterilecek (daha uzaktan çekilmiş) görsel yolu; yoksa src. */ card?: string; /** Kesilmeden, kenar boşluğuyla küçük gösterilir (kesik/beyaz zeminli araç görselleri). */ contain?: boolean; /** Kırpma konumu (object-position). */ position?: string; /** Açık lisanslı fotoğrafın kaynağı (galerinin altında gösterilir). */ credit?: { author: string; license: string; url: string }; /** Sayfa üst alanında yalnızca sağ yarıyı kaplar (yüksek konu kesilmesin). */ half?: boolean }

const p = (name: string, alt: string, contain = false, card?: string): Photo => ({ src: `/img/photos/${name}.webp`, alt, ...(contain ? { contain } : {}), ...(card ? { card: `/img/photos/${card}.webp` } : {}) });

export const photos = {
  mardin: p("mardin", "Gün batimında Mardin'in taş evleri, kubbeler ve minareler"),
  bodrum: p("bodrum", "Bodrum Kalesi ve marina manzarası"),
  pamukkale: p("pamukkale", "Pamukkale travertenleri ve turkuaz havuzlar"),
  uzungol: p("uzungol", "Uzungöl, sisli dağlar ve göl yansıması"),
  antalya: p("antalya", "Antalya Kaleiçi ve eski liman"),
  izmir: p("izmir", "İzmir Kordon, Saat Kulesi ve gün batimı"),
  kapadokya: p("kapadokya", "Kapadokya'da peri bacaları ve gökyüzünde balonlar"),
  istanbul: p("istanbul", "İstanbul Boğazı, Ortaköy Camii ve vapur"),
  amasra: p("sa2-amasra-kale", "Amasra Kalesi, turkuaz koy ve renkli kıyı evleri"),
  canakkale: p("bc2-sehitler-abidesi", "Gün batımında Çanakkale Şehitler Abidesi, Türk bayrağı ve Boğaz"),
  /** Kamu malı fotoğraf (ABD Hava Kuvvetleri, "Aviano snowboarder", Wikimedia Commons) */
  kayak: p("kayak-snowboard-gunes", "Güneşli mavi gökyüzünde karlı dağlar önünde atlayış yapan snowboardcu"),
};

/** Tura özel fotoğraflar (ilki kapak). Burada olmayan turlar kategori görseline, o da yoksa çizime düşer. */
const bySlug: Record<string, Photo[]> = {
  "kapadokya-balon-ucakli-3-gece": [photos.kapadokya],
  "dogu-karadeniz-yaylalar-ucakli": [photos.uzungol],
  "gap-mardin-sanliurfa-nemrut-ucakli": [photos.mardin],
  "ege-efes-pamukkale-otobus": [photos.pamukkale, photos.izmir],
  "bodrum-datca-mavi-yolculuk": [photos.bodrum],
  "antalya-kaleici-aspendos-ucakli": [photos.antalya],
  "istanbul-bogaz-tarihi-yarimada": [photos.istanbul],
  "konya-mevlana-turu": [
    p("konya-mevlana-kapak", "Mevlana Müzesi önünde sema töreni, Konya"),
  ],
  "nevsehir-kalkisli-safranbolu-amasra-turu": [
    p("nevsehir-safranbolu-kapak", "Gün batımında Safranbolu’nun kırmızı kiremitli tarihî konakları"),
  ],
  "cukurova-cikisli-sharm-el-sheikh-kahire-turu": [
    p("sharm-kahire-kapak", "Kızıldeniz’de mercan resifleri arasında şnorkelle yüzen tatilci, arkada Sina dağları"),
  ],
  "cukurova-cikisli-sharm-el-sheikh-kahire-ramazan-bayrami-turu": [
    p("sharm-ramazan-kapak", "Kızıldeniz’de turuncu mercan balıkları ve renkli resifler arasında dalış yapan iki dalgıç"),
  ],
  "cukurova-cikisli-vizesiz-balkan-turu": [
    p("balkanlar-mostar", "Gün batımında Mostar Köprüsü, Neretva Nehri ve taş evler, Bosna-Hersek"),
    { ...p("balkan-ohrid", "Ohrid Gölü kıyısında yamaca kurulu eski şehir evleri, Kuzey Makedonya"), credit: { author: "fabulousfabs", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Lake_Ohrid_(14691988660).jpg" } },
    { ...p("balkan-uskup", "Üsküp’te Vardar Nehri üzerindeki Taş Köprü ve Arkeoloji Müzesi, Kuzey Makedonya"), credit: { author: "Antonija Stojcevska", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Kameni_Most.JPG" } },
    { ...p("balkan-matka", "Matka Kanyonu’nda göl kıyısındaki manastır ve sarp kayalıklar, Kuzey Makedonya"), credit: { author: "Ilievski Vladimir", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:Crkva_Sveti_Andrea_so_del_od_Kanjonot_Matka.jpg" } },
    { ...p("balkan-prizren", "Prizren’de Taş Köprü ve Sinan Paşa Camii, Kosova"), credit: { author: "ShkelzenRexha", license: "CC BY-SA 3.0", url: "https://commons.wikimedia.org/wiki/File:37_Prizreni_-_Xhamia_e_Sinan_Pash%C3%ABs_-_The_Sinan_Pasha_Moscue.JPG" } },
    { ...p("balkan-belgrad", "Belgrad Kalesi surları ve Zafer Anıtı, Sırbistan"), credit: { author: "Dekanski", license: "CC BY-SA 4.0", url: "https://commons.wikimedia.org/wiki/File:2014-04-06_17-13-25_Kalemegdan.jpg" } },
    { ...p("balkan-saraybosna", "Saraybosna Başçarşı meydanı ve ahşap Sebil, Bosna-Hersek"), credit: { author: "Daniel Wabyick from San Francisco", license: "CC BY 2.0", url: "https://commons.wikimedia.org/wiki/File:Day_in_Sarajevo.jpg" } },
  ],
  "nigde-cikisli-ankara-turu": [
    p("ankara-anitkabir-kapak", "Anıtkabir’in sütunlu Şeref Holü ve önündeki ıslak taş meydan, gün batımı bulutları altında"),
  ],
  "istanbul-turu": [
    p("istanbul-turu-kapak", "Gün doğumunda Ortaköy Camii ve Boğaz Köprüsü, İstanbul"),
  ],
  "kuzey-ege-turu": [
    p("kuzey-ege-kapak", "Sahil, kaya mezarları ve teknesiyle Ege kıyısı; cip safari eğlencesi", true),
  ],
  "olimpos-adrasan-tatili": [
    p("olimpos-adrasan-kapak", "Olimpos ve Adrasan: turkuaz koy, antik kalıntılar, rafting ve ATV", true),
  ],
  "gunubirlik-kapadokya-turu": [
    p("kp2-balon-kalkis", "Gün doğumunda Kapadokya'da balonların şişirilip havalanması"),
    p("kp2-peribacalari-balon", "Mantar başlı peri bacaları üzerinde uçan balonlar"),
    p("kp2-gunbatimi-yuruyus", "Gün doğumunda pembe kayalıklar ve balonlarla Kapadokya vadisi"),
    p("kp2-magara-kahvalti", "Mağara otelin terasında Türk kahvaltısı ve balon manzarası"),
    p("kp2-uchisar-balonlar", "Uçhisar Kalesi, kaya evler ve gökyüzünde balonlar"),
    p("kp2-balon-sepeti", "Peri bacaları üzerinde yolcu dolu balon sepeti"),
    p("kp2-goreme-gundogumu", "Göreme'de gün doğumunda gökyüzünü dolduran balonlar"),
  ],
  "eskisehir-turu": [
    p("es2-sazova-gemi", "Sazova Parkı'nda göl kenarında Masal Şatosu ve Korsan Gemisi"),
    p("es2-porsuk-gece", "Akşam ışıklarında Porsuk Çayı, aydınlatmalı köprü ve gezi teknesi"),
    p("es2-odunpazari-sokak", "Odunpazarı'nda hediyelik dükkânlar ve renkli tarihî evler"),
    p("es2-panorama", "Eskişehir'de Porsuk Çayı, köprüler, renkli evler ve Masal Şatosu manzarası"),
    p("es2-masal-satosu-lale", "Sazova Parkı'nda laleler arasında Masal Şatosu ve süs havuzu"),
    p("es2-gondol", "Porsuk Çayı'nda gondol ve gezi teknesi"),
    p("es2-renkli-evler", "Odunpazarı'nda renkli tarihî evler ve arnavut kaldırımlı sokak"),
  ],
  "nevsehir-kalkisli-eskisehir-turu": [
    p("nevsehir-eskisehir-kapak", "Odunpazarı’nda rengârenk tarihî evler ve Arnavut kaldırımlı sokak, Eskişehir"),
    p("eskisehir-kapak", "Eskişehir Sazova Parkı'nda mavi kuleli Masal Şatosu"),
    p("eskisehir-odunpazari", "Odunpazarı'nda renkli cumbalı tarihi evler ve arnavut kaldırımlı sokak"),
    p("eskisehir-porsuk", "Porsuk Çayı'nda gondol ve tekne turu"),
    p("eskisehir-masal-satosu", "Sazova Parkı'nda Masal Şatosu"),
    p("eskisehir-korsan-gemisi", "Sazova Parkı'nda Korsan Gemisi ve süs havuzu"),
    p("eskisehir-kanal-kopru", "Kanal boyunda yeşil köprü ve tekne"),
  ],
  "bursa-canakkale-turu": [
    p("bc2-sehitlik-kabartma", "Çanakkale şehitliğinde Mehmetçik kabartması ve mezar taşları"),
    p("bc2-sehitler-abidesi", "Gün batımında Çanakkale Şehitler Abidesi, Türk bayrağı ve Boğaz"),
    p("bc2-koza-han", "Bursa Koza Han avlusunda mescit ve şadırvan"),
    p("bc2-ulu-cami", "Akşam ışıklarında Bursa Ulu Camii ve arkasında Uludağ"),
    p("bc2-cumalikizik", "Cumalıkızık köyünde renkli tarihî evler ve hediyelik tezgâhları"),
    p("bc2-canakkale-top", "Gün batımında Çanakkale Boğazı'na bakan tarihî top"),
  ],
  "batum-dogu-karadeniz-turu": [
    p("bt2-uzungol", "Uzungöl'de sisli dağlar, iki minareli cami ve ahşap evlerin göldeki yansıması"),
    p("bt2-batum-sahil", "Gün batımında Batum sahil yolu, Alfabe Kulesi ve dönme dolap"),
    p("bt2-cay-bahceleri", "Rize'de teraslı çay bahçeleri ve vadiye bakan taş yol"),
    p("bt2-selale", "Doğu Karadeniz ormanlarında köpüklü şelale ve dere"),
    p("bt2-zilkale", "Fırtına Vadisi'nde sisli ormanlar arasında Zilkale"),
    p("bt2-yayla-evi", "Ahşap yayla evleri, dere ve ortanca çiçekli teras"),
    p("bt2-sumela", "Altındere Vadisi'nde kayalıklara kurulu Sümela Manastırı"),
  ],
  "nevsehir-kalkisli-batum-dogu-karadeniz-turu": [
    p("nevsehir-batum-sumela-kapak", "Altındere Vadisi’nde sarp kayalıklara kurulu Sümela Manastırı ve yemyeşil ormanlar"),
    p("batum-cay-terasi", "Doğu Karadeniz'de çay terasları ve geleneksel evler"),
    p("batum-ali-nino", "Batum'un simgesi Ali ve Nino Heykeli", true),
    p("batum-uzungol", "Uzungöl'de göl kenarı, cami ve ahşap evlerin sudaki yansıması"),
    p("batum-sumela", "Altındere Vadisi'nde kayalıklara kurulu Sümela Manastırı"),
  ],
  "kayseri-cikisli-karadeniz-turlari": [
    p("kayseri-karadeniz-kapak", "Karadeniz yaylası, şelale, Batum’daki Medea Heykeli ve Ali ve Nino kuleleriyle tur kolajı", true),
    p("nevsehir-batum-sumela-kapak", "Altındere Vadisi’nde sarp kayalıklara kurulu Sümela Manastırı ve yemyeşil ormanlar"),
    p("batum-cay-terasi", "Doğu Karadeniz'de çay terasları ve geleneksel evler"),
    p("batum-ali-nino", "Batum'un simgesi Ali ve Nino Heykeli", true),
    p("batum-uzungol", "Uzungöl'de göl kenarı, cami ve ahşap evlerin sudaki yansıması"),
    p("batum-sumela", "Altındere Vadisi'nde kayalıklara kurulu Sümela Manastırı"),
  ],
  "safranbolu-amasra-turu": [
    p("sa2-amasra-gunbatimi", "Gün batımında tarihî konaklar, Kemere Köprüsü ve Amasra koyu"),
    p("sa2-otobus-sahil-yolu", "Karadeniz sahil yolunda tur otobüsü, uzakta Amasra limanı"),
    p("sa2-amasra-kale", "Amasra Kalesi, turkuaz koy ve renkli kıyı evleri"),
    p("sa2-safranbolu-carsi", "Safranbolu çarşısında arnavut kaldırımlı sokak ve bakırcı dükkânları"),
    p("sa2-cam-teras", "Tokatlı Kanyonu üzerindeki Kristal Cam Seyir Terası, Safranbolu"),
    p("sa2-amasra-liman", "Gün batımında Amasra limanında balıkçı tekneleri ve kale surları"),
    p("sa2-safranbolu-konaklar", "Safranbolu'nun kırmızı kiremitli tarihî Osmanlı konakları ve Saat Kulesi"),
  ],
  "mardin-midyat-turu": [
    p("mm2-mardin-gunbatimi", "Gün batımında Mardin Ulu Camii minaresi, taş evler ve Mezopotamya Ovası"),
    p("mm2-mardin-sofrasi", "Taş kemerli Mardin konağında yöresel sofra, kebaplar ve canlı müzik"),
    p("mm2-tas-merdiven", "Mardin'de çiçekli taş konaklar, kemerli geçit ve merdivenli sokak"),
    p("mm2-zinciriye", "Kubbeli taş medrese avlusu, şadırvan ve ovaya bakan teras"),
    p("mm2-tas-konak", "Midyat'ta şadırvanlı avlusu ve merdivenleriyle tarihî taş konak"),
    p("mm2-midyat-sokak", "Midyat'ta oymalı kapılı taş evler, çan kulesi ve arnavut kaldırımlı sokak"),
  ],
  "butik-gap-turu-1-gece-2-gun": [
    p("gap2-gobeklitepe", "Göbeklitepe arkeolojik alanı, hayvan kabartmalı T biçimli dikilitaşlar ve gün batımı"),
    p("gap2-balikligol", "Şanlıurfa Balıklıgöl, sudaki balıklar, revaklar ve Halil-ür Rahman Camii"),
    p("gap2-deyrulzafaran", "Mardin yakınlarında taş avlulu, kubbeli Deyrulzafaran Manastırı"),
    p("gap2-mardin-gunbatimi", "Gün batımında Mardin Kalesi, taş evler, minare ve Mezopotamya Ovası"),
    p("gap2-beyazsu", "Beyazsu'da çınar gölgesinde dinlenme alanı ve berrak akan su"),
    p("gap2-midyat", "Midyat'ta oymalı taş konaklar, çan kulesi ve dar taş sokak"),
    p("gap2-on-gozlu-kopru", "Diyarbakır'da Dicle Nehri üzerindeki On Gözlü Köprü ve surlar"),
  ],
  "kiralama-16-kisilik-vip-minibus": [
    p("k16-kapak", "Niğkoç Turizm logolu siyah Mercedes-Benz Sprinter 16 kişilik VIP minibüs, tam önden görünüm"),
    p("k16-v2-2", "Niğkoç Turizm logolu siyah Mercedes-Benz Sprinter VIP minibüs, önden ve sağdan görünüm"),
    p("k16-v2-3", "Niğkoç Turizm logolu siyah Mercedes-Benz Sprinter VIP minibüs, yandan görünüm"),
    p("k16-v2-4", "VIP minibüs içi: turuncu deri koltuklar, ahşap masa ve LED aydınlatma"),
  ],
  "kiralama-29-kisilik-midibus": [
    p("k29-kapak", "Niğkoç Turizm logolu Isuzu Novolux 29 kişilik midibüs, tam önden görünüm"),
    p("k29-v2-2", "Niğkoç Turizm logolu Isuzu Novolux midibüs, önden ve soldan görünüm"),
    p("k29-v2-3", "Niğkoç Turizm logolu Isuzu Novolux midibüs, önden ve sağdan görünüm"),
  ],
  "kiralama-46-kisilik-luks-otobus": [
    p("k46-v5-1", "Niğkoç Turizm logolu Mercedes-Benz Travego 46+1 lüks otobüs, tam önden görünüm", false, "k46-v4-kapak"),
    p("k46-v5-2", "Niğkoç Turizm logolu Mercedes-Benz Travego otobüs, önden ve soldan görünüm"),
    p("k46-v5-3", "Niğkoç Turizm logolu Mercedes-Benz Travego otobüs, önden ve sağdan görünüm"),
    p("k46-v5-4", "Otobüs şoför kabini: direksiyon, ekranlar ve geri görüş kamerası"),
    p("k46-v5-5", "Otobüs içi: kırmızı-siyah deri koltuklar, perdeler ve kol dayama"),
  ],
};

/** Bölgeyi temsil eden kategori görselleri (aynı bölgedeki diğer turlar için). */
const byCategory: Partial<Record<CategoryId, Photo>> = {
  kapadokya: photos.kapadokya,
  karadeniz: photos.uzungol,
  gap: photos.mardin,
  ege: photos.pamukkale,
  antalya: photos.antalya,
  istanbul: photos.istanbul,
  balkanlar: p("balkanlar-mostar", "Gün batımında Mostar Köprüsü, Neretva Nehri ve taş evler, Bosna-Hersek"),
  misir: p("misir-sharm-sahil", "Sharm El Sheikh’te turkuaz Kızıldeniz kıyısı, hasır şemsiyeli plaj ve mercan resifleri"),
  kiralama: p("kiralama-otobus", "Gün batımında karlı yolda ilerleyen Nigkoç Turizm otobüsü"),
  bilet: p("ucak-bileti", "Mavi gökyüzünde uçan yolcu uçağı"),
};

export function getTourPhotos(slug: string, category: CategoryId, uploaded?: string[], alt = ""): Photo[] {
  if (uploaded?.length) return uploaded.map((n, i) => ({ src: `/api/foto/${n}`, alt: alt ? `${alt} (${i + 1})` : "Tur fotoğrafı" }));
  return bySlug[slug] ?? (byCategory[category] ? [byCategory[category]!] : []);
}

/** Ana sayfadaki grup kartı görselleri (olmayanlar çizim kullanır). */
export const groupPhotos: Partial<Record<string, Photo>> = {
  yurtici: p("grup-yurtici", "Efes Celsus Kütüphanesi antik kenti, Türkiye"),
  yurtdisi: p("grup-yurtdisi", "Gün batımında Paris ve Eyfel Kulesi"),
  kiralama: p("grup-kiralama-nigkoc-yol", "Mavi gökyüzü altında asfalt yolda beyaz Niğkoç Turizm logolu tur otobüsü, yandan görünüm"),
  bilet: p("grup-ucak-bileti-4k", "Mavi gökyüzünde bulutların arasında uçan dört motorlu yolcu uçağı, alttan görünüm"),
};

export const heroPhoto = photos.kapadokya;

/** Otellerimiz sayfasının üst alanı. */
export const hotelsHeroPhoto: Photo = { ...p("oteller-plaj", "Kumsalda yan yana iki şezlong, palmiyeler ve turkuaz deniz"), position: "center 74%", half: true };

/** Otellerimiz sayfası bölge görselleri. */
export const hotelPhotos: Record<string, Photo> = {
  alanya: p("alanya-kleopatra", "Alanya Kalesi surlarından Kleopatra Plajı, turkuaz deniz ve sahil boyunca uzanan oteller"),
  belek: p("bolge-belek", "Belek'te kum plaj, hasır şemsiyeler ve Akdeniz"),
  side: p("bolge-side", "Side'de deniz kıyısındaki Apollon Tapınağı sütunları"),
  kemer: p("bolge-kemer", "Kemer sahili: çakıl plaj, iskele ve arkada Toros Dağları"),
  "marmaris-fethiye": p("bolge-marmaris-fethiye", "Marmaris limanı: ahşap tekneler, sahil ve çamlı tepeler"),
  kusadasi: p("bolge-kusadasi", "Kuşadası Güvercinada surlarından Ege Denizi ve sahil"),
  cesme: p("bolge-cesme", "Çeşme Ilıca koyu: gün batımında sahil ve kırmızı çatılı evler"),
  bodrum: photos.bodrum,
  kapadokya: photos.kapadokya,
  istanbul: photos.istanbul,
  karadeniz: photos.uzungol,
  mardin: photos.mardin,
  sapanca: { ...p("bolge-sapanca-bungalov", "Akşam ışıklarında üçgen çatılı taş bungalov, havuz ve bahçe"), position: "center 18%", half: true },
};

/** Çıkış şehrine göre liste sayfası (`/turlar?sehir=…`) üst alanı görseli. */
export const cityPhotos: Partial<Record<string, Photo>> = {
  Kayseri: p("sehir-kayseri", "Kayseri şehir merkezi: kale, saat kulesi, cami ve karlı Erciyes Dağı"),
};

/** Kategori sayfası üst alanı görseli (kategoriye özel fotoğraf varsa). */
export const categoryPhoto = (category: CategoryId): Photo | undefined => byCategory[category];

/** Ana sayfa üst alanında sırayla kayan fotoğraflar (ilki ilk yüklenen). */
export const heroSlides: { photo: Photo; city: string }[] = [
  { photo: photos.kapadokya, city: "Kapadokya" },
  { photo: photos.mardin, city: "Mardin" },
  { photo: photos.bodrum, city: "Bodrum" },
  { photo: photos.pamukkale, city: "Pamukkale" },
  { photo: photos.uzungol, city: "Uzungöl" },
  { photo: photos.antalya, city: "Antalya" },
  { photo: photos.izmir, city: "İzmir" },
  { photo: photos.istanbul, city: "İstanbul" },
];
