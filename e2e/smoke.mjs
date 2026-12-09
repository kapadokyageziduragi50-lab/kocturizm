// Uçtan uca duman testi: node e2e/smoke.mjs [baseUrl] [ekranGoruntuKlasoru]
import { chromium } from "playwright-core";
import { readFileSync, mkdirSync } from "node:fs";
import http from "node:http";
import * as XLSX from "xlsx";

// Sahte Google Sheets web kancası alıcısı (sunucu GOOGLE_SHEETS_WEBHOOK_URL=http://localhost:4010 ile başlatılmışsa dolar)
const received = [];
const hook = http.createServer((req, res) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => { try { received.push(JSON.parse(b)); } catch {} res.end("{}"); }); }).listen(4010);

const base = process.argv[2] ?? "http://localhost:3200";
const shots = process.argv[3] ?? "e2e/shots";
mkdirSync(shots, { recursive: true });
const adminUser = readFileSync(".env.local", "utf8").match(/ADMIN_USERNAME=(.*)/)?.[1] ?? "admin";
const adminPw = readFileSync(".env.local", "utf8").match(/ADMIN_PASSWORD=(.*)/)?.[1];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find((p) => { try { readFileSync(p); return true; } catch { return false; } });

let failed = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "PASS" : "FAIL"}  ${name} ${extra}`); if (!cond) failed++; };

const browser = await chromium.launch({ executablePath: chrome, headless: true });
const email = `test${Date.now()}@example.com`;

// 1) Görsel + taşma kontrolü (masaüstü ve mobil)
for (const [label, vp] of [["desktop", { width: 1440, height: 900 }], ["mobile", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport: vp });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  for (const [name, url] of [["home", "/"], ["turlar", "/turlar"], ["turlar-gap", "/turlar?grup=yurtici&kategori=gap"], ["detay", "/turlar/gap-mardin-sanliurfa-nemrut-ucakli"], ["kampanyalar", "/kampanyalar"], ["iletisim", "/iletisim"]]) {
    await page.goto(base + url, { waitUntil: "networkidle" });
    await page.evaluate(() => localStorage.setItem("nigkoc-cerez", "zorunlu"));
    await page.reload({ waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    ok(`${label} ${name}: yatay taşma yok`, overflow <= 1, `(fark ${overflow}px)`);
    await page.screenshot({ path: `${shots}/${label}-${name}.png`, fullPage: true });
  }
  ok(`${label}: konsol/sayfa hatası yok`, errors.length === 0, errors.slice(0, 2).join(" | "));
  await ctx.close();
}

// 2) Üyelik + rezervasyon akışı
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.evaluate(() => localStorage.setItem("nigkoc-cerez", "zorunlu"));
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("button", { name: "Giriş Yap / Üye Ol" }).first().click();
await page.getByRole("button", { name: "Üye Ol" }).first().click();
await page.fill("#ad", "Test");
await page.fill("#soyad", "Kullanıcı");
await page.fill("#tel", "0532 111 22 33");
await page.fill("#eposta", email);
await page.fill("#sifre", "sifre12345");
await page.getByRole("button", { name: "HEMEN ÜYE OL" }).click();
await page.getByText("Test", { exact: false }).first().waitFor({ timeout: 8000 }).catch(() => {});
ok("üyelik: başlıkta ad görünüyor", await page.getByRole("link", { name: "Test" }).first().isVisible().catch(() => false));

await page.goto(base + "/turlar/gap-mardin-sanliurfa-nemrut-ucakli", { waitUntil: "networkidle" });
const panel = page.locator("#rezervasyon-masaustu");
// en çok yeri olan tarihi seç (testin tekrar çalıştırılabilmesi için)
const rows = page.locator("#tarihler tbody tr");
await rows.first().waitFor();
const n = await rows.count();
let best = -1, bestSeats = 0;
for (let i = 0; i < n; i++) { const m = (await rows.nth(i).locator("td").nth(2).innerText()).match(/(\d+)/); const s = m ? Number(m[1]) : 0; if (s > bestSeats) { best = i; bestSeats = s; } }
ok("müsait tarih bulundu", best >= 0, `(${bestSeats} kişilik)`);
const before = await rows.nth(best).locator("td").nth(2).innerText();
await rows.nth(best).getByRole("button", { name: "Bu Tarihi Seç" }).click();
await page.waitForTimeout(200);
await panel.getByRole("link", { name: "Rezervasyona Devam Et" }).click();
await page.waitForURL(new RegExp("/rezervasyon/gap-mardin"));
await page.getByLabel("1. yetişkin adı soyadı").fill("Test Kullanıcı");
await page.getByLabel("1. yetişkin T.C. Kimlik No").fill("10000000146");
await page.getByLabel("2. yetişkin adı soyadı").fill("İkinci Yolcu");
await page.getByLabel("2. yetişkin T.C. Kimlik No").fill("10000001068");
await page.getByLabel("Telefon", { exact: true }).fill("0532 000 00 00");
await page.getByLabel("E-posta", { exact: true }).fill(email);
await page.getByLabel(/Havale/).check();
await page.getByLabel(/Paket Tur Sözleşmesi/).check(); await page.getByLabel(/KVKK Aydınlatma/).check();
await page.getByRole("button", { name: "Rezervasyonu Tamamla" }).click();
await page.waitForURL((u) => /NK[0-9A-F]{14}/.test(u.href), { timeout: 10000 });
const code = page.url().match(/NK[0-9A-F]{14}/)[0];
ok("rezervasyon: kod üretildi", /^NK[0-9A-F]{14}$/.test(code), code);
// Arka plan Google Sheets gönderimi
for (let i = 0; i < 20 && !received.some((p) => p["Rezervasyon Kodu"] === code); i++) await page.waitForTimeout(250);
const hookBody = received.find((p) => p["Rezervasyon Kodu"] === code);
if (hookBody) {
  const keys = ["Kayıt Tarihi", "Tur Adı", "Tur Tarihi", "Yolcu Adı Soyadı", "TC/Pasaport No", "Telefon", "Kişi Sayısı", "Biniş Noktası", "Toplam Tutar", "Ödeme Durumu", "Para Birimi"];
  ok("webhook: 11 sütun JSON olarak geldi", keys.every((k) => k in hookBody), JSON.stringify(Object.keys(hookBody).length));
  ok("webhook: telefon 905XXXXXXXXX", hookBody["Telefon"] === "905320000000", hookBody["Telefon"]);
  ok("webhook: TC doğru, ödeme bekleniyor", hookBody["TC/Pasaport No"] === "10000000146" && hookBody["Ödeme Durumu"] === "Ödeme Bekleniyor");
} else console.log("SKIP  webhook (sunucu GOOGLE_SHEETS_WEBHOOK_URL=http://localhost:4010 ile başlatılmadı)");
await page.waitForTimeout(800);
await page.goto(base + "/turlar/gap-mardin-sanliurfa-nemrut-ucakli", { waitUntil: "networkidle" });
const after = await page.locator("#tarihler tbody tr").nth(best).locator("td").nth(2).innerText();
ok("kontenjan düştü", before !== after, `(${before} → ${after})`);


await page.goto(`${base}/rezervasyon/${code}`, { waitUntil: "networkidle" });
ok("rezervasyon sayfası kodu gösteriyor", await page.getByText(code).first().isVisible());
await page.screenshot({ path: `${shots}/rezervasyon.png`, fullPage: true });
await page.goto(base + "/hesabim", { waitUntil: "networkidle" });
ok("hesabım: rezervasyon listeleniyor", await page.getByText(code).first().isVisible());

// 3) Mesaj + bülten
await page.goto(base + "/iletisim", { waitUntil: "networkidle" });
await page.fill("#c-ad", "Mesaj Test"); await page.fill("#c-tel", "0532 111 22 33"); await page.fill("#c-mail", email); await page.fill("#c-msg", "Merhaba, bilgi almak istiyorum.");
await page.getByRole("checkbox").check();
await page.getByRole("button", { name: "Gönder" }).click();
ok("iletişim formu kaydedildi", await page.getByText("Mesajınız alındı").waitFor({ timeout: 8000 }).then(() => true, () => false));
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.fill("#bulten-eposta", email);
await page.getByRole("button", { name: "Abone Ol" }).click();
ok("bülten kaydı", await page.getByText("kaydınız alındı").waitFor({ timeout: 8000 }).then(() => true, () => false));

// 3b) Favori + karşılaştırma + son bakılanlar
await page.goto(base + "/turlar", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /favorilere ekle/ }).first().click();
ok("favori: başlıkta sayaç 1", await page.getByRole("link", { name: "Favorilerim (1)" }).waitFor({ timeout: 5000 }).then(() => true, () => false));
await page.getByRole("button", { name: /karşılaştırmaya ekle/ }).nth(0).click();
await page.getByRole("button", { name: /karşılaştırmaya ekle/ }).nth(0).click();
await page.goto(base + "/karsilastir", { waitUntil: "networkidle" });
ok("karşılaştırma: 2 tur yan yana", (await page.locator("thead th").count()) === 3);
await page.goto(base + "/favoriler", { waitUntil: "networkidle" });
ok("favoriler: kart listeleniyor", await page.locator("a[href^='/turlar/']").first().isVisible());
await page.goto(base + "/turlar/gap-mardin-sanliurfa-nemrut-ucakli", { waitUntil: "networkidle" });
await page.goto(base + "/", { waitUntil: "networkidle" });
ok("son baktıklarınız bölümü", await page.getByRole("heading", { name: "Son Baktıklarınız" }).isVisible());

// 4) Yönetim paneli
const admin = await (await browser.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
await admin.goto(base + "/yonetim", { waitUntil: "networkidle" });
await admin.fill("#un", adminUser); await admin.fill("#pw", "yanlis-parola"); await admin.getByRole("button", { name: "Giriş", exact: true }).click();
ok("yönetim: yanlış parola reddedildi", await admin.getByText("parola hatalı").waitFor({ timeout: 8000 }).then(() => true, () => false));
await admin.fill("#un", adminUser); await admin.fill("#pw", adminPw); await admin.getByRole("button", { name: "Giriş", exact: true }).click();
await admin.getByRole("heading", { name: "Özet" }).waitFor({ timeout: 8000 });
await admin.goto(base + "/yonetim/rezervasyonlar", { waitUntil: "networkidle" });
ok("yönetim: rezervasyon listede", await admin.getByText(code).first().waitFor({ timeout: 8000 }).then(() => true, () => false));
await admin.screenshot({ path: `${shots}/yonetim.png`, fullPage: true });

// Tur yönetimi: oluştur → sitede görünür → pasif → sil
await admin.goto(base + "/yonetim/turlar/yeni", { waitUntil: "networkidle" });
await admin.fill("input[name=slug]", "e2e-test-turu"); await admin.fill("input[name=title]", "E2E Deneme Turu Safranbolu");
await admin.fill("input[name=destination]", "Safranbolu"); await admin.fill("input[name=region]", "Batı Karadeniz"); await admin.fill("input[name=departureCity]", "Ankara"); await admin.fill("input[name=hotel]", "3* otel");
await admin.fill("textarea[name=summary]", "Deneme turu özeti metni."); await admin.fill("input[name=nights]", "1"); await admin.fill("input[name=price]", "2500");
await admin.fill("input[name=departureDays]", "06-12, 07-10"); await admin.fill("input[name=capacity]", "7");
await admin.fill("textarea[name=itinerary]", "Gün 1 | Gezi\nGün 2 | Dönüş"); await admin.fill("textarea[name=included]", "Ulaşım\nKonaklama");
await admin.getByRole("button", { name: "Kaydet" }).click(); await admin.waitForURL(/kaydedildi=1/);
const tp = await admin.request.get(base + "/turlar/e2e-test-turu");
ok("tur yönetimi: yeni tur sitede açılıyor", tp.status() === 200 && (await tp.text()).includes("E2E Deneme Turu Safranbolu"));
ok("tur yönetimi: kontenjan 7 koltuk", (await (await admin.request.get(base + "/turlar/e2e-test-turu")).text()).includes("7"));
await admin.goto(base + "/yonetim/turlar/yeni", { waitUntil: "networkidle" });
await admin.fill("input[name=slug]", "Gecersiz Adres"); await admin.evaluate(() => document.querySelectorAll("form").forEach((f) => (f.noValidate = true))); await admin.getByRole("button", { name: "Kaydet" }).click();
ok("tur yönetimi: geçersiz adres reddedildi", await admin.getByText("yalnızca küçük harf").waitFor({ timeout: 6000 }).then(() => true, () => false));
await admin.goto(base + "/yonetim/turlar", { waitUntil: "networkidle" });
await admin.locator("tr", { hasText: "E2E Deneme Turu" }).getByRole("button", { name: "Yayında" }).click();
await admin.waitForTimeout(800);
ok("tur yönetimi: pasif tur sitede görünmez", (await (await admin.request.get(base + "/turlar/e2e-test-turu")).text()).includes("Aradığınız sayfa bulunamadı"));
await admin.goto(base + "/yonetim/turlar/e2e-test-turu", { waitUntil: "networkidle" });
await admin.getByRole("button", { name: "Turu Sil" }).click(); await admin.waitForURL(/kaydedildi=1/);
ok("tur yönetimi: silindi", (await admin.locator("tr", { hasText: "E2E Deneme Turu" }).count()) === 0);

// Yolcu listesi + Excel indirme
await admin.goto(base + "/admin/yolcular", { waitUntil: "networkidle" });
ok("yolcular: tablo ve kayıt", await admin.getByText("Test Kullanıcı").first().isVisible());
ok("yolcular: TC ekranda maskeli", await admin.getByText("100••••••46").first().isVisible());
await admin.selectOption("#tur", "gap-mardin-sanliurfa-nemrut-ucakli"); await admin.getByRole("button", { name: "Filtrele" }).click();
await admin.waitForURL(/tur=gap-mardin/);
const [dl] = await Promise.all([admin.waitForEvent("download"), admin.getByRole("link", { name: /Excel \(\.xlsx\) İndir/ }).click()]);
ok("excel: dosya adı .xlsx", /^yolcular-gap-mardin-sanliurfa-nemrut-ucakli-\d{4}-\d{2}-\d{2}\.xlsx$/.test(dl.suggestedFilename()), dl.suggestedFilename());
const path = await dl.path();
const wbk = XLSX.read(readFileSync(path), { cellStyles: true });
const ws = wbk.Sheets["Yolcular"];
const aoa = XLSX.utils.sheet_to_json(ws, { header: 1 });
ok("excel: başlık satırı 11 sütun", aoa[0]?.length === 11 && aoa[0][4] === "TC/Pasaport No", String(aoa[0]?.length));
ok("excel: yalnızca seçili tur", aoa.slice(1).every((r) => String(r[1]).includes("GAP")), `(${aoa.length - 1} satır)`);
ok("excel: 2. yolcu ayrı satırda", aoa.slice(1).some((r) => r[3] === "İkinci Yolcu" && r[4] === "10000001068" && !r[8]));
ok("excel: telefon 905… metin, TC doğru", aoa.slice(1).some((r) => r[5] === "905320000000" && r[4] === "10000000146"));
ok("excel: sütun genişlikleri ayarlı", (ws["!cols"] ?? []).length === 11 && ws["!cols"][1].wch >= 40);
const anonDl = await (await browser.newContext()).request.get(base + "/admin/yolcular/export");
ok("excel: yetkisiz indirme 401", anonDl.status() === 401);
const anonSync = await (await browser.newContext()).request.post(base + "/api/sync-excel", { data: { code: code } });
ok("sync-excel: yetkisiz çağrı 401", anonSync.status() === 401);
const adminSync = await admin.request.post(base + "/api/sync-excel", { data: { code } });
ok("sync-excel: yönetici çağrısı başarılı", adminSync.status() === 200);

// Yetkisiz kullanıcı yönetimi göremez
const anon = await (await browser.newContext()).newPage();
await anon.goto(base + "/yonetim", { waitUntil: "networkidle" });
ok("yönetim: yetkisiz erişim giriş formu gösterir", await anon.locator("#pw").isVisible());

await browser.close();
hook.close();
console.log(failed ? `\n${failed} test BAŞARISIZ` : "\nTüm kontroller geçti");
process.exit(failed ? 1 : 0);
