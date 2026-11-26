// LIB 4.6. Requirements LIB-R8.3, LIB-R8.5. Properties LIB-P21, LIB-P22.
// A missing lazy file (clip or poster) never blocks the story: the still plate and the beat's text stay, the layer
// is removed, and the next beat still opens. The pack-state half ("partial") is proved in tests/unit/PackStateTest.ts.
// NOT RUN by the engineer lane (PR-6): needs a Playwright run by the lane that owns the build.
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

async function serveBrokenClip(page: Page, { poster404 }: { poster404: boolean }) {
  const hits = { clip: 0, poster: 0 };
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const tale = await res.json();
    tale.scenes.lair.clips = [{ src: "./art/missing-clip.webm", poster: "./art/missing-clip-poster.png", bytes: 4096, durationSec: 4, loop: true, maskedByLamp: true, beat: 4 }];
    await route.fulfill({ response: res, json: tale });
  });
  await page.route("**/art/missing-clip.webm", (route) => { hits.clip++; return route.fulfill({ status: 404, body: "" }); });
  if (poster404) await page.route("**/art/missing-clip-poster.png", (route) => { hits.poster++; return route.fulfill({ status: 404, body: "" }); });
  return hits;
}
const goBeat = (page: Page, i: number) => page.evaluate((n) => document.querySelectorAll<HTMLElement>(".step-dot")[n]?.click(), i);

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

test("a clip that is missing leaves the plate and the text, removes the layer, and the story goes on", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL).filter((p) => !/404|Failed to load resource|clip/i.test(String(p)));
  const hits = await serveBrokenClip(page, { poster404: false });
  await openReader(page);
  await goBeat(page, 3);
  await expect.poll(() => hits.clip, { timeout: 5000 }).toBeGreaterThan(0);
  await expect(page.locator(".clip-layer video")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator("#stage-art")).toBeVisible();
  await expect(page.locator("#caption-ha, .caption-stack").first()).toBeVisible();
  await goBeat(page, 4);
  await expect(page.locator("#btn-next")).toBeEnabled();
  expect(problems).toEqual([]);
});

test("Reduced Motion with a missing poster: no video was ever asked for, no layer is left, the text stays", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hits = await serveBrokenClip(page, { poster404: true });
  await openReader(page);
  await goBeat(page, 3);
  await expect.poll(() => hits.poster, { timeout: 5000 }).toBeGreaterThan(0);
  expect(hits.clip, "poster mode never requests the video").toBe(0);
  await expect(page.locator(".clip-layer")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator("#stage-art")).toBeVisible();
  await expect(page.locator(".caption-stack").first()).toBeVisible();
});
