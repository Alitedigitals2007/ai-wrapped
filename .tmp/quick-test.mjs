import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("pageerror", (e) => console.log("pageerror:", e.message));
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(500);
await page.screenshot({ path: "/data/tmp/opencode/new-welcome.png" });
await page.keyboard.press("4");
await page.waitForTimeout(600);
await page.screenshot({ path: "/data/tmp/opencode/new-scores.png" });
// Use keyboard to go to music (index 14 = key "End" then back, or use keyboard "o" for 15th? No, keys 1-9 only)
// Use click on progress bar segment 15
await page.locator('[role="tab"]').nth(14).click();
await page.waitForTimeout(600);
await page.screenshot({ path: "/data/tmp/opencode/new-music.png" });
await page.locator('button[aria-expanded="false"]').first().click();
await page.waitForTimeout(3000);
await page.screenshot({ path: "/data/tmp/opencode/new-music-playing.png" });
await page.keyboard.press("End");
await page.waitForTimeout(600);
await page.screenshot({ path: "/data/tmp/opencode/new-share.png" });
await browser.close();
console.log("screenshots done");
