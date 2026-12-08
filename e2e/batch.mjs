// Toplu güncelleme uçtan uca: kontenjan, yönetici rezervasyonu, yolcu/tarih düzenleme, iptal talebi, bülten, yedek, KVKK, fotoğraf.
// Sunucu: FX_SOURCE=off npx next start -p 3200   (taze .data ile)   Çalıştırma: node e2e/batch.mjs http://localhost:3200
import { chromium } from "playwright-core";
import { readFileSync, existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import sharp from "sharp";

const base = process.argv[2] ?? "http://localhost:3200";
const env = readFileSync(".env.local", "utf8");
const U = env.match(/ADMIN_USERNAME=(.*)/)?.[1] ?? "admin", PW = env.match(/ADMIN_PASSWORD=(.*)/)[1];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
let fails = 0;
const ok = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n} ${x}`); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const genTc = (seed) => { // geçerli T.C. kimlik no üretir
  const d = String(seed).padStart(9, "1").slice(0, 9).split("").map(Number); d[0] = d[0] || 1;
  const d10 = (((d[0] + d[2] + d[4] + d[6] + d[8]) * 7 - (d[1] + d[3] + d[5] + d[7])) % 10 + 10) % 10;
  const d11 = (d.reduce((a, b) => a + b, 0) + d10) % 10;
  return [...d, d10, d11].join("");
};
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const a = await ctx.newPage();
await a.goto(base + "/yonetim", { waitUntil: "networkidle" });
await a.fill("#un", U); await a.fill("#pw", PW); await a.getByRole("button", { name: /Giriş/ }).click();
await a.getByRole("heading", { name: "Özet" }).waitFor();

// ---- Kontenjan ve tarihler ----
await a.goto(base + "/yonetim/kontenjan", { waitUntil: "networkidle" });
const slug = await a.locator("input[name=slug]").first().inputValue();
const firstDate = await a.locator("form:has(input[name=capacity]) input[name=date]").first().inputValue();
const row = a.locator("form:has(input[name=capacity])").first();
await row.locator("input[name=capacity]").fill("2");
await row.getByRole("button", { name: "Kaydet" }).click();
await sleep(1200);
await a.reload({ waitUntil: "networkidle" });
ok("kontenjan: tarih kontenjanı kaydedildi", (await a.locator("form:has(input[name=capacity]) input[name=capacity]").first().inputValue()) === "2");
const extra = new Date(Date.now() + 500 * 86400000).toISOString().slice(0, 10);
await a.locator("form:has(input[name=slug]) input[type=date]").first().fill(extra);
await a.getByRole("button", { name: "Ekle", exact: true }).first().click();
await a.waitForURL(/eklendi=1/);
ok("kontenjan: ek hareket tarihi eklendi", (await a.getByText("elle eklendi").count()) > 0);
await a.goto(base + `/turlar/${slug}`, { waitUntil: "networkidle" });
ok("tur sayfası: ek tarih satışta", (await a.content()).includes(new Date(extra).getFullYear().toString()));

// ---- Yönetici müşteri adına rezervasyon ----
const book = async (adults, names, tcs, phone, paid) => {
  await a.goto(base + "/yonetim/rezervasyonlar/yeni", { waitUntil: "networkidle" });
  await a.locator("select").nth(1).selectOption(firstDate);
  await a.getByLabel("Yetişkin").fill(String(adults));
  await a.getByLabel("Cep telefonu").fill(phone);
  await a.getByLabel("E-posta").fill("telefon@example.com");
  await a.getByLabel("Biniş noktası").selectOption({ index: 1 });
  for (let i = 0; i < adults; i++) {
    await a.getByLabel(/yolcu ad soyad/).nth(i).fill(names[i]);
    await a.getByLabel("Kimlik / pasaport no").nth(i).fill(tcs[i]);
  }
  if (paid) await a.getByLabel(/Ödeme alındı/).check();
  await a.getByRole("button", { name: "Rezervasyonu oluştur" }).click();
};
await book(1, ["Ayşe Yılmaz"], [genTc(123456789)], "05321112233", true);
await a.getByText(/Rezervasyon oluşturuldu: NK/).waitFor({ timeout: 10000 });
const code = (await a.getByText(/Rezervasyon oluşturuldu: NK/).innerText()).match(/NK[0-9A-F]{14}/)[0];
ok("yönetici rezervasyonu oluşturuldu", !!code, code);
await book(2, ["Ali Veli", "Veli Ali"], [genTc(223456789), genTc(323456789)], "05329998877", false);
ok("kontenjan 2 iken 2. rezervasyon (1 yer kaldı) reddedildi", await a.getByText(/yalnızca 1 kişilik yer kaldı/).waitFor({ timeout: 8000 }).then(() => true, () => false));

// ---- Detay: ödendi, yolcu düzenleme, tarih taşıma ----
await a.goto(base + `/yonetim/rezervasyonlar/${code}`, { waitUntil: "networkidle" });
ok("detay: ödendi/onaylı işaretlendi", (await a.locator("#payment").inputValue()) === "odendi" && (await a.locator("#status").inputValue()) === "onaylandi");
await a.locator("#name_0").fill("Ayşe Kaya");
await a.getByRole("button", { name: "Yolcuları kaydet" }).click(); await a.waitForURL(/kaydedildi=1/);
ok("yolcu adı güncellendi", (await a.locator("#name_0").inputValue()) === "Ayşe Kaya" && (await a.locator("#name").inputValue()) === "Ayşe Kaya");
await a.locator("#id_0").fill("12345678901"); await a.getByRole("button", { name: "Yolcuları kaydet" }).click();
ok("geçersiz T.C. reddedildi", await a.getByText(/geçersiz/).first().waitFor({ timeout: 6000 }).then(() => true, () => false));
const opts = await a.locator("#mdate option").evaluateAll((o) => o.map((x) => x.value));
await a.locator("#mdate").selectOption(opts[0]);
await a.getByRole("button", { name: "Taşı" }).click(); await a.waitForURL(/kaydedildi=1/);
const moved = new DatabaseSync(".data/app.db", { readOnly: true }).prepare("SELECT departure FROM reservations WHERE code = ?").get(code)?.departure;
ok("rezervasyon başka tarihe taşındı", moved === opts[0] && moved !== firstDate, moved);

// ---- Müşteri iptal talebi ----
const c = await ctx.newPage();
await c.goto(base + `/rezervasyon/${code}`, { waitUntil: "networkidle" });
await c.getByRole("button", { name: /iptal etmek istiyorum/ }).click();
await c.getByLabel(/İptal nedeni/).fill("Plan değişti");
await c.getByRole("button", { name: "İptal talebi gönder" }).click();
ok("müşteri: iptal talebi alındı", await c.getByText(/İptal talebiniz alındı/).first().waitFor({ timeout: 8000 }).then(() => true, () => false));
await a.goto(base + `/yonetim/rezervasyonlar/${code}`, { waitUntil: "networkidle" });
ok("yönetici: iptal talebi uyarısı + öneri", (await a.getByText(/Müşteri iptal talebi/).count()) > 0 && (await a.getByText(/önerilen iade/).count()) > 0);
await a.locator("#crefund").fill("500");
await a.getByRole("button", { name: /İptal et ve iadeyi kaydet/ }).click(); await a.waitForURL(/kaydedildi=1/);
await a.goto(base + `/yonetim/rezervasyonlar/${code}`, { waitUntil: "networkidle" });
ok("iptal onaylandı, durum iptal + iade", (await a.locator("#status").inputValue()) === "iptal" && (await a.locator("#payment").inputValue()) === "iade" && Number((await a.locator("#refund").inputValue()).replace(",", ".")) > 0);
await c.reload({ waitUntil: "networkidle" });
ok("müşteri sayfası: iptal edildi bilgisi", (await c.getByText(/Bu rezervasyon iptal edilmiştir/).count()) > 0);

// ---- Bülten: bot süzgeci, abone, toplu e-posta, abonelikten çık ----
const h = await ctx.newPage();
await h.goto(base, { waitUntil: "networkidle" });
await h.fill("#bulten-eposta", "bot@example.com");
await h.evaluate(() => { document.querySelector("input[name=website]").value = "http://spam.example"; });
await sleep(2500); await h.getByRole("button", { name: "Abone Ol" }).click(); await sleep(800);
await h.goto(base, { waitUntil: "networkidle" });
await h.fill("#bulten-eposta", "insan@example.com"); await sleep(2500);
await h.getByRole("button", { name: "Abone Ol" }).click();
ok("bülten: gerçek abone kabul edildi", await h.getByText("Teşekkürler, kaydınız alındı.").waitFor({ timeout: 6000 }).then(() => true, () => false));
await a.goto(base + "/yonetim/aboneler", { waitUntil: "networkidle" });
ok("bülten: bot kaydı yok, insan kaydı var", (await a.getByText("bot@example.com").count()) === 0 && (await a.getByText("insan@example.com").count()) > 0);
await a.fill("#subject", "Yaz fırsatları"); await a.fill("#body", "Merhaba, yeni turlar yayında."); await a.getByLabel(/onaylıyorum/).check();
await a.getByRole("button", { name: "Gönder", exact: true }).click(); await a.waitForURL(/hata=/);
ok("bülten: SMTP yoksa açık hata", (await a.getByText(/SMTP_HOST tanımlı değil/).count()) > 0);
const dbh = new DatabaseSync(".data/app.db", { readOnly: true });
const token = dbh.prepare("SELECT token FROM subscribers WHERE email = 'insan@example.com'").get()?.token;
ok("abone tokeni üretildi", /^[0-9a-f]{32}$/.test(token ?? ""));
await h.goto(base + `/bulten/iptal?t=${token}`, { waitUntil: "networkidle" });
await h.getByRole("button", { name: "Abonelikten çık" }).click();
ok("abonelikten çıkıldı", await h.getByText(/Aboneliğiniz sonlandırıldı/).waitFor({ timeout: 6000 }).then(() => true, () => false));
ok("abone silindi", !dbh.prepare("SELECT 1 AS x FROM subscribers WHERE email = 'insan@example.com'").get());

// ---- Yedek ----
await a.goto(base + "/yonetim/sistem", { waitUntil: "networkidle" });
ok("sistem: kur kaynağı örnek (FX_SOURCE=off)", (await a.getByText(/ÖRNEK kur/).count()) > 0);
await a.getByRole("button", { name: "Şimdi yedek al" }).click(); await a.waitForURL(/yedeklendi=1/);
const bk = await a.locator("a[href^='/yonetim/sistem/yedek/nigkoc-']").first().getAttribute("href");
ok("yedek listede", !!bk, bk);
const dl = await ctx.request.get(base + bk);
const buf = await dl.body();
ok("yedek indirilebilir (SQLite başlığı)", dl.status() === 200 && buf.subarray(0, 15).toString() === "SQLite format 3");
ok("yedek adı doğrulaması (yol gezintisi yok)", (await ctx.request.get(base + "/yonetim/sistem/yedek/..%2F..%2Fapp.db")).status() === 404);

// ---- KVKK anonimleştirme ----
await a.goto(base + "/yonetim/musteriler/905321112233", { waitUntil: "networkidle" });
await a.fill("#onay", "yanlis"); await a.getByRole("button", { name: "Anonimleştir" }).click();
ok("KVKK: onay metni olmadan reddedildi", await a.getByText(/Onay için ANONIMLESTIR yazın\./).waitFor({ timeout: 6000 }).then(() => true, () => false));
await a.fill("#onay", "ANONIMLESTIR"); await a.getByRole("button", { name: "Anonimleştir" }).click(); await a.waitForURL(/anonim=1/);
await a.goto(base + `/yonetim/rezervasyonlar/${code}`, { waitUntil: "networkidle" });
ok("KVKK: ad ve kimlik silindi", (await a.locator("#name").inputValue()) === "Anonim" && (await a.getByText("Ayşe Kaya").count()) === 0);
const rowDb = dbh.prepare("SELECT id_no_enc, email, anonymized FROM reservations WHERE code = ?").get(code);
ok("KVKK: veritabanında kimlik yok, işaretli", rowDb.id_no_enc === null && rowDb.email.endsWith(".invalid") && rowDb.anonymized === 1);

// ---- Tur fotoğrafı yükleme ----
const png = await sharp({ create: { width: 2400, height: 1500, channels: 3, background: { r: 30, g: 90, b: 160 } } }).png().toBuffer();
await a.goto(base + `/yonetim/turlar/${slug}`, { waitUntil: "networkidle" });
await a.setInputFiles("#newPhotos", { name: "test.png", mimeType: "image/png", buffer: png });
await a.getByRole("button", { name: "Kaydet", exact: true }).click(); await a.waitForURL(/kaydedildi=1/);
await a.goto(base + `/yonetim/turlar/${slug}`, { waitUntil: "networkidle" });
const src = await a.locator("img[alt='Yüklü tur fotoğrafı']").first().getAttribute("src");
const fname = decodeURIComponent(src).match(/[0-9a-f]{16}\.webp/)?.[0];
ok("foto: yüklendi ve forma geldi", !!fname, fname);
const img = await ctx.request.get(base + `/api/foto/${fname}`);
const meta = await sharp(await img.body()).metadata();
ok("foto: WebP, 1600px'e küçüldü", img.status() === 200 && meta.format === "webp" && meta.width === 1600, `${meta.format} ${meta.width}`);
ok("foto: geçersiz ad 404", (await ctx.request.get(base + "/api/foto/../x.webp")).status() === 404 && (await ctx.request.get(base + "/api/foto/0000000000000000.webp")).status() === 404);
await a.goto(base + `/turlar/${slug}`, { waitUntil: "networkidle" });
ok("foto: tur sayfasında yüklenen görsel", (await a.content()).includes(fname.slice(0, 16)));
// sahte dosya
await a.goto(base + `/yonetim/turlar/${slug}`, { waitUntil: "networkidle" });
await a.setInputFiles("#newPhotos", { name: "x.png", mimeType: "image/png", buffer: Buffer.from("bu bir resim degil") });
await a.getByRole("button", { name: "Kaydet", exact: true }).click(); await a.waitForURL(/hata=/);
ok("foto: resim olmayan dosya reddedildi", (await a.getByText(/geçerli bir görsel değil/).count()) > 0);
await a.goto(base + `/yonetim/turlar/${slug}`, { waitUntil: "networkidle" });
await a.getByLabel("Kaldır").first().check(); await a.getByRole("button", { name: "Kaydet", exact: true }).click(); await a.waitForURL(/kaydedildi=1/);
ok("foto: kaldırıldı (dosya silindi)", (await ctx.request.get(base + `/api/foto/${fname}`)).status() === 404);

// ---- Denetim kaydı ----
await a.goto(base + "/yonetim/kayitlar", { waitUntil: "networkidle" });
const log = await a.content();
ok("işlem kayıtları: yeni eylemler yazıldı", ["rezervasyon.olustur", "kvkk.anonimlestir", "iptal-talebi.onayla", "kontenjan.guncelle", "yedek.al"].every((k) => log.includes(k)));

await browser.close();
console.log(fails ? `\n${fails} test BAŞARISIZ` : "\nTüm toplu güncelleme testleri geçti");
process.exit(fails ? 1 : 0);
