import { chromium } from "playwright-core";
const out = "/data/tmp/opencode/all";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(600);
const tabs = page.getByRole("tab");
const n = await tabs.count();
for (let i = 0; i < n; i++) {
  await tabs.nth(i).click();
  await page.waitForTimeout(650);
  const card = page.locator('[data-card-shell]');
  await card.screenshot({ path: `${out}/card-${String(i + 1).padStart(2, "0")}.png` });
}
console.log("captured", n);
await browser.close();
