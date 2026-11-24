// Review F-1, F-3, F-4 of marketing-site 6.x (MKT-R13; UI-12, TE-1, TE-6). The home page's hero and trailer load late (Deferred.tsx).
// (1) arming must not remount the static markup (it lost focus and the open transcript, and detached buttons broke a test);
// (2) a chunk that fails to load must leave the static page working, not blank it.
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("arming the trailer keeps the same static nodes, focus and the open transcript while its code loads", async ({ page }) => {
  await page.route(/TrailerPlayer|TrailerStage/, async (route) => { await new Promise((r) => setTimeout(r, 2500)); await route.continue(); });
  await page.goto("/");
  const btn = page.locator("#trailer").getByRole("button", { name: "Play without sound" });
  await btn.scrollIntoViewIfNeeded();
  const details = page.locator("#trailer details").first();
  await details.locator("summary").click();
  await expect(details).toHaveAttribute("open", "");
  await details.locator("summary").focus(); // the static play buttons are disabled until the island is ready, so the summary holds focus
  await btn.evaluate((el) => { (el as unknown as { __tag: number }).__tag = 7; });
  await page.mouse.move(10, 10); // the first input arms the island
  await page.waitForTimeout(600); // the chunk is still held back
  expect(await btn.evaluate((el) => (el as unknown as { __tag?: number }).__tag)).toBe(7);
  expect(await details.locator("summary").evaluate((el) => document.activeElement === el)).toBe(true);
  await expect(details).toHaveAttribute("open", "");
});

test("a hero chunk and a trailer chunk that fail leave the static home page readable and usable", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.route(/LampHero|TrailerPlayer|TrailerStage/, (route) => route.abort());
  await page.goto("/");
  await page.mouse.move(10, 10);
  await page.waitForTimeout(1500);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.locator("#trailer").getByRole("button", { name: "Play without sound" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Read a tale free/i }).first()).toBeVisible();
  expect(await page.locator("body").innerText()).not.toMatch(/something went wrong|application error/i);
});
