# Siteyi yayına alma (tek sunucu, ortak yönetim paneli)

Amaç: iki kişinin de **aynı canlı siteden / aynı yönetim panelinden** çalışması. Tur, fiyat, kampanya, yorum, ayar ve rezervasyon verisi tek bir veritabanında (`.data/app.db`) durur; kod ise GitHub'dan gelir.

## İş bölümü
- **Panelden (canlı site):** tur, fiyat, kampanya, blog, SSS, fotoğraf, ayarlar. Bunlar için kod göndermek gerekmez.
- **Git ile (kod):** tasarım, yeni özellik, sayfa değişikliği. `git push` sonrası sunucu yeniden kurulur.
- **Yerelde** (`npm run dev`) herkesin kendi boş/deneme veritabanı olur; gerçek veri yalnızca canlıda tutulur.

## Gereken sunucu
Veritabanı bir dosya olduğu için **kalıcı diski olan** bir yer gerekir (Vercel/Netlify gibi dosyası silinen hizmetler uygun değildir).
Seçenekler: küçük bir VPS (Hetzner, DigitalOcean vb.), Railway veya Fly.io (kalıcı "volume" ile). En az 1 GB RAM yeterlidir.

## Kurulum (Docker ile)
1. Sunucuya Docker kurun, depoyu çekin: `git clone <depo-adresi> && cd <klasör>`
2. Ortam dosyasını hazırlayın: `cp .env.example .env` ve doldurun (en az şunlar):
   - `AUTH_SECRET` (uzun rastgele bir değer), `ADMIN_USERNAME`, `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL` (örn. https://alanadiniz.com), `DATA_ENCRYPTION_KEY`
   - İsteğe bağlı: SMTP, iyzico, havale bilgileri, Google Sheets
3. İmajı oluşturun ve çalıştırın (veri `nigkoc-data` diskinde kalır):
   ```
   docker build -t nigkoc .
   docker run -d --name nigkoc --restart unless-stopped --env-file .env -p 3000:3000 -v nigkoc-data:/app/.data nigkoc
   ```
4. Önüne HTTPS koyun: Caddy veya nginx ile alan adını `localhost:3000`'e yönlendirin (Caddy: `alanadiniz.com { reverse_proxy localhost:3000 }` otomatik sertifika alır).
5. Güncelleme: `git pull && docker build -t nigkoc . && docker rm -f nigkoc && docker run ...` (aynı komut; `-v nigkoc-data` sayesinde veri korunur).

## Mevcut verileri taşıma
Bu bilgisayardaki turları/ayarları canlıya almak için `.data/app.db` dosyasını sunucudaki `nigkoc-data` diskine kopyalayın (önce kapsayıcıyı durdurun). İçinde deneme rezervasyonları olabilir; temizleyin veya boş başlayıp turları panelden girin.

## Yayından önce
- Gerçek TÜRSAB belge numarası, şirket/şube bilgileri (`/yonetim/ayarlar`), gerçek fiyatlar ve fotoğraflar.
- Hukuki metinlerin hukuk danışmanı onayı. iyzico canlı anahtarları ve sandbox testi.
- Yedek: günlük otomatik yedek `.data/backups`'a alınır; ayrıca sunucu diskinin ve `.data/uploads` klasörünün yedeğini alın.
- Yönetici hesabınızı koruyun: panelde 2FA'yı açın (/yonetim/hesap). İkinci kişi için "Kullanıcılar" sayfasından kendi hesabını açın.
