import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => console.log("pageerror:", e.message));
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.getByRole("tab", { name: /Card 15: Your Soundtrack/i }).click();
await page.waitForTimeout(700);
await page.locator('button[aria-expanded="false"]').first().click();
await page.waitForTimeout(11000);
const active = await page.locator('[role="tab"][aria-selected="true"]').getAttribute("aria-label");
console.log("active after 11s:", active);
await page.screenshot({ path: "/data/tmp/opencode/final-music-paused.png" });
// close player and let story resume
await page.getByRole("button", { name: /Close player/i }).click();
await page.waitForTimeout(9500);
const active2 = await page.locator('[role="tab"][aria-selected="true"]').getAttribute("aria-label");
console.log("active after close + 9.5s:", active2);
await browser.close();
