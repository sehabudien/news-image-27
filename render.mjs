// render.mjs — draws the front page with code, no image generator.
// Renders frontpage.html (1024x1024, static, no network) to entry.png
// with headless Chrome for Testing via puppeteer-core.
import puppeteer from "puppeteer-core";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.dirname(fileURLToPath(import.meta.url));

const browser = await puppeteer.launch({
  executablePath:
    "/home/hatch/.cache/puppeteer/chrome/linux-157.0.8103.78/chrome-linux64/chrome",
  headless: true,
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-device-scale-factor=1"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1024, height: 1024, deviceScaleFactor: 1 });
await page.goto("file://" + path.join(repo, "frontpage.html"), {
  waitUntil: "load",
});
await page.screenshot({
  path: path.join(repo, "entry.png"),
  type: "png",
  clip: { x: 0, y: 0, width: 1024, height: 1024 },
});
await browser.close();
console.log("entry.png written");
