// MKT 6.9 (MKT-R11.1, MKT-R11.3; MKT-P23). An unknown path answers 404 with the lamp-out page: one plain sentence, a link home
// and a link to the shelf, noindex, no sound, no flash, nothing moving (Calm), with or without Reduced Motion.
// Checked on `vite dev` (the Worker's server render) and on the prerendered 404.html that the static host serves.
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fs from "node:fs";
import path from "node:path";
import { serveDist, DIST_CLIENT } from "./helpers/static-dist";

async function checkLampOut(page: Page) {
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("[data-page='not-found']")).toBeVisible();
  expect(await page.locator("meta[name='robots'][content*='noindex']").count(), "noindex").toBeGreaterThanOrEqual(1);
  const main = page.locator("main");
  await expect(main.getByRole("link", { name: /home/i })).toHaveAttribute("href", "/");
  await expect(main.getByRole("link", { name: /shelf/i })).toHaveAttribute("href", "/shelf");
  expect(await main.locator("a").count(), "two links in the page body").toBe(2);
  const sentences = (await main.locator("[data-not-found-line]").innerText()).split(/[.?]\s/).filter((s) => s.trim());
  expect(sentences.length, "one plain sentence").toBe(1);
  await expect(page.locator(".lamp-out svg")).toBeVisible();
  expect(await page.locator("audio, video").count(), "no sound").toBe(0);
  await page.waitForTimeout(300);
  expect(await page.evaluate(() => document.getAnimations().length), "nothing moves (Calm)").toBe(0);
}

test.describe("the 404 route", () => {
  for (const reduced of [false, true]) {
    test(`an unknown path is a 404 lamp-out page${reduced ? " under Reduced Motion" : ""}`, async ({ page }) => {
      if (reduced) await page.emulateMedia({ reducedMotion: "reduce" });
      const res = await page.goto("/no-such-page/at-all");
      expect(res?.status()).toBe(404);
      await checkLampOut(page);
      const axe = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
      expect(axe.violations.map((v) => v.id)).toEqual([]);
    });
  }

  test("the build writes 404.html, and the static host answers an unknown path with it and status 404", async ({ page }) => {
    const file = path.join(DIST_CLIENT, "404.html");
    expect(fs.existsSync(file), "dist/client/404.html (run npm run build)").toBe(true);
    const html = fs.readFileSync(file, "utf8");
    expect(html).toMatch(/<meta name="robots" content="noindex"/);
    expect(html).toMatch(/href="\/shelf"/);
    const site = await serveDist();
    try {
      const res = await page.goto(site.url + "/nowhere-at-all");
      expect(res?.status()).toBe(404);
      await checkLampOut(page);
    } finally {
      await site.close();
    }
  });

  test("the sitemap's route list never includes the 404 page (the list is what make-seo writes once the origin is set)", async () => {
    const { indexableRoutes } = await import("../../scripts/lib/seo-files.mjs");
    const routes = indexableRoutes(DIST_CLIENT) as string[];
    expect(routes.length, "indexable routes found in the build").toBeGreaterThan(5);
    expect(routes).toContain("/press");
    expect(routes.filter((r) => /404/.test(r))).toEqual([]);
  });
});
