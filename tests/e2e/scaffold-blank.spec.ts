// DEPLOY 1.2 (DEPLOY-P10): the blank root route loads with zero console errors and no off-origin request.
import { test, expect } from "@playwright/test";

for (const vp of [
  { name: "360x800", width: 360, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
]) {
  test(`blank route is clean at ${vp.name}`, async ({ page, baseURL }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    const problems: string[] = [];
    const origin = new URL(baseURL ?? "http://localhost").origin;
    page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") problems.push(`console ${m.type()}: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("request", (r) => { if (new URL(r.url()).origin !== origin && !r.url().startsWith("data:")) problems.push(`off-origin request: ${r.url()}`); });
    const res = await page.goto("/");
    expect(res?.status()).toBe(200);
    await expect(page.locator("main")).toBeAttached();
    await page.waitForLoadState("networkidle");
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
    expect(overflow).toBe(false);
    expect(problems).toEqual([]);
  });
}
