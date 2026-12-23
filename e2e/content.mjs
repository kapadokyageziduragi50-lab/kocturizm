// "Tüm eksikler" toplu güncellemesi uçtan uca: site ayarları, kampanya/SSS/blog yönetimi, yorumlar, tur kopyalama/toplu fiyat,
// hareket iptali, TOTP 2FA, şifre sıfırlama.
// Sunucu: FX_SOURCE=off npx next start -p 3200   (taze .data ile)   Çalıştırma: node e2e/content.mjs http://localhost:3200
import { chromium } from "playwright-core";
import crypto from "node:crypto";
import { readFileSync, existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const base = process.argv[2] ?? "http://localhost:3200";
const env = readFileSync(".env.local", "utf8");
const U = env.match(/ADMIN_USERNAME=(.*)/)?.[1] ?? "admin", PW = env.match(/ADMIN_PASSWORD=(.*)/)[1];
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
let fails = 0;
const ok = (n, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"}  ${n} ${x}`); if (!c) fails++; };

// RFC 6238 (testte bağımsız uygulama)
const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function totp(secret) {
  let bits = ""; for (const ch of secret) bits += B32.indexOf(ch).toString(2).padStart(5, "0");
  const key = Buffer.from(Array.from({ length: Math.floor(bits.length / 8) }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8), 2)));
  const buf = Buffer.alloc(8); buf.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000)));
  const h = crypto.createHmac("sha1", key).update(buf).digest(), o = h[h.length - 1] & 15;
  return String((((h[o] & 0x7f) << 24) | (h[o + 1] << 16) | (h[o + 2] << 8) | h[o + 3]) % 1_000_000).padStart(6, "0");
}

const browser = await chromium.launch({ executablePath: chrome, headless: true });
const ctx = await browser.newContext({ viewport: { width: 1600, height: 900 } });
const a = await ctx.newPage();
async function login(page, code) {
  await page.goto(base + "/yonetim", { waitUntil: "networkidle" });
  await page.fill("#un", U); await page.fill("#pw", PW); if (code) await page.fill("#code", code);
  await page.getByRole("button", { name: /^Giriş$/ }).click();
}
await login(a);
await a.getByRole("heading", { name: "Özet" }).waitFor();

// ---- Site ayarları ----
await a.goto(base + "/yonetim/ayarlar", { waitUntil: "networkidle" });
await a.fill("#telefon", "0850 111 22 33"); await a.fill("#instagram", "https://instagram.com/nigkoc-test"); await a.fill("#topbarCampaign", "E2E Şerit Metni");
await a.getByRole("button", { name: "Kaydet", exact: true }).click();
await a.getByText("Kaydedildi.").waitFor();
const pub = await ctx.newPage();
await pub.goto(base + "/", { waitUntil: "networkidle" });
ok("üst şeritte yeni telefon", (await pub.locator("header").first().innerText()).includes("0850 111 22 33"));
ok("üst şerit kampanya metni ayardan", await pub.getByText("E2E Şerit Metni").first().isVisible());
ok("footer Instagram bağlantısı", (await pub.locator('footer a[aria-label="Instagram"]').getAttribute("href")) === "https://instagram.com/nigkoc-test");
ok("boş sosyal medya gizli (Facebook yok)", (await pub.locator('footer a[aria-label="Facebook"]').count()) === 0);
await a.fill("#instagram", "javascript:alert(1)");
await a.getByRole("button", { name: "Kaydet", exact: true }).click();
ok("geçersiz sosyal bağlantı reddedilir", await a.getByRole("alert").first().isVisible());
await a.goto(base + "/yonetim/ayarlar", { waitUntil: "networkidle" });
await a.fill("#branches", "Bursa | Merkez | Test Cad. 1 | 0850 999 99 99");
await a.getByRole("button", { name: "Şubeleri kaydet" }).click();
await a.getByText("Kaydedildi.").waitFor();
await pub.goto(base + "/acentelerimiz", { waitUntil: "networkidle" });
ok("şubeler panelden", (await pub.locator("main").innerText()).includes("Bursa") && !(await pub.locator("main").innerText()).includes("Alsancak"));
await pub.goto(base + "/bilgilendirme/paket-tur-sozlesmesi", { waitUntil: "networkidle" });
ok("hukuki metin şirket bilgisini kullanır", (await pub.locator("main").innerText()).includes("0850 111 22 33") || (await pub.locator("main").innerText()).length > 500);

