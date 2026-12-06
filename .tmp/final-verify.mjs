import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => console.log("pageerror:", e.message));
page.on("download", (d) => console.log("download:", d.suggestedFilename()));
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(500);

// Download welcome card
await page.getByRole("button", { name: /Download this card/i }).click();
await page.waitForTimeout(2000);

// Scores card
await page.keyboard.press("4");
await page.waitForTimeout(600);
await page.getByRole("button", { name: /Download this card/i }).click();
await page.waitForTimeout(2000);

// Music card (no player open)
await page.getByRole("tab", { name: /Card 15: Your Soundtrack/i }).click();
await page.waitForTimeout(600);
await page.getByRole("button", { name: /Download this card/i }).click();
await page.waitForTimeout(2000);

// Share card - download all
await page.getByRole("tab", { name: /Card 18: Your Share Card/i }).click();
await page.waitForTimeout(600);
await page.getByRole("button", { name: /Download all/i }).click();
await page.waitForTimeout(12000);

await browser.close();
