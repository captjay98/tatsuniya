// MKT 7.7 (MKT-R13.5, MKT-R2.5; MKT-P30, MKT-P7). With prefers-reduced-data or prefers-reduced-motion the home hero is the still plate
// and no trailer, sound or clip file is requested; at 360x640 the name, the sentence and the free button fit with no scroll.
// Playwright cannot emulate prefers-reduced-data, so that case replaces matchMedia for the one query before the page scripts run
// (what the browser would answer); the CSS half is proved by scripts/tests/dvh-fallback.test.mjs.
import { test, expect } from "@playwright/test";

// Media only: the trailer's player code is a script and ships with the page; what must not load unasked is a video, clip or audio file.
const HEAVY = /\.(webm|opus|mp3|m4a|mp4|ogg)(\?|$)|\/packs\//i;

function watchHeavy(page: import("@playwright/test").Page) {
  const seen: string[] = [];
  page.on("request", (r) => { if (HEAVY.test(new URL(r.url()).pathname)) seen.push(r.url()); });
  return seen;
}

test.describe("prefers-reduced-data", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("the hero is Calm, still, and requests no trailer, clip or audio", async ({ page }) => {
    await page.addInitScript(() => {
      const real = window.matchMedia.bind(window);
      window.matchMedia = (q: string) => {
        const m = real(q);
        if (!/prefers-reduced-data:\s*reduce/.test(q)) return m;
        return new Proxy(m, { get: (t, k) => (k === "matches" ? true : (() => { const v = (t as any)[k]; return typeof v === "function" ? v.bind(t) : v; })()) });
      };
    });
    const seen = watchHeavy(page);
    await page.goto("/");
    const stage = page.locator("#hero-stage");
    await expect(stage).toHaveAttribute("data-calm", "reduced-data", { timeout: 15_000 });
    await expect(stage).toHaveAttribute("data-live", "false");
    expect(await stage.getAttribute("data-phase")).toBeNull();
    await page.waitForTimeout(1200);
    expect(seen, "no heavy file is requested on load").toEqual([]);
    await expect(page.locator("h1")).toHaveText("Tatsuniya");
  });
});

test.describe("prefers-reduced-motion", () => {
  test.use({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  test("the hero is Calm and requests no trailer, clip or audio", async ({ page }) => {
    const seen = watchHeavy(page);
    await page.goto("/");
    await expect(page.locator("#hero-stage")).toHaveAttribute("data-calm", "reduced-motion", { timeout: 15_000 });
    await page.waitForTimeout(1200);
    expect(seen).toEqual([]);
  });
});

test.describe("360x640 (the Android 11 finding, MKT-P7)", () => {
  test.use({ viewport: { width: 360, height: 640 } });
  test("the name, the sentence and the free button are inside the viewport with no scroll", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#hero-stage")).toBeAttached();
    for (const loc of [page.locator("h1").first(), page.locator(".mkt-hero-sentence"), page.getByRole("link", { name: "Read a tale free" })]) {
      const b = await loc.boundingBox();
      expect(b, "box").not.toBeNull();
      expect(b!.y).toBeGreaterThanOrEqual(0);
      expect(b!.y + b!.height).toBeLessThanOrEqual(640);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
});