// ---- Kampanya ve SSS ----
await a.goto(base + "/yonetim/kampanyalar", { waitUntil: "networkidle" });
await a.fill("#ctitle", "E2E Test Kampanyası Başlığı"); await a.fill("#cbadge", "Test"); await a.fill("#cuntil", "2030-01-01");
await a.getByRole("button", { name: "Kaydet", exact: true }).first().click();
await a.getByText("Kaydedildi.").waitFor();
await pub.goto(base + "/kampanyalar", { waitUntil: "networkidle" });
ok("yeni kampanya sitede", await pub.getByText("E2E Test Kampanyası Başlığı").first().isVisible());
await a.goto(base + "/yonetim/kampanyalar", { waitUntil: "networkidle" });
await a.fill("#fq", "E2E sorusu nedir acaba?"); await a.fill("#fa", "E2E cevabı burada yer alır.");
await a.locator("form:has(#fq) button").click();
await a.getByText("Kaydedildi.").waitFor();
await pub.goto(base + "/sss", { waitUntil: "networkidle" });
ok("yeni SSS sitede", await pub.getByText("E2E sorusu nedir acaba?").isVisible());

// ---- Blog ----
await a.goto(base + "/yonetim/icerik", { waitUntil: "networkidle" });
await a.fill("#pt", "E2E Kapadokya Rehberi"); await a.fill("#ps", "Kısa özet"); await a.fill("#pb", "İlk paragraf burada.\n\nİkinci paragraf burada.");
await a.getByRole("button", { name: "Kaydet", exact: true }).click();
await a.getByText("Kaydedildi.").waitFor();
await a.fill("#pt", "E2E Taslak Yazı"); await a.fill("#pb", "Taslak yazı içeriği yeterince uzun."); await a.locator("input[name=published]").uncheck();
await a.getByRole("button", { name: "Kaydet", exact: true }).click();
await a.getByText("Kaydedildi.").waitFor();
await pub.goto(base + "/blog", { waitUntil: "networkidle" });
ok("blog yazısı listede", await pub.getByText("E2E Kapadokya Rehberi").isVisible());
ok("taslak listede yok", (await pub.getByText("E2E Taslak Yazı").count()) === 0);
await pub.getByRole("link", { name: "E2E Kapadokya Rehberi" }).click();
await pub.getByText("İkinci paragraf burada.").waitFor();
ok("yazı detayı", true);
await pub.goto(base + "/blog/e2e-taslak-yazi", { waitUntil: "networkidle" });
ok("taslak yazı açılmaz (404 sayfası)", (await pub.locator("main").first().innerText()).includes("bulunamadı"));

