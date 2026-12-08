// Yönetim paneli uçtan uca. Önce smoke.mjs çalıştırılmış olmalı (Test Kullanıcı rezervasyonu gerekir).
import { chromium } from "playwright-core";
import { readFileSync, existsSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3200";
const env = readFileSync(".env.local", "utf8");
const U = env.match(/ADMIN_USERNAME=(.*)/)?.[1] ?? "admin", PW = env.match(/ADMIN_PASSWORD=(.*)/)[1];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
let fails = 0;
const ok = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n} ${x}`); if (!c) fails++; };
const browser = await chromium.launch({ executablePath: chrome, headless: true });
const login = async (ctx, u, p) => { const pg = await ctx.newPage(); await pg.goto(base + "/yonetim", { waitUntil: "networkidle" }); await pg.fill("#un", u); await pg.fill("#pw", p); await pg.getByRole("button", { name: "Giriş", exact: true }).click(); await pg.waitForLoadState("networkidle"); return pg; };

const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const a = await login(ctx, U, PW);
await a.getByRole("heading", { name: "Özet" }).waitFor();

// Müşteriler
await a.goto(base + "/yonetim/musteriler", { waitUntil: "networkidle" });
ok("müşteriler: telefon görünüyor", await a.getByText("0532 000 00 00").first().isVisible());
ok("müşteriler: ara/WhatsApp bağlantıları", (await a.locator('a[href="tel:+905320000000"]').count()) > 0 && (await a.locator('a[href^="https://wa.me/905320000000"]').count()) > 0);
await a.fill("#q", "Test Kullan"); await a.getByRole("button", { name: "Ara", exact: true }).click(); await a.waitForURL(/q=/);
ok("müşteriler: arama", await a.getByText("0532 000 00 00").first().isVisible());
const csv = await ctx.request.get(base + "/yonetim/musteriler/export");
const csvText = await csv.text();
ok("müşteriler: CSV indirildi (BOM + telefon)", csv.status() === 200 && csvText.startsWith("\uFEFF") && csvText.includes("905320000000"));
await a.goto(base + "/yonetim/musteriler/905320000000", { waitUntil: "networkidle" });
ok("müşteri detayı: rezervasyon geçmişi", (await a.locator("a[href^='/yonetim/rezervasyonlar/NK']").count()) > 0);

// Rezervasyon detayı: düzenle + ödendi + iade
const href = await a.locator("a[href^='/yonetim/rezervasyonlar/NK']").first().getAttribute("href");
await a.goto(base + href, { waitUntil: "networkidle" });
ok("rezervasyon detayı: kimlik varsayılan maskeli", (await a.getByText("100••••••46").count()) > 0);
await a.getByRole("link", { name: /Kimlik numaralarını göster/ }).click(); await a.waitForURL(/goster=1/);
ok("rezervasyon detayı: kimlik gösterildi", (await a.getByText("10000000146").count()) > 0);
await a.goto(base + href, { waitUntil: "networkidle" });
await a.fill("#note", "e2e notu"); await a.selectOption("#payment", "odendi"); await a.selectOption("#status", "onaylandi"); await a.fill("#refund", "1000");
await a.getByRole("button", { name: "Kaydet", exact: true }).click(); await a.waitForURL(/kaydedildi=1/);
ok("rezervasyon detayı: kaydedildi", (await a.locator("#note").inputValue()) === "e2e notu" && (await a.locator("#payment").inputValue()) === "odendi");
await a.fill("#phone", "123"); await a.getByRole("button", { name: "Kaydet", exact: true }).click();
ok("rezervasyon detayı: geçersiz telefon reddedildi", await a.getByText("geçersiz").first().waitFor({ timeout: 6000 }).then(() => true, () => false));

// Gider + finans
await a.goto(base + "/yonetim/finans/giderler", { waitUntil: "networkidle" });
await a.selectOption("#category", "Rehber"); await a.fill("#description", "E2E rehber ücreti"); await a.fill("#amount", "1.500,50");
await a.getByRole("button", { name: "Gideri Ekle" }).click(); await a.waitForURL(/eklendi=1/);
ok("giderler: gider listede", await a.getByText("E2E rehber ücreti").first().isVisible());
await a.goto(base + "/yonetim/finans", { waitUntil: "networkidle" });
ok("finans: grafik çizildi (SVG)", (await a.locator("svg[role=img] rect").count()) >= 12);
ok("finans: gider toplamı 1.500,50", (await a.getByText("₺1.500,50").count()) > 0 || (await a.getByText("₺1.501").count()) > 0);
ok("finans: gelir görünüyor (ödenen − iade)", (await a.locator("text=Gelir (tahsil edilen)").count()) > 0 && !(await a.locator("text=Gelir (tahsil edilen)").locator("xpath=..").innerText()).includes("₺0\n"));
const net = await a.locator("text=/Net (kâr|zarar)/").first().isVisible();
ok("finans: net kâr/zarar kartı", net);
ok("finans: tur kârlılığı tablosu", (await a.getByText("Tur kârlılığı").count()) > 0);
await a.goto(base + "/yonetim/finans/giderler", { waitUntil: "networkidle" });
await a.locator("tr", { hasText: "E2E rehber ücreti" }).getByRole("button", { name: "Gideri sil" }).click(); await a.waitForTimeout(800);
ok("giderler: silindi", (await a.getByText("E2E rehber ücreti").count()) === 0);

// Operasyon
await a.goto(base + "/yonetim/operasyon", { waitUntil: "networkidle" });
ok("operasyon: hareket listesi", (await a.locator("tbody tr").count()) > 5);
const dep = await a.getByRole("link", { name: /Yolcu listesi/ }).first().getAttribute("href");
await a.goto(base + dep, { waitUntil: "networkidle" });
ok("operasyon: hareket yolcu listesi (biniş grubu)", (await a.getByText(/yolcu\)/).count()) > 0);

// Mesaj durumu
await a.goto(base + "/yonetim/mesajlar", { waitUntil: "networkidle" });
const btn = a.getByRole("button", { name: "Cevaplandı işaretle" }).first();
if (await btn.count()) { await btn.click(); await a.waitForTimeout(800); ok("mesajlar: cevaplandı işaretlendi", (await a.getByText("Cevaplandı", { exact: true }).count()) > 0); }

// Yedek
const bk = await ctx.request.get(base + "/yonetim/sistem/yedek");
const head = (await bk.body()).subarray(0, 15).toString();
ok("yedek: SQLite dosyası indirildi", bk.status() === 200 && head === "SQLite format 3");

// Kullanıcı ve roller
const uname = "muh" + String(Date.now()).slice(-5);
await a.goto(base + "/yonetim/kullanicilar", { waitUntil: "networkidle" });
await a.fill("#username", uname); await a.fill("#name", "Muhasebe Test"); await a.selectOption("#role", "muhasebe"); await a.fill("#password", "Muhasebe-123456");
await a.getByRole("button", { name: "Ekle", exact: true }).click(); await a.waitForURL(/eklendi=1/);
ok("kullanıcılar: muhasebe hesabı eklendi", await a.getByText(uname).first().isVisible());
const m = await login(await browser.newContext({ viewport: { width: 1600, height: 900 } }), uname, "Muhasebe-123456");
await m.getByRole("heading", { name: "Özet" }).waitFor();
ok("muhasebe: menüde Kazanç/Zarar var", await m.getByRole("link", { name: "Kazanç / Zarar" }).first().isVisible());
ok("muhasebe: menüde Kullanıcılar ve Yolcu Listesi yok", (await m.getByRole("link", { name: "Kullanıcılar" }).count()) === 0 && (await m.getByRole("link", { name: "Yolcu Listesi" }).count()) === 0);
await m.goto(base + "/yonetim/kullanicilar"); ok("muhasebe: kullanıcı sayfası engelli", m.url().includes("yetki=1"));
await m.goto(base + "/admin/yolcular"); ok("muhasebe: yolcu/kimlik listesi engelli", m.url().includes("yetki=1"));
ok("muhasebe: yedek 403", (await m.request.get(base + "/yonetim/sistem/yedek")).status() === 403);
ok("muhasebe: excel 403", (await m.request.get(base + "/admin/yolcular/export")).status() === 403);
ok("muhasebe: gider girebilir", (await (await m.goto(base + "/yonetim/finans/giderler")).text()).includes("Gideri Ekle"));
await m.goto(base + "/yonetim/turlar/yeni"); ok("muhasebe: tur ekleme engelli", m.url().includes("yetki=1"));
// pasife alınan kullanıcı giriş yapamaz
await a.goto(base + "/yonetim/kullanicilar", { waitUntil: "networkidle" });
const row = a.locator("tr", { hasText: uname });
await row.locator("select[name=active]").selectOption("0"); await row.getByRole("button", { name: "Kaydet", exact: true }).click(); await a.waitForTimeout(800);
await m.goto(base + "/yonetim"); ok("pasif kullanıcı: oturum geçersiz", (await m.locator("#un").count()) === 1);

// İşlem kaydı
await a.goto(base + "/yonetim/kayitlar", { waitUntil: "networkidle" });
const log = await a.locator("tbody").innerText();
ok("işlem kayıtları: giriş, kimlik görüntüleme, gider, yedek var", ["giris", "kimlik.goruntule", "gider.ekle", "yedek.indir", "kullanici.ekle"].every((k) => log.includes(k)));
ok("işlem kayıtları: kimlik numarası yazılmamış", !log.includes("10000000146"));

await browser.close();
console.log(fails ? `\n${fails} test BAŞARISIZ` : "\nTüm yönetim kontrolleri geçti");
process.exit(fails ? 1 : 0);
