// iyzico akışı uçtan uca (sahte iyzico sunucusuyla). Sunucu şu ortamla başlatılmalı:
//   IYZICO_API_KEY=k IYZICO_SECRET_KEY=s IYZICO_BASE_URL=http://localhost:4020 GOOGLE_SHEETS_WEBHOOK_URL=http://localhost:4010 npx next start -p 3200
import http from "node:http";
import { chromium } from "playwright-core";
import { existsSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3200";
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
let fails = 0;
const ok = (name, cond, extra = "") => { console.log(`${cond ? "PASS" : "FAIL"}  ${name} ${extra}`); if (!cond) fails++; };

// --- sahte iyzico ---
const sessions = new Map(); let mode = "ok"; const initBodies = [];
const read = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(JSON.parse(b || "{}"))); });
const iyzi = http.createServer(async (req, res) => {
  const body = await read(req); res.setHeader("Content-Type", "application/json");
  if (req.url.includes("/checkoutform/initialize/")) {
    initBodies.push({ ...body, auth: req.headers.authorization });
    const token = `tok-${body.conversationId}`;
    sessions.set(token, body);
    res.end(JSON.stringify({ status: "success", token, paymentPageUrl: "http://localhost:4020/pay?token=" + token,
      checkoutFormContent: `<div id="iyzipay-checkout-form"><form method="post" action="${body.callbackUrl}"><input type="hidden" name="token" value="${token}"><button id="fake-pay" type="submit">Sahte iyzico: Öde</button></form></div>` }));
  } else if (req.url.includes("/checkoutform/auth/ecom/detail")) {
    const s = sessions.get(body.token);
    if (!s) return res.end(JSON.stringify({ status: "failure", errorMessage: "token yok" }));
    if (mode === "fail") return res.end(JSON.stringify({ status: "success", paymentStatus: "FAILURE", errorMessage: "Kartınız reddedildi" }));
    const price = mode === "tamper" ? "1.00" : s.price;
    res.end(JSON.stringify({ status: "success", paymentStatus: "SUCCESS", paymentId: "PAY" + body.conversationId.slice(-6), paidPrice: price, price, currency: s.currency, basketId: s.basketId, installment: 3, token: body.token }));
  } else { res.statusCode = 404; res.end("{}"); }
}).listen(4020);
const received = [];
const hook = http.createServer(async (req, res) => { received.push(await read(req)); res.end("ok"); }).listen(4010);

const browser = await chromium.launch({ executablePath: chrome, headless: true });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();

async function fill(slug, { foreign, kids = 0 }) {
  await page.goto(`${base}/rezervasyon/${slug}?kisi=2`, { waitUntil: "networkidle" });
  const best = await page.$$eval("#tarih option", (os) => os.map((o) => ({ v: o.value, n: Number((o.textContent.match(/(\d+) koltuk/) ?? [0, 0])[1]) })).sort((a, b) => b.n - a.n)[0].v);
  await page.selectOption("#tarih", best);
  const idLabel = foreign ? "Pasaport No" : "T.C. Kimlik No";
  const uniq = String(Date.now()).slice(-6);
  await page.getByLabel("1. yetişkin adı soyadı").fill("Ödeme Testi");
  await page.getByLabel(`1. yetişkin ${idLabel}`).fill(foreign ? "U" + uniq + "11" : "10000000146");
  await page.getByLabel("2. yetişkin adı soyadı").fill("Eş Yolcu");
  await page.getByLabel(`2. yetişkin ${idLabel}`).fill(foreign ? "U" + uniq + "22" : "10000001068");
  if (kids) { await page.getByLabel("Çocuk (2-12 yaş) artır").click(); await page.getByLabel("1. çocuk adı soyadı").fill("Küçük Yolcu"); await page.getByLabel(`1. çocuk ${idLabel}`).fill(foreign ? "U" + uniq + "33" : "10000001068".replace("1068", "1068")); }
  await page.getByLabel("Telefon", { exact: true }).fill("0532 111 22 33");
  await page.getByLabel("E-posta", { exact: true }).fill(`odeme${uniq}@example.com`);
  await page.getByLabel(/Paket Tur Sözleşmesi/).check(); await page.getByLabel(/KVKK Aydınlatma/).check();
}