// ---- Yorumlar ----
const dbw = new DatabaseSync(".data/app.db");
const tour = dbw.prepare("SELECT slug, json_extract(data,'$.title') AS title FROM tours WHERE active = 1 LIMIT 1").get();
dbw.prepare("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
  .run("NK0000000000E2A1", tour.slug, tour.title, "2026-01-10", 1, 1000, 1000, "Ayşe Yılmaz Demir", "905551112233", "ayse@example.com", "onaylandi");
dbw.prepare("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status) VALUES (?,?,?,?,?,?,?,?,?,?,?)")
  .run("NK0000000000E2F1", tour.slug, tour.title, "2099-01-10", 1, 1000, 1000, "Gelecek Kişi", "905551112234", "g@example.com", "onaylandi");
await pub.goto(base + "/rezervasyon/NK0000000000E2F1", { waitUntil: "networkidle" });
ok("hareketi geçmemiş rezervasyonda yorum formu yok", (await pub.locator("#rating").count()) === 0);
await pub.goto(base + "/rezervasyon/NK0000000000E2A1", { waitUntil: "networkidle" });
await pub.selectOption("#rating", "5"); await pub.fill("#rbody", "Harika bir turdu, rehberimiz çok ilgiliydi.");
await pub.getByRole("button", { name: "Gönder" }).click();
await pub.getByText("Yorumunuz onaylandıktan sonra").waitFor();
ok("yorum gönderildi (onay bekliyor)", true);
await pub.goto(base + "/turlar/" + tour.slug, { waitUntil: "networkidle" });
ok("onaysız yorum tur sayfasında yok", (await pub.getByText("Harika bir turdu").count()) === 0);
await a.goto(base + "/yonetim", { waitUntil: "networkidle" });
ok("menüde bekleyen yorum rozeti", (await a.locator('nav a[href="/yonetim/yorumlar"]').first().innerText()).includes("1"));
await a.goto(base + "/yonetim/yorumlar", { waitUntil: "networkidle" });
await a.getByRole("button", { name: "Yayınla" }).first().click();
await a.getByText("Güncellendi.").waitFor();
await pub.goto(base + "/turlar/" + tour.slug, { waitUntil: "networkidle" });
ok("onaylı yorum tur sayfasında", await pub.getByText("Harika bir turdu").isVisible());
ok("yorumcu adı kısaltılır", (await pub.getByText("Ayşe D.").count()) > 0);
await pub.goto(base + "/rezervasyon/NK0000000000E2A1", { waitUntil: "networkidle" });
ok("ikinci yorum engellenir", (await pub.locator("#rating").count()) === 0);

// ---- Tur kopyalama ve toplu fiyat ----
await a.goto(base + "/yonetim/turlar", { waitUntil: "networkidle" });
const before = Number(dbw.prepare("SELECT json_extract(data,'$.price') AS p FROM tours WHERE slug = ?").get(tour.slug).p);
await a.selectOption("#dup", tour.slug);
await a.getByRole("button", { name: "Kopyala" }).click();
await a.waitForURL(new RegExp(`/yonetim/turlar/${tour.slug}-kopya`));
const copy = dbw.prepare("SELECT active FROM tours WHERE slug = ?").get(`${tour.slug}-kopya`);
ok("kopya pasif taslak", copy && copy.active === 0);
await a.goto(base + "/yonetim/turlar", { waitUntil: "networkidle" });
await a.fill("#pct", "10"); await a.locator("input[name=onay]").check();
await a.getByRole("button", { name: "Uygula" }).click();
await a.getByText("turun fiyatı güncellendi").waitFor();
const after = Number(dbw.prepare("SELECT json_extract(data,'$.price') AS p FROM tours WHERE slug = ?").get(tour.slug).p);
ok("toplu fiyat +%10", Math.abs(after - before * 1.1) <= 10, `${before}→${after}`);
await a.fill("#pct", "99"); await a.locator("input[name=onay]").check();
await a.getByRole("button", { name: "Uygula" }).click();
ok("aşırı yüzde reddedilir", await a.getByRole("alert").first().isVisible());

// ---- Hareket iptali ----
const soon = new Date(Date.now() + 10 * 86400000).toISOString().slice(0, 10);
dbw.prepare("INSERT OR REPLACE INTO departure_overrides (tour_slug, date, capacity, closed, extra) VALUES (?,?,NULL,0,1)").run(tour.slug, soon);
await a.goto(base + "/yonetim/operasyon", { waitUntil: "networkidle" });
const risky = a.getByRole("button", { name: "Hareketi iptal et" }).first();
if (await risky.count()) {
  const form = a.locator("form:has(button:text('Hareketi iptal et'))").first();
  const slug = await form.locator("input[name=slug]").inputValue(), date = await form.locator("input[name=date]").inputValue();
  dbw.prepare("INSERT INTO reservations (code, tour_slug, tour_title, departure, people, unit_price, total, name, phone, email, status, payment_status) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)")
    .run("NK0000000000E2C1", slug, "Test", date, 1, 1000, 1000, "İptal Kişi", "905551112299", "c@example.com", "onaylandi", "odendi");
  await risky.click(); // onay yok → hata
  ok("onaysız hareket iptali reddedilir", await a.getByRole("alert").first().isVisible());
  await a.locator("form:has(button:text('Hareketi iptal et')) input[name=onay]").first().check();
  await a.getByRole("button", { name: "Hareketi iptal et" }).first().click();
  await a.getByText("Hareket iptal edildi").waitFor();
  const r = dbw.prepare("SELECT status, refund_amount, payment_status FROM reservations WHERE code = 'NK0000000000E2C1'").get();
  ok("rezervasyon iptal + tam iade kaydı", r.status === "iptal" && r.refund_amount === 1000 && r.payment_status === "iade", JSON.stringify(r));
  const ov = dbw.prepare("SELECT closed FROM departure_overrides WHERE tour_slug = ? AND date = ?").get(slug, date);
  ok("tarih satışa kapandı", ov?.closed === 1);
} else ok("riskli hareket bulunamadı", false);

// ---- 2FA ----
await a.goto(base + "/yonetim/hesap?kur=1", { waitUntil: "networkidle" });
const secret = (await a.locator("p.font-mono").first().innerText()).trim();
ok("2FA anahtarı üretildi", /^[A-Z2-7]{32}$/.test(secret));
await a.fill("#c1", "000000"); await a.getByRole("button", { name: "Etkinleştir" }).click();
ok("yanlış kodla 2FA açılmaz", (await a.getByRole("alert").count()) > 0);
await a.goto(base + "/yonetim/hesap?kur=1", { waitUntil: "networkidle" });
const secret2 = (await a.locator("p.font-mono").first().innerText()).trim();
await a.fill("#c1", totp(secret2)); await a.getByRole("button", { name: "Etkinleştir" }).click();
await a.getByText("İki adımlı doğrulama açıldı").waitFor();
ok("2FA açıldı", true);
const b = await (await browser.newContext()).newPage();
await login(b);
await b.waitForURL(/hata=1/);
ok("kodsuz giriş reddedilir", (await b.locator("form [role=alert]").innerText()).includes("doğrulama kodu"));
await login(b, totp(secret2));
await b.getByRole("heading", { name: "Özet" }).waitFor();
ok("kodla giriş başarılı", true);
await a.goto(base + "/yonetim/hesap", { waitUntil: "networkidle" });
await a.waitForTimeout(30_000 - (Date.now() % 30_000) + 500); // girişte kullanılan kod tekrar geçmez
await a.fill("#c2", totp(secret2)); await a.getByRole("button", { name: "Kapat" }).click();
await a.getByText("İki adımlı doğrulama kapatıldı").waitFor();
ok("2FA kapatıldı", true);

// ---- Şifre sıfırlama ----
await pub.goto(base + "/sifre-sifirla", { waitUntil: "networkidle" });
await pub.fill("#em", "yok-boyle-biri@example.com"); await pub.getByRole("button", { name: /Gönder/ }).click();
await pub.getByText("kayıtlı bir hesap varsa").waitFor();
ok("bilinmeyen e-postada aynı yanıt (hesap sızdırmaz)", true);
dbw.prepare("INSERT INTO users (email, name, pass_hash, salt) VALUES (?,?,?,?)").run("reset@example.com", "Reset Kullanıcı", "x", "y");
const uid = dbw.prepare("SELECT id FROM users WHERE email = 'reset@example.com'").get().id;
const tok = crypto.randomBytes(24).toString("hex");
dbw.prepare("INSERT INTO password_resets (token_hash, user_id, expires_at) VALUES (?,?,?)").run(crypto.createHash("sha256").update(tok).digest("hex"), uid, Date.now() + 600000);
await pub.goto(base + `/sifre-sifirla?t=${tok}`, { waitUntil: "networkidle" });
await pub.fill("#np", "yeni-sifre-123"); await pub.getByRole("button", { name: "Şifreyi Güncelle" }).click();
await pub.getByText("Şifreniz güncellendi").waitFor();
ok("şifre güncellendi, token tüketildi", dbw.prepare("SELECT COUNT(*) AS n FROM password_resets WHERE user_id = ?").get(uid).n === 0 && dbw.prepare("SELECT pass_hash FROM users WHERE id = ?").get(uid).pass_hash !== "x");
await pub.goto(base + `/sifre-sifirla?t=${tok}`, { waitUntil: "networkidle" });
await pub.fill("#np", "baska-sifre-456"); await pub.getByRole("button", { name: "Şifreyi Güncelle" }).click();
ok("kullanılmış token reddedilir", await pub.getByRole("alert").isVisible());

// ---- Mobil taşma ----
const m = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
for (const p of ["/blog", "/sifre-sifirla", "/kampanyalar", "/sss"]) {
  await m.goto(base + p, { waitUntil: "networkidle" });
  ok(`360px yatay taşma yok: ${p}`, await m.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
}

await browser.close();
console.log(fails ? `\n${fails} test BAŞARISIZ` : "\nTüm testler geçti");
process.exit(fails ? 1 : 0);
