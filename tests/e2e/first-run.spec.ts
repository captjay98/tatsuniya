// READ 6.4 (READ-R13.1 to READ-R13.3; READ-P26, decision D16): the first-ever open starts at Night and offers
// "Go darker"; the next open uses the tale's own level, capped by the reader's last explicit choice.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

const level = (page: import("@playwright/test").Page) => page.evaluate(() => document.documentElement.dataset.fright);

test("first open at Night, Go darker steps up, the next open uses the tale's level", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  expect(await level(page)).toBe("night");
  // Owner, 1 Dec 2026: "Go darker" is a 44 px item in More.
  await page.locator("#btn-more").click();
  const go = page.locator("#act-darker");
  await expect(go).toBeVisible();
  const box = await go.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await go.click();
  expect(await level(page)).toBe("fulldark");
  await page.reload();
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  expect(await level(page)).toBe("fulldark"); // the reader's own choice, the tale is full-dark
  expect(problems).toEqual([]);
});

test("Reduced Motion forces Gentle on the first open", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ reducedMotion: "reduce", baseURL });
  const page = await ctx.newPage();
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  expect(await level(page)).toBe("gentle");
  expect(problems).toEqual([]);
  await ctx.close();
});
