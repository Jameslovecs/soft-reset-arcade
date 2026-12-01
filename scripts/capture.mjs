// Optional development artifact generation; requires the local dev server.
import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";
import { artwork } from "../src/art.js";
const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
await mkdir("docs/screenshots", { recursive: true });
await page.goto("http://127.0.0.1:4173");
await page.evaluate(() => document.fonts.ready);
await page.screenshot({
  path: "docs/screenshots/home-desktop.png",
  fullPage: true,
});
await page.setViewportSize({ width: 390, height: 844 });
await page.screenshot({
  path: "docs/screenshots/home-mobile.png",
  fullPage: true,
});
await page.goto("http://127.0.0.1:4173/#play/water-sort");
await page.locator(".tube").first().waitFor();
await page.screenshot({
  path: "docs/screenshots/water-mobile.png",
  fullPage: true,
});
await page.goto("http://127.0.0.1:4173/#play/ripple-pond");
await page.locator("canvas").waitFor();
await page.screenshot({
  path: "docs/screenshots/pond-mobile.png",
  fullPage: true,
});
const font = (await readFile("public/fonts/manrope.woff2")).toString("base64");
await page.setViewportSize({ width: 1200, height: 630 });
await page.setContent(
  `<html><head><style>@font-face{font-family:Manrope;src:url(data:font/woff2;base64,${font})}*{box-sizing:border-box}body{margin:0;background:#fbfcf9;font-family:Manrope;color:#283c34;padding:60px;display:flex;align-items:center;gap:50px;height:630px}.copy{width:560px}.brand{font-size:24px;font-weight:800;margin-bottom:45px}.eyebrow{font-size:13px;letter-spacing:3px;color:#6f816b;font-weight:700}h1{font-size:68px;line-height:1.13;letter-spacing:-3px;font-weight:650;margin:22px 0}h1 span{color:#ee7056}p{font-size:19px;color:#71806c;line-height:1.7}.art{width:460px;height:440px;background:#f8dcd3;border-radius:35px;overflow:hidden;display:flex;align-items:center}.art svg{width:100%;height:auto}</style></head><body><div class="copy"><div class="brand">✳ soft reset.</div><div class="eyebrow">YOUR LITTLE CORNER OF CALM</div><h1>A little play.<br>A <span>lighter day.</span></h1><p>10 satisfying games. No ads. No signups.<br>Just a little room to unwind.</p></div><div class="art">${artwork("bubble-pop", "#f8dcd3")}</div></body></html>`,
);
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "public/social.png" });
await browser.close();
console.log("Saved desktop/mobile review screenshots and social card.");
