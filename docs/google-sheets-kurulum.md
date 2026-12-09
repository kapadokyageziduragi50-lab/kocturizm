# Google Sheets otomatik kayıt kurulumu

Her rezervasyonda site, `GOOGLE_SHEETS_WEBHOOK_URL` adresine aşağıdaki JSON'u POST eder
(ödeme durumu yönetimden değişince aynı kayıt tekrar gönderilir, `Rezervasyon Kodu` ile güncellenir).

```json
{
  "Rezervasyon Kodu": "NK1A2B3C4D5E6F",
  "Kayıt Tarihi": "07.12.2026 23:41",
  "Tur Adı": "Uçaklı GAP Turu: ...",
  "Tur Tarihi": "26.03.2027",
  "Yolcu Adı Soyadı": "Ayşe Yılmaz",
  "TC/Pasaport No": "10000000146",
  "Telefon": "905320000000",
  "Kişi Sayısı": 2,
  "Biniş Noktası": "İstanbul Havalimanı (IST)",
  "Toplam Tutar": 43800,
  "Ödeme Durumu": "Ödeme Bekleniyor"
}
```

## Adımlar
1. Yeni bir Google E-Tablo açın → **Uzantılar → Apps Script**.
2. Aşağıdaki kodu yapıştırın, `SECRET` değerini `.env.local` içindeki `GOOGLE_SHEETS_WEBHOOK_SECRET` ile aynı yapın (kullanmayacaksanız boş bırakın).
3. **Dağıt → Yeni dağıtım → Web uygulaması**; *Erişimi olanlar: Herkes* seçin. Verilen `https://script.google.com/macros/s/.../exec` adresini `GOOGLE_SHEETS_WEBHOOK_URL` olarak `.env.local`'e yazın ve siteyi yeniden başlatın.

```js
const SECRET = ""; // GOOGLE_SHEETS_WEBHOOK_SECRET ile aynı
const HEADERS = ["Rezervasyon Kodu", "Kayıt Tarihi", "Tur Adı", "Tur Tarihi", "Yolcu Adı Soyadı", "Doğum Tarihi", "TC/Pasaport No", "Telefon", "Kişi Sayısı", "Biniş Noktası", "Oda Tipi", "Toplam Tutar", "Ödeme Durumu", "Para Birimi", "Diğer Yolcular"];

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (SECRET && d.secret !== SECRET) return out({ ok: false, error: "yetkisiz" });
  const sh = SpreadsheetApp.getActiveSheet();
  if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
  const row = HEADERS.map((h) => d[h] ?? "");
  const codes = sh.getRange(2, 1, Math.max(sh.getLastRow() - 1, 1), 1).getValues().flat();
  const i = codes.indexOf(d["Rezervasyon Kodu"]);
  // TC/Telefon başındaki sıfır/büyük sayı bozulmasın diye metin biçimi
  const r = i >= 0 ? i + 2 : sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, row.length).setNumberFormat("@").setValues([row]);
  sh.getRange(r, 8).setNumberFormat("0"); sh.getRange(r, 10).setNumberFormat('#,##0 "₺"');
  sh.getRange(r, 8).setValue(Number(d["Kişi Sayısı"])); sh.getRange(r, 10).setValue(Number(d["Toplam Tutar"]));
  return out({ ok: true });
}
const out = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
```

## Güvenlik / KVKK notları
- Tabloda T.C. kimlik / pasaport numarası bulunur: tabloyu yalnızca yetkili kişilerle paylaşın, paylaşım bağlantısını herkese açmayın.
- Site metin hücrelerinin başına `=`, `+`, `-`, `@` ile başlayanlarda `'` ekleyerek formül enjeksiyonunu engeller.
- Web uygulaması URL'sini gizli tutun; mümkünse `GOOGLE_SHEETS_WEBHOOK_SECRET` kullanın.
- Veritabanında kimlik/pasaport numarası AES-256-GCM ile şifreli saklanır (`DATA_ENCRYPTION_KEY`).
- KVKK aydınlatma metnine bu verilerin işlenme amacını ve Google'a aktarımını eklemeyi unutmayın.


## Çok yolculu rezervasyon
Rezervasyonda birden fazla yolcu varsa web kancası gövdesine ek bir alan gelir: `"Diğer Yolcular"` ("Ad Soyad (TC/Pasaport); ..."). Betiğe bir sütun ekleyip `d["Diğer Yolcular"]` değerini yazabilirsiniz. Excel indirmede ise her yolcu ayrı satırdır.
