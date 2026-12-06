import { chromium } from "playwright-core";
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
page.on("console", (m) => console.log("console:", m.type(), m.text()));
page.on("pageerror", (e) => console.log("pageerror:", e.message));
await page.goto("http://localhost:3112/wrapped/test-wrap-1", { waitUntil: "networkidle" });
await page.getByRole("button", { name: /Play my Wrapped/i }).click();
await page.waitForTimeout(800);
const info = await page.evaluate(() => {
  const shell = document.querySelector("[data-card-shell]");
  const cs = getComputedStyle(shell);
  const children = [...shell.children].map((c) => {
    const s = getComputedStyle(c);
    return { bg: s.backgroundColor, bgImage: s.backgroundImage.slice(0, 90), opacity: s.opacity };
  });
  return { bg: cs.backgroundColor, bgImage: cs.backgroundImage, children };
});
console.log(JSON.stringify(info, null, 2));
await browser.close();
