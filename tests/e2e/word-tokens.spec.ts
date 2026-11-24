// READ 3.3 (READ-R5.1 to READ-R5.4): tokens are focusable buttons that mirror beat.ha; noted tokens are dotted;
// the current token follows playback without scrolling the page; one polite live region holds the caption.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

test("tokens mirror ha, are keyboard reachable, and the current one moves without scrolling", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  const tale = await (await page.request.get("/data/tales/auta-dodo.json")).json();
  const texts = await page.locator("#sub-boko button.word-token").allTextContents();
  expect(texts.map((t) => t.trim())).toEqual(tale.beats[0].ha.split(/\s+/));

  const noted = page.locator("#sub-boko button.word-token.has-note").first();
  expect(await noted.evaluate((el) => getComputedStyle(el).textDecorationStyle)).toBe("dotted");
  await noted.focus();
  expect(await noted.evaluate((el) => el === document.activeElement)).toBe(true);

  expect(await page.locator("[aria-live]").filter({ has: page.locator("#sub-boko") }).count()).toBe(1);
  expect(await page.locator("#sub-boko [aria-live]").count()).toBe(0);

  const scrollY = await page.evaluate(() => window.scrollY);
  await page.clock.install({ time: new Date(2026, 10, 22, 22, 0, 0) });
  await page.locator("#btn-play").click();
  await page.clock.runFor(1500);
  await expect(page.locator('#sub-boko [aria-current="true"]')).toHaveCount(1);
  expect(await page.evaluate(() => window.scrollY)).toBe(scrollY);
  expect(problems).toEqual([]);
});
