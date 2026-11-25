// MKT 6.9 (MKT-R11.2, MKT-R11.3; MKT-P23). /offline.html is static: no framework script, a plain message that the page needs a
// connection, a link to the shelf, in the shell cache, the same Blood & Ash language (D41), and Calm (nothing moves).
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import { serveDist } from "./helpers/static-dist";

let site: Awaited<ReturnType<typeof serveDist>>;
test.beforeAll(async () => { site = await serveDist(); });
test.afterAll(async () => { await site?.close(); });

for (const reduced of [false, true]) {
  test(`offline.html: static, links the shelf, Calm${reduced ? " under Reduced Motion" : ""}`, async ({ page }) => {
    if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
    const res = await page.goto(site.url + "/offline.html");
    expect(res?.status()).toBe(200);
    expect(await page.locator("script").count(), "no framework script").toBe(0);
    await expect(page.locator("h1")).toHaveText(/needs a connection/);
    await expect(page.locator("main a[href='/shelf']")).toBeVisible();
    await expect(page.locator(".lamp-out svg")).toBeVisible();
    await page.waitForTimeout(300);
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bg).toBe("rgb(3, 3, 4)");
    const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(axe.violations.map((v) => v.id)).toEqual([]);
  });
}

test("offline.html and the 404 page are in the service worker's shell list", () => {
  const sw = fs.readFileSync("public/sw.js", "utf8");
  expect(sw).toMatch(/const OFFLINE_URL = "\/offline\.html"/);
  expect(sw).toMatch(/FILES = \[\s*OFFLINE_URL, "\/404\.html"/);
});
