import { chromium } from "playwright-core";

const out = "/data/tmp/opencode";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });

const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.waitForTimeout(800);
await page.screenshot({ path: `${out}/cards-intro.png` });

await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/cards-01-welcome.png` });

// jump to scores (card 4)
await page.keyboard.press("4");
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/cards-04-scores.png` });

// jump to strengths (card 7)
await page.keyboard.press("7");
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/cards-07-strengths.png` });

// soundtrack card
await page.getByRole("tab", { name: /Card 15: Your Soundtrack/i }).click();
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/cards-15-music.png` });

// open inline player on first track
await page.locator('button[aria-expanded="false"]').first().click();
await page.waitForTimeout(3500);
await page.screenshot({ path: `${out}/cards-15-music-playing.png` });

// last card + action bar
await page.keyboard.press("End");
await page.waitForTimeout(900);
await page.screenshot({ path: `${out}/cards-18-share.png` });

const mobile = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await mobile.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await mobile.getByRole("button", { name: /Play my Wrapped/i }).click();
await mobile.waitForTimeout(700);
await mobile.keyboard.press("4");
await mobile.waitForTimeout(800);
await mobile.screenshot({ path: `${out}/cards-mobile-scores.png` });
await mobile.keyboard.press("End");
await mobile.waitForTimeout(800);
await mobile.screenshot({ path: `${out}/cards-mobile-share.png` });

await browser.close();
console.log("done");
