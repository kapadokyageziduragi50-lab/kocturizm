# CLAUDE.md — Nigkoc Turizm (Seyahat Acentesi & Tur Satış Sitesi)

Prontotour.com tasarım anlayışı ve kullanıcı deneyimi referans alınarak geliştirilen modern bir seyahat acentesi / tur satış sitesi.
Dil: **Türkçe** (`<html lang="tr">`, tüm arayüz metinleri, TRY fiyatlar, `tr-TR` locale).

## Teknoloji Yığını
- Next.js (App Router, `src/app`), TypeScript (strict), Tailwind CSS, Shadcn/UI (`src/components/ui`).
- İkonlar: `lucide-react`. Yardımcı: `cn()` (`src/lib/utils.ts`).
- Tur içeriği: ilk kurulumda `src/data/tours.ts` örnek verisi `tours` tablosuna (SQLite) aktarılır; sonrasında tek kaynak veritabanıdır. Okuma/yazma `src/lib/tour-store.ts` (`getTours`, `getTourBySlug`…), yönetim paneli `/yonetim/turlar` (ekle/düzenle/pasife al/sil). Kod tarafındaki sabitler (kategoriler, gruplar, tipler) `src/data/tours.ts`'te kalır. Tur verisi eski haliyle: (kampanyalar `campaigns.ts`, hukuki metinler `legal.ts`). Hareket tarihleri `departureDays` ("AA-GG") olarak tutulur; `getTours()` bunları bugüne göre gelecekteki tarihlere çevirir — tarih elle yazılmaz.
- Görseller: gerçek fotoğraflar `public/img/photos/*.webp` (1600px, ~300 KB), eşlemesi `src/data/tour-images.ts` (tura özel → kategori → SVG çizim sırasıyla düşer). Yeni fotoğraf eklemek için WebP'ye çevirip oraya ekleyin; `alt` metni zorunlu. Balkan turları kategori görseli: Mostar (`balkanlar-mostar.webp`).
- Dinamik veri: Node yerleşik SQLite (`node:sqlite`) → `.data/app.db` (git'e girmez). Tablolar: users, reservations, messages, subscribers (`src/lib/db.ts`). Yazma işlemleri Server Action'dır (`src/lib/actions.ts`, `admin-actions.ts`); girdi doğrulaması sunucuda yapılır.
- Kontenjan: örnek başlangıç değeri (`availability.ts`) − iptal edilmemiş rezervasyonlar (`seats.ts`). Tur detay sayfası bu yüzden `force-dynamic`'tir.
- Oturum: imzalı HttpOnly çerez (`src/lib/auth.ts`). Üretimde `AUTH_SECRET` zorunlu; yönetim paneli `ADMIN_USERNAME` (varsayılan admin) + `ADMIN_PASSWORD` ile girilir, parola yoksa kapalı. Yönetim hesapları: ortamdaki hesap her zaman "yönetici"; ek çalışanlar `admin_users` tablosunda (roller `lib/roles.ts`: yönetici, satış, muhasebe, izleyici; izinler sayfa ve eylem başında `requirePerm()` ile denetlenir). Tüm önemli işlemler `audit_log`'a yazılır (`lib/audit.ts`, kimlik no/parola yazılmaz). Panel sayfaları: özet, kazanç/zarar (`lib/finance.ts`; gelir = ödeme tarihine göre tahsil edilen − iade, TL'ye satış anı kuruyla; giderler `expenses` tablosu), müşteriler (telefon bazlı), rezervasyon detayı/düzenleme, operasyon (hareket listesi, asgari kişi uyarısı), kullanıcılar, işlem kayıtları, sistem/yedek (`VACUUM INTO`). Panel `src/app/(panel)` grubunda, site kabuğundan (header/footer) bağımsız tam genişlik sol menülü düzendedir: /yonetim (özet), /yonetim/rezervasyonlar|turlar|mesajlar|aboneler, /admin/yolcular. Site sayfaları `src/app/(site)` grubundadır. Ortam değişkenleri için `.env.example`.
- Yolcu verisi: rezervasyonda her yolcunun (2..N ek yolcular `passengers` JSON sütununda, kimlik şifreli) adı ve kimliği alınır; Excel'de her yolcu ayrı satırdır. İlk yolcu için: TC/pasaport no (AES-256-GCM ile şifreli, `lib/crypto.ts`), telefon (905XXXXXXXXX), biniş noktası (`getBoardingPoints`), ödeme durumu tutulur. Sütun şeması tek yerde: `lib/passenger-export.ts` (Excel ve webhook aynı şemayı kullanır).
- Google Sheets: rezervasyon ve ödeme durumu değişince `lib/sheets.ts` `GOOGLE_SHEETS_WEBHOOK_URL`'ye JSON gönderir (arka planda, `after()`); URL boşsa yalnızca rezervasyon kodu loglanır (kişisel veri loglanmaz). `/hesabim` yalnızca `user_id` ile listeler; e-posta doğrulaması olmadan e-posta eşleşmesi eklenmez. `/api/sync-excel` yöneticiye açık manuel yeniden gönderimdir. Kurulum: `docs/google-sheets-kurulum.md`.
- Excel: `/admin/yolcular` (tur filtreli liste) + `/admin/yolcular/export?tur=slug` (.xlsx, SheetJS CDN sürümü 0.20.3). TC/pasaport ekranda maskelenir, dosyada tam yer alır; kişisel veri olduğu için KVKK'ya dikkat.
- Rezervasyon ve ödeme: `/rezervasyon/[slug]` tam rezervasyon formudur (tarih, yetişkin/çocuk, biniş, tüm yolcuların bilgisi, para birimi, taksit tablosu, sözleşme + KVKK onayı); aynı dinamik segment rezervasyon kodu (`NK…`) ise makbuz/rezervasyon görünümüdür. Tur sayfasındaki kutu (`BookingPanel`) yalnızca tarih/kişi seçip forma yönlendirir. Fiyatlar TL tutulur; yurt dışı/gemi turlarında TRY/EUR/USD seçilebilir, kurlar `FX_EUR_TRY`/`FX_USD_TRY` (yoksa ÖRNEK kur), hesap `lib/pricing.ts` (çocuk fiyatı turda `childPercent`, varsayılan %75). Yurt dışı/gemi turlarında pasaport zorunludur.
- iyzico: `iyzipay` paketi (next.config'te `serverExternalPackages`), `lib/iyzico.ts`; `POST /api/payment/iyzico/init` Checkout Formu başlatır, `/callback` sonucu sunucudan doğrular (tutar, para birimi, sepet no eşleşmeli; `lib/payments.ts`), başarılıysa rezervasyon onaylanır + Sheets/e-posta tetiklenir. Her ödeme oturumu `payment_attempts`te saklanır; `fraudStatus` 0 ise "incelemede", -1 ise red; süresi dolmuş rezervasyonda kontenjan yeniden denetlenir; para alınıp onaylanamayan durumlar rezervasyon notu + işlem kaydı + `notifyAdmin` ile uyarılır. `IYZICO_API_KEY/SECRET_KEY/BASE_URL` boşsa kartla ödeme kapalıdır, havale/EFT (`PAYMENT_*`) çalışır. Ödenmeyen çevrimiçi rezervasyonlar 30 dk sonra kontenjan tutmaz. Test: `e2e/payment.mjs` (sahte iyzico sunucusu; başlatma komutu dosyanın başında).
- Kur: `lib/fx.ts` `getRates()` — `FX_EUR_TRY`+`FX_USD_TRY` varsa onlar, yoksa TCMB günlük XML (döviz satış, 1 saat önbellek), o da olmazsa ÖRNEK sabit kur. `FX_SOURCE=off` TCMB sorgusunu kapatır (e2e testleri bununla çalışır).
- Kontenjan/tarih yönetimi: `/yonetim/kontenjan` (`departure_overrides` tablosu): tarih bazında kontenjan, satışa kapatma, elle ek hareket tarihi. `tour-store.ts` bunları `departures`a uygular; `seats.ts` kontenjanı önce override'tan okur.
- Rezervasyon çekirdeği `lib/reservation-core.ts` (müşteri formu ve yönetici `/yonetim/rezervasyonlar/yeni` aynı doğrulamayı kullanır; yönetici için onay kutusu/hız sınırı aranmaz). Detay sayfasında yolcu düzenleme, başka tarihe taşıma (kontenjan denetli) ve müşteri iptal talebi (`cancel_requested_at`; standart kademeli iade önerisi `lib/cancel.ts`, yönetici tek tıkla onaylar/reddeder) vardır.
- Bülten: `/yonetim/aboneler` toplu e-posta (SMTP gerekir; her aboneye `/bulten/iptal?t=token` bağlantısı eklenir). Bot süzgeci: iletişim ve bülten formlarında gizli `website` alanı + 2 sn alt süre (`lib/spam.ts`).
- Tur fotoğrafı yükleme: tur formundan; `sharp` ile 1600px WebP'ye çevrilip `.data/uploads`a yazılır, `/api/foto/<ad>` ile sunulur, `RawTour.photos` alanında tutulur ve varsa `public/img/photos` eşlemesinin önüne geçer. Uploads klasörü SQLite yedeğine girmez, ayrıca yedeklenmeli.
- Yedek: `instrumentation.ts` günlük otomatik `VACUUM INTO` yedeği alır (`.data/backups`, son 14; `AUTO_BACKUP=off` kapatır); Sistem sayfasında liste/indirme/anlık yedek. KVKK: müşteri sayfasından (yönetici) kişisel veriler anonimleştirilir, finans kayıtları kalır.
- Site ayarları ve içerik (panelden düzenlenir, `settings`/`campaigns`/`faqs`/`posts`/`reviews` tabloları): `lib/site-settings.ts` (`getCompany()`, `getBranches()`, `getSiteInfo()`, `getGroupPhoto()`; `lib/company.ts` yalnızca varsayılan/tohum değerdir — bileşenlerde doğrudan import etme), `lib/content-store.ts` (kampanya, SSS, yazı, yorum). Site düzeni `force-dynamic`'tir; istemci bileşenlerine (Header, ChatBubble, ShareButtons, ToursExplorer) şirket bilgisi prop ile geçer. Hukuki metinler `buildLegalDocs(company)` ile canlı üretilir. Yeni izinler: `icerik` (kampanya/SSS/blog/yorum/görsel), `ayar` (site ayarları). Panel: /yonetim/ayarlar, kampanyalar (+SSS), icerik (blog/kent rehberi/vize → /blog), yorumlar (onay), gorseller (ana sayfa grup görselleri → `/api/foto`).
- Yorumlar: yalnızca hareket tarihi geçmiş, iptal olmayan rezervasyon sahibi (rezervasyon sayfasındaki form), kod başına bir yorum, onay sonrası tur sayfasında "Doğrulanmış Misafir Yorumları" (eski örnek yorumlar "örnek" etiketli kalır). Bildirimler: yeni mesaj / iptal talebi / yorum → `notifyAdmin()` (`NOTIFY_EMAIL` + SMTP; yoksa konsol), menüde bekleyen sayı rozetleri.
- Tur işlemleri: kopyala (pasif taslak), toplu fiyat % (±50, onaylı), hareket iptali (`lib/admin-departure-cancel.ts`: rezervasyonlar iptal, ödenenlere tam iade KAYDI, tarih satışa kapanır, müşteriye e-posta). Kartla ödenenlerin gerçek iadesi iyzico panelinden yapılır (API ile iade yazılmadı).
- 2FA (TOTP, RFC 6238, `lib/totp.ts`, sırlar `lib/crypto` ile şifreli: DB hesapları `admin_users.totp_secret`, ortam hesabı `settings` `totp:<kullanıcı>`): /yonetim/hesap'tan açılır; girişte kod alanı. Site üyesi şifre sıfırlama: `/sifre-sifirla` (`lib/password-reset.ts`, 1 saatlik tek kullanımlık, özeti saklanan token; SMTP gerekir).
- İptal talepleri: `/yonetim/iptal-talepleri` — müşterinin rezervasyon sayfasından gönderdiği talepler (kim, tur, neden, politika önerisi); onayla (rezervasyon iptal + iade KAYDI, tutar düzenlenebilir) veya reddet (müşteriye açıklama zorunlu). Çekirdek `lib/cancel-requests.ts` `decideCancellation`, eylem `lib/admin-cancel.ts`, geçmiş `cancel_log` tablosu; müşteriye e-posta (+SMS), reddedilince rezervasyon sayfasında yanıt görünür. Kartla ödenenin parası iyzico panelinden elle iade edilir.
- Üyelik: `AuthSheet` formu ad, soyad, cep telefonu (905XXXXXXXXX), e-posta, şifre (göz simgesi) ister; isteğe bağlı ticari ileti onayı (6563 s. Kanun) kutusu işaretliyse `users.marketing_consent(_at)` yazılır ve e-posta bültene eklenir. Metinler: KVKK Aydınlatma + `uyelik-sozlesmesi` (taslak, hukuk onayı gerekir).
- Favori / karşılaştırma / son bakılanlar / **Sepetim** (`/sepetim`, `lib/cart.ts`; "slug|tarih|kişi", kontenjan ayırmaz, rezervasyon her tur için ayrı tamamlanır): yalnızca tarayıcıda (`src/lib/local-list.ts`).
- Müşteri bildirimleri: `lib/notifications.ts` (saf metin/telefon yardımcıları `lib/notify-text.ts`). iyzico callback başarılı olunca `notifyPaymentSuccess(kod)` (`after()` içinde) müşteriye rezervasyon kodu + tur bilgisini SMS (Netgsm) ve/veya WhatsApp (Meta Cloud API, onaylı şablon) ile yollar; kanal başına rezervasyon başına bir kez (`message_log`). Sağlayıcı tanımlı değilse gönderilmez; `NOTIFY_MODE=test` simülasyon kaydı düşer. Yönetim: /yonetim/bildirimler (izin `mesaj`): geçmiş müşterilere toplu bilgilendirme (tur/tarih filtreli, en çok 500, arka planda), "mesaj almak istemeyenler" listesi (`message_optout`), gönderim kayıtları. Toplu mesaj reklam içeriyorsa İYS izni gerekir; arayüz bunu onay kutusuyla hatırlatır. WhatsApp RED/ONAY: `/api/webhooks/whatsapp` (GET doğrulama `WHATSAPP_VERIFY_TOKEN`; POST imza `WHATSAPP_APP_SECRET` ile doğrulanır, yoksa 503) — "RED" yazan numara `message_optout`a eklenir (`lib/optout.ts`) ve tek seferlik yanıt gider, "ONAY" engeli kaldırır; `lib/whatsapp.ts` ve SMS gönderimi her mesajdan önce listeyi denetler, WhatsApp mesajlarının sonuna "Mesaj almak istemiyorsanız RED yazınız." eklenir (ödeme şablonunda {{7}}). Müşteri listesinde RED rozeti + "Engeli kaldır". Gerçek Netgsm/WhatsApp hesabıyla denenmedi.
- Varsayılan olarak Server Component; yalnızca etkileşim gerekiyorsa `"use client"` (arama barı, slider, filtreler, galeri).

## Ekip çalışması: tur verisi git ile taşınır (ÖNEMLİ)
- İki kişi ayrı bilgisayarda çalışır; `.data/app.db` git'e girmez. **Tur eklemek/değiştirmek için veritabanına doğrudan yazma**; turu `src/data/tours.ts`te (veya `src/data/db-tours.json`da) tanımla. Sunucu açılırken `tour-store.ts` `syncSeedTours()` koddaki yeni/değişen turları veritabanına işler (tur kodu ve yüklenen fotoğraflar korunur).
- Tur zaten veritabanına/panelden eklenmişse: `node scripts/export-tours.mjs` koddaki tanımı olmayan turları `src/data/db-tours.json`a yazar; commit + push edilir, diğer taraf pull yapınca turlar kendiliğinden gelir.
- Ek fotoğraflar `public/img/photos`a konup `src/data/tour-images.ts`e eşlenir (git ile gider). Rezervasyon/müşteri verisi git'e girmez, paylaşılmaz.

## Mimari Kuralları
- `src/app` yalnızca rota/sayfa içindir: `/`, `/turlar`, `/turlar/[slug]`, `/kampanyalar`, `/acentelerimiz`, `/iletisim`, `/hakkimizda`, `/sss`, `/otellerimiz`, `/bilgilendirme/[slug]` (hukuki), `/rezervasyon/[kod]`, `/hesabim`, `/favoriler`, `/karsilastir`, `/yonetim`.
- `src/components/{layout,home,tours,shared,ui}`: alan bazlı bileşenler. `ui/` dosyaları Shadcn'den gelir, elle kirletilmez.
- İş mantığı/format yardımcıları `src/lib` altında (`format.ts`: fiyat, tarih). Bileşenlerde inline format yazma.
- Tüm tur verisi `Tour` tipi ile tanımlanır; sayfalar veri kaynağını `getTours()`/`getTourBySlug()` üzerinden okur.
- Dinamik rotalar için `generateStaticParams` + `generateMetadata` (SEO) kullanılır.
- Görseller `next/image` ile; `alt` zorunlu. Uzak görsel kaynakları `next.config.ts` `remotePatterns` içinde tanımlı olmalı.
- Erişilebilirlik: semantik HTML, etiketli form alanları, odak halkası görünür, kontrast AA.

## Tasarım Sistemi
- **Tema: aydınlık, ferah, kurumsal beyaz.** Arka plan beyaz / çok açık gri (`slate-50`); koyu mod yok.
- **Lacivert (güven)**: birincil marka rengi — başlıklar, header, footer, seçili durumlar (`--navy: #0B2A5B`).
- **Turuncu (aksiyon)**: yalnızca birincil aksiyon butonları — "Tur Ara", "Rezervasyon Yap", "Hemen Ayır", fiyat vurguları (`--action: #F26A1B`). Turuncu dekoratif amaçla kullanılmaz.
- Tailwind tokenları: `bg-navy`, `text-navy`, `bg-action`, `hover:bg-action-dark`. Sabit hex'i bileşene gömme.
- Köşeler yumuşak (`rounded-xl/2xl`), hafif gölge, bol boşluk, kart tabanlı düzen.
- Ulaşım tipi rozetleri: Uçaklı (gök mavisi), Otobüslü (zümrüt), Kendi Aracınla/Karma (kehribar) — ikonlu `Badge`.
- Fiyat gösterimi: `₺12.500` formatı, "kişi başı" notu, indirimde üstü çizili eski fiyat. Süre: "3 Gece / 4 Gün".

## Mobil Uyumluluk (zorunlu)
- Mobile-first yaz; kırılımlar `sm/md/lg/xl`. 360px genişlikte yatay kaydırma olmamalı.
- Dokunmatik hedefler en az 44×44px. Arama barı mobilde dikey yığılır; header mobilde `Sheet` menüye döner.
- Tur detayda mobilde sabit alt "Rezervasyon Yap" çubuğu (fiyat + turuncu buton).
- Filtreler mobilde açılır panel (Sheet) olarak sunulur.

## TÜRSAB Güven Rozeti Kuralları
- Header üstünde ince güven şeridi, footer'da ve ana sayfada ayrı **TÜRSAB güven alanı** bulunur.
- Belge bilgisi tek yerden okunur: `src/lib/company.ts` (`agencyName`, `tursabBelgeNo`, `tursabGrup`, `telefon`, `adres`).
- Belge numarası **uydurma/örnek ise açıkça "ÖRNEK" olarak işaretlenir**; yayına almadan önce gerçek TÜRSAB belge numarası ile değiştirilmelidir. TÜRSAB logosu/markası izinsiz kopyalanmaz — metin tabanlı rozet kullanılır.
- Her tur detay sayfasında TÜRSAB güvencesi + sigorta bilgisi gösterilir.

## Paket Tur Sözleşmesi Kuralları (6502 s. Kanun / Paket Tur Sözleşmeleri Yönetmeliği)
- Rezervasyondan önce kullanıcıya şunlar açıkça gösterilir: fiyata dahil/hariç hizmetler, konaklama, ulaşım, program, minimum katılımcı sayısı, iptal/iade koşulları.
- Tur detayda "Paket Tur Sözleşmesi ve Ön Bilgilendirme" bölümü zorunludur; rezervasyon öncesi onay kutusu (sözleşme + ön bilgilendirme formu) gerektirir.
- Fiyatlar KDV dahil TL gösterilir; ek ücretler (yerel vergi, isteğe bağlı turlar) ayrı listelenir.
- Cayma/iptal özeti: hareketten 30+ gün önce iptalde ücretsiz/kademeli iade; yaklaşan tarihlerde artan kesinti oranı (tur bazında `cancellationPolicy` alanı). Tur iptali (min. kişi sayısı sağlanamazsa) acenta tarafından en geç 20 gün önce bildirilir.
- Hukuki metinler bilgilendirme amaçlıdır; yayın öncesi hukuk danışmanı onayı gerekir.

## Veri ve İçerik
- İçerik gerçekçi Türk turizm verisidir: Kapadokya, Karadeniz, GAP (Mardin/Şanlıurfa/Gaziantep/Nemrut), Ege (İzmir/Efes/Bodrum/Pamukkale) vb. Gerçek yer, otel türü, güzergâh mantıklı olmalı.
- Kategoriler `categories` dizisinden gelir (kapadokya, karadeniz, gap, ege, antalya, istanbul, balkanlar, kiralama, bilet); her kategori bir `group`'a (yurtici, yurtdisi, kiralama, bilet) bağlıdır. **Otobüs Kiralama** (araç/gün fiyatı, `priceUnit`) ve **Uçak Bileti** (gidiş-dönüş) ÖRNEK içeriktir: gerçek fiyat/araç/sefer bilgisi girilene kadar "Örnek" rozetlidir; görselleri gerçek fotoğraftır (`scripts/import-rental-photos.mjs` ile WebP yapıldı). Kiralama turlarında tarih, kontenjan ve kişi sayısı yoktur: tur sayfasında rezervasyon kutusu yerine "Teklif Al" (`RentalQuote`: WhatsApp/telefon) çıkar, `/rezervasyon/<kiralama>` tur sayfasına yönlenir (`isRental`). Eski gemi/Kıbrıs turları kaldırıldı (`tour-store.ts` bir kereye mahsus geçiş). Yurt dışı turlarında `documents` alanı gerekli belgeleri belirtir.
- Fiyatlar, yorumlar, şube adresleri, hukuki metinler ve görseller ÖRNEK/TASLAKTIR; yayın öncesi gerçekleriyle değiştirilmelidir. Örnek içerik sayfada da "örnek" diye etiketlenir; sahte yorum gerçekmiş gibi sunulmaz.

## Henüz yapılmayanlar (bilinçli)
- Gerçek iyzico anahtarlarıyla sandbox testi ve API ile iade, SMS bildirimi, canlı sohbet, otel/uçak rezervasyonu, e-posta doğrulama, kısmi/ön ödeme, fatura/cari, uploads klasörü yedeği.
- Gerçek fotoğraflar (`public/img/*.svg` örnek illüstrasyondur), gerçek TÜRSAB belge no. Logo: `public/img/logo-word.png` (header + footer; karsız, Noel Baba'sız sade logo), sekme ikonu `src/app/icon.png`.

## Komutlar
- `npm run dev` — geliştirme, `npm run build` — üretim derlemesi, `npm run lint`, `npm test` — birim testleri (vitest).
- `npm run build && npx next start -p 3200` sonra `npm run e2e -- http://localhost:3200` (ayrıca `e2e/{admin,batch,content,payment}.mjs`) — Chrome ile uçtan uca test (üyelik, rezervasyon, yönetim, mobil taşma). Build ile `next dev` aynı anda çalıştırılmamalı (`.next` çakışır).
- Değişiklik sonrası `npm run build` hatasız geçmelidir (tip ve lint dahil).
