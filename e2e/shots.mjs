// Mobil ekran görüntüleri: node e2e/shots.mjs http://localhost:3000 <çıktı klasörü> [genişlik]
import { chromium } from "playwright-core";
import { existsSync, mkdirSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3000", out = process.argv[3] ?? "shots", w = Number(process.argv[4] ?? 390);
mkdirSync(out, { recursive: true });
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe"].find(existsSync);
const b = await chromium.launch({ executablePath: chrome, headless: true });
const p = await (await b.newContext({ viewport: { width: w, height: 800 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true })).newPage();
const pages = { home: "/", yurtici: "/turlar?grup=yurtici", yurtdisi: "/turlar?grup=yurtdisi", rez: "/rezervasyon/" + (process.argv[5] ?? "x"), detay: "/turlar/" + (process.argv[5] ?? "kapadokya-balon-turu") };
for (const [n, u] of Object.entries(pages)) {
  await p.goto(base + u, { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  const H = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let i = 0, y = 0; y < H && i < Number(process.env.SEGS ?? 4); i++, y += 1100) await p.screenshot({ path: `${out}/${n}-${i}.png`, fullPage: true, clip: { x: 0, y, width: w, height: Math.min(1100, H - y) } });
}
await b.close();