// 1) TL, kartla, başarılı ödeme
await fill("gap-mardin-sanliurfa-nemrut-ucakli", { foreign: false });
ok("tl: taksit tablosu (9 taksit)", await page.getByText("9 taksit").first().isVisible());
ok("tl: para birimi seçimi yok (yurt içi)", (await page.locator("#para").count()) === 0);
await page.getByRole("button", { name: "Ödemeye Geç" }).click();
await page.locator("#fake-pay").waitFor({ timeout: 10000 }).catch(async (e) => { console.log("ALERT:", await page.locator("[role=alert]").allInnerTexts(), initBodies.length); throw e; });
ok("tl: iyzico formu sayfaya yerleşti", true);
const init = initBodies.at(-1);
ok("tl: iyzico isteği: tutar 43800 TRY", Number(init.price) === 43800 && init.currency === "TRY", `${init.price} ${init.currency}`);
ok("tl: istek yetkilendirme başlığı var", /^IYZWS|^IYZWSv2/.test(init.auth ?? ""), (init.auth ?? "").slice(0, 8));
ok("tl: callback adresi doğru", /\/api\/payment\/iyzico\/callback$/.test(init.callbackUrl));
await Promise.all([page.waitForURL(/odeme=basarili/, { timeout: 10000 }), page.locator("#fake-pay").click()]);
ok("tl: 'Rezervasyon Başarılı' makbuzu", await page.getByRole("heading", { name: "Rezervasyon Başarılı" }).isVisible());
ok("tl: taksit ve işlem no görünüyor", (await page.getByText("3 taksit").count()) > 0 && (await page.getByText(/^PAY/).count()) > 0);
const code1 = page.url().match(/NK[0-9A-F]{14}/)[0];
for (let i = 0; i < 20 && !received.some((p) => p["Rezervasyon Kodu"] === code1); i++) await page.waitForTimeout(250);
const hook1 = received.find((p) => p["Rezervasyon Kodu"] === code1);
ok("tl: Sheets web kancası ödeme sonrası tetiklendi", !!hook1 && hook1["Ödeme Durumu"] === "Ödendi" && hook1["Para Birimi"] === "TRY");
await page.goto(`${base}/rezervasyon/${code1}`, { waitUntil: "networkidle" });
ok("tl: tekrar açılınca hâlâ ödendi", await page.getByRole("heading", { name: "Rezervasyon Başarılı" }).isVisible());

// 2) Yurt dışı: EUR, pasaport zorunlu, çocuk fiyatı
await fill("balkanlar-saraybosna-mostar-ucakli", { foreign: true, kids: 1 });
ok("yurt dışı: TC seçeneği yok", (await page.getByLabel("T.C. Kimlik No (11 hane)").count()) === 0);
await page.selectOption("#para", "EUR");
// 2 yetişkin 21400 + çocuk %75 = 58850 TL / 45 = 1307.78 EUR
ok("EUR: toplam € cinsinden", (await page.getByTestId("toplam").innerText()).includes("1.307,78"), await page.getByTestId("toplam").innerText());
ok("EUR: yalnızca tek çekim", (await page.getByText("9 taksit").count()) === 0);
await page.getByRole("button", { name: "Ödemeye Geç" }).click();
await page.locator("#fake-pay").waitFor({ timeout: 10000 });
const init2 = initBodies.at(-1);
ok("EUR: iyzico isteği EUR ve doğru tutar", init2.currency === "EUR" && Number(init2.price) === 1307.78 && init2.enabledInstallments.length === 1, `${init2.price} ${init2.currency}`);

// 3) Tutar uyuşmazlığı → ödeme kabul edilmez
mode = "tamper";
await Promise.all([page.waitForURL(/odeme=hata/, { timeout: 10000 }), page.locator("#fake-pay").click()]);
ok("sahte tutar: ödeme reddedildi", (await page.getByText("eşleşmedi").count()) > 0 && (await page.getByRole("heading", { name: "Rezervasyon Başarılı" }).count()) === 0);

ok("sahte tutar: kart ödeme düğmesi tekrar sunuluyor", await page.getByRole("button", { name: /Kartla Öde/ }).isVisible());

// 4) Başarısız ödeme, sonra yeniden deneme başarılı
mode = "fail";
await page.getByRole("button", { name: /Kartla Öde/ }).click(); await page.locator("#fake-pay").waitFor();
await Promise.all([page.waitForURL(/odeme=hata/), page.locator("#fake-pay").click()]);
ok("reddedilen kart: hata mesajı", (await page.getByText("Kartınız reddedildi").count()) > 0);
mode = "ok";
await page.getByRole("button", { name: /Kartla Öde/ }).click(); await page.locator("#fake-pay").waitFor();
await Promise.all([page.waitForURL(/odeme=basarili/), page.locator("#fake-pay").click()]);
ok("yeniden deneme: başarılı", await page.getByRole("heading", { name: "Rezervasyon Başarılı" }).isVisible());
ok("EUR makbuz: tutar € ile", (await page.getByText(/1\.307,78/).count()) > 0);

// 5) Güvenlik: sahte token / ödenmiş rezervasyon
const bogus = await page.request.post(`${base}/api/payment/iyzico/callback`, { form: { token: "yok" }, maxRedirects: 0 });
ok("sahte token: ana sayfaya yönlendirir", bogus.status() === 303);
const again = await page.request.post(`${base}/api/payment/iyzico/init`, { data: { code: code1 } });
ok("ödenmiş rezervasyon için form açılmaz (409)", again.status() === 409);
const badCode = await page.request.post(`${base}/api/payment/iyzico/init`, { data: { code: "abc" } });
ok("geçersiz kod 400", badCode.status() === 400);

await browser.close(); iyzi.close(); hook.close();
console.log(fails ? `\n${fails} test BAŞARISIZ` : "\nTüm ödeme kontrolleri geçti");
process.exit(fails ? 1 : 0);
