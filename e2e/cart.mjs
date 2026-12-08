// Sepetim uçtan uca: node e2e/cart.mjs http://localhost:3000
import { chromium } from "playwright-core";
const base = process.argv[2] ?? "http://localhost:3000";
let fails = 0; const ok = (n, c) => { console.log(`${c ? "PASS" : "FAIL"}  ${n}`); if (!c) fails++; };
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
for (const mobile of [false, true]) {
  const tag = mobile ? "mobil" : "masaüstü";
  const ctx = await b.newContext({ viewport: { width: mobile ? 390 : 1400, height: 900 }, isMobile: mobile, hasTouch: mobile });
  const p = await ctx.newPage();
  await p.goto(base + "/sepetim", { waitUntil: "networkidle" });
  await p.getByRole("button", { name: "Kabul Et" }).click().catch(() => {});
  ok(`${tag}: boş sepet mesajı`, await p.getByText("Sepetiniz boş").isVisible());
  await p.goto(base + "/turlar/kapadokya-balon-ucakli-3-gece", { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  const add = p.getByRole("button", { name: "Sepete Ekle" }); const n = await add.count();
  for (let i = 0; i < n; i++) if (await add.nth(i).isVisible()) { await add.nth(i).click(); break; }
  await p.getByText("Sepete eklendi").first().waitFor();
  ok(`${tag}: sepete eklendi bildirimi`, true);
  ok(`${tag}: başlıkta sepet sayısı 1`, (await p.locator('header a[aria-label="Sepetim (1)"]').count()) > 0);
  await p.goto(base + "/sepetim", { waitUntil: "networkidle" });
  await p.waitForTimeout(1000);
  ok(`${tag}: sepette tur var`, await p.getByRole("link", { name: /Uçaklı Kapadokya Turu/ }).first().isVisible());
  await p.getByRole("button", { name: "Artır" }).first().click();
  ok(`${tag}: kişi sayısı 3`, (await p.locator("[aria-live=polite]").first().innerText()).trim() === "3");
  ok(`${tag}: toplam ₺44.700`, (await p.locator("aside").innerText()).includes("44.700"));
  const href = await p.getByRole("link", { name: "Rezervasyonu Tamamla" }).getAttribute("href");
  ok(`${tag}: rezervasyon bağlantısı kişi=3`, /kisi=3/.test(href ?? ""));
  await p.reload({ waitUntil: "networkidle" });
  ok(`${tag}: yenilemede sepet kalıcı`, await p.getByRole("link", { name: "Rezervasyonu Tamamla" }).isVisible());
  ok(`${tag}: yatay taşma yok`, await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await p.getByRole("button", { name: /Kaldır/ }).click();
  ok(`${tag}: kaldırınca boş`, await p.getByText("Sepetiniz boş").isVisible());
  await ctx.close();
}
await b.close();
console.log(fails ? `${fails} BAŞARISIZ` : "Tüm sepet testleri geçti"); process.exit(fails ? 1 : 0);
