import { chromium } from "playwright-core";
const out = "/data/tmp/opencode";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(500);

// download single card as PNG
const dl = page.waitForEvent("download", { timeout: 20000 });
await page.getByRole("button", { name: "Download this card" }).click();
const download = await dl;
const path = `${out}/downloaded-card.png`;
await download.saveAs(path);
console.log("downloaded:", download.suggestedFilename());

// radar card
await page.getByRole("tab", { name: /Card 17: Personality Radar/i }).click();
await page.waitForTimeout(800);
await page.locator("[data-card-shell]").screenshot({ path: `${out}/final-radar.png` });

// share card
await page.getByRole("tab", { name: /Card 18: Your Share Card/i }).click();
await page.waitForTimeout(800);
await page.locator("[data-card-shell]").screenshot({ path: `${out}/final-share.png` });

// download all on last card
const dl2 = page.waitForEvent("download", { timeout: 20000 });
await page.getByRole("button", { name: /Download all/i }).click();
const d2 = await dl2;
console.log("first of all:", d2.suggestedFilename());

await browser.close();
