// JUDGE 2.1. Requirements JUDGE-R1.2, R1.5, R1.6. Properties JUDGE-P2, JUDGE-P4.
import { test, expect, type Page } from "@playwright/test";

const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

async function open(page: Page) {
  const errors: string[] = [];
  page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/judges");
  await expect(page.locator("#judge-drawer")).toBeVisible();
  // hydrated: a click on the opener must now toggle
  await page.waitForFunction(() => Object.keys(document.querySelector("#btn-judge-tour") ?? {}).some((k) => k.startsWith("__react")));
  return errors;
}

for (const vp of SIZES) {
  test.describe(`/judges ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("four steps, each at least 44 px, no horizontal scroll, no console error, no off-origin request", async ({ page }) => {
      const external: string[] = [];
      page.on("request", (r) => { if (!r.url().startsWith("http://localhost:5199")) external.push(r.url()); });
      const errors = await open(page);
      const steps = page.locator(".judge-jump");
      await expect(steps).toHaveCount(4);
      for (const b of await steps.all()) {
        const box = (await b.boundingBox())!;
        expect(box.height).toBeGreaterThanOrEqual(44);
        expect(box.width).toBeGreaterThanOrEqual(44);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
      await expect(page.getByText("Seven tales, with more to come")).toBeVisible();
      await expect(page.locator('[data-facts]')).toBeVisible();
      expect(external).toEqual([]);
      expect(errors).toEqual([]);
    });

    test("Escape closes the drawer, focus returns to the opener, and the opener reopens it", async ({ page }) => {
      await open(page);
      await expect(page.locator("#btn-judge-tour")).toHaveAttribute("aria-expanded", "true");
      await page.locator(".judge-jump").first().focus();
      await page.keyboard.press("Escape");
      await expect(page.locator("#judge-drawer")).toBeHidden();
      await expect(page.locator("#btn-judge-tour")).toHaveAttribute("aria-expanded", "false");
      await expect(page.locator("#btn-judge-tour")).toBeFocused();
      await page.locator("#btn-judge-tour").click();
      await expect(page.locator("#judge-drawer")).toBeVisible();
    });

    test("the close button ends the tour and returns focus; the page is still usable", async ({ page }) => {
      await open(page);
      await page.locator("#close-judge-tour").click();
      await expect(page.locator("#judge-drawer")).toBeHidden();
      await expect(page.locator("#btn-judge-tour")).toBeFocused();
      await expect(page.locator('a[href="/shelf"]').last()).toBeVisible();
    });

    test("only the tour flag is stored (JUDGE-P4)", async ({ page }) => {
      await open(page);
      await page.locator("#close-judge-tour").click();
      const keys = await page.evaluate(() => Object.keys(localStorage));
      expect(keys).toEqual(["tatsuniya.tour.v2"]);
      expect(await page.evaluate(() => localStorage.getItem("tatsuniya.tour.v2"))).toBe('{"seen":true}');
    });

    test("Skip opens the shelf and stores the tour flag (N-1)", async ({ page }) => {
      await open(page);
      await page.locator(".judge-skip").click();
      await expect(page).toHaveURL(/\/shelf$/);
      expect(await page.evaluate(() => localStorage.getItem("tatsuniya.tour.v2"))).toBe('{"seen":true}');
    });

    test("each step links to the reader of auta-dodo with its step id", async ({ page }) => {
      await open(page);
      const hrefs = await page.locator(".judge-jump").evaluateAll((els) => els.map((e) => e.getAttribute("href")));
      expect(hrefs).toEqual([
        "/tales/auta-dodo/read?tour=gate&beat=1",
        "/tales/auta-dodo/read?tour=gloss&beat=2",
        "/tales/auta-dodo/read?tour=source&beat=2",
        "/tales/auta-dodo/read?tour=full-dark&beat=8",
      ]);
    });
  });
}

test("with JavaScript off the steps are links and the summary is in the page", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:5199" });
  const page = await ctx.newPage();
  await page.goto("/judges");
  await expect(page.locator(".judge-jump")).toHaveCount(4);
  await expect(page.locator('[data-facts="ok"]')).toBeVisible();
  await expect(page.getByText("Gate: not run")).toBeVisible();
  await ctx.close();
});
