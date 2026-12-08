import { chromium } from "playwright-core";
import { existsSync } from "node:fs";
const chrome = ["C:/Program Files/Google/Chrome/Application/chrome.exe"].find(existsSync);
const b = await chromium.launch({ executablePath: chrome, headless: true });
const p = await (await b.newContext({ viewport: { width: 360, height: 800 }, isMobile: true, hasTouch: true })).newPage();
for (const u of process.argv.slice(3)) {
  await p.goto(process.argv[2] + "/" + u, { waitUntil: "networkidle" });
  const r = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth, bad: [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); if (r.right <= innerWidth + 1 || getComputedStyle(e).position === "fixed") return false; for (let a = e.parentElement; a; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== "visible") return false; } return true; }).slice(0, 8).map((e) => e.tagName + "." + String(e.className).slice(0, 70) + " " + Math.round(e.getBoundingClientRect().right)) }));
  console.log(u, JSON.stringify(r));
}
await b.close();
