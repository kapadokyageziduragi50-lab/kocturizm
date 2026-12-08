import { chromium } from "playwright-core";
const b = await chromium.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true });
const p = await (await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true })).newPage();
await p.goto(process.argv[2] + "/" + process.argv[3], { waitUntil: "networkidle" });
console.log(await p.evaluate(() => {
  const out = []; const walk = (el, d) => { for (const c of el.children) { const sw = document.documentElement.scrollWidth; const old = c.style.display; c.style.display = "none"; const n = document.documentElement.scrollWidth; c.style.display = old; if (n < sw) { out.push("  ".repeat(d) + c.tagName + "." + String(c.className).slice(0, 60) + " " + sw + "→" + n); if (d < 6) walk(c, d + 1); } } };
  walk(document.querySelector("main"), 0); return out.join("\n");
}));
await b.close();
