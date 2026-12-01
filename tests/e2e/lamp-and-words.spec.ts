// FRIGHT 2.7. Property FRIGHT-P22. Requirements FRIGHT-R12.1, FRIGHT-R12.2, FRIGHT-R12.4, FRIGHT-R12.5. At 360x800.
// The demo tale is served with one lamp event and a budget added (the shipped file is untouched; it has no events).
import { test, expect, type Page } from "@playwright/test";
import { openReader, setFright, watch, fetchDemo } from "./reader-helpers";

async function serveLampEvent(page: Page) {
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await fetchDemo(route); // the demo fixture's beat 4 is its dark beat (reader-helpers, V-1)
    const tale = await res.json();
    tale.fright.events = [{ beat: 4, kind: "lamp", score: 4 }];
    tale.fright.budget = { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 };
    await route.fulfill({ response: res, json: tale });
  });
}

// IFACE S-6: a route.fetch still in flight when a test ends must not outlive it.
test.afterEach(async ({ page }) => {
  await page.unrouteAll({ behavior: "ignoreErrors" });
});
const goBeat = (page: Page, i: number) => page.evaluate((n) => document.querySelectorAll<HTMLElement>(".step-dot")[n]?.click(), i);
const lamp = (page: Page) => page.evaluate(() => document.documentElement.dataset.lamp);

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

test("Full Dark: the lamp goes out on beat 4, Light the lamp is 44 px, the plate keeps its floor, a tap relights", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await serveLampEvent(page);
  await openReader(page);
  await setFright(page, "fulldark");
  await goBeat(page, 3);
  await expect.poll(() => lamp(page)).toBe("out");
  const btn = page.locator("#btn-light-lamp");
  await expect(btn).toBeVisible();
  const box = await btn.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  // The ambient floor: the veil's alpha settles below 1 (after its 180 ms fade), so the art is never fully black.
  const alpha = () => page.evaluate(() => {
    const bg = getComputedStyle(document.getElementById("fitila-veil")!).backgroundColor;
    const m = bg.match(/rgba?\(([^)]+)\)/);
    return m ? Number(m[1]!.split(",")[3] ?? 1) : 1;
  });
  await expect.poll(alpha).toBeGreaterThan(0.5);
  expect(await alpha()).toBeLessThan(1);
  await btn.click();
  await expect.poll(() => lamp(page)).toBe("lit");
  await expect(btn).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(problems).toEqual([]);
});

test("the lamp relights by itself within lampOutMs (2500 ms)", async ({ page }) => {
  await serveLampEvent(page);
  await openReader(page);
  await setFright(page, "fulldark");
  await goBeat(page, 3);
  await expect.poll(() => lamp(page)).toBe("out");
  const t0 = Date.now();
  await expect.poll(() => lamp(page), { timeout: 4000, intervals: [100] }).toBe("lit");
  expect(Date.now() - t0).toBeLessThanOrEqual(2500 + 600);
});

test("words recede on a dark beat but stay in the DOM, and Show text restores the line", async ({ page }) => {
  await openReader(page);
  await setFright(page, "fulldark");
  await goBeat(page, 7); // the compiled tale's darkest beat, dread 0.95
  const dropped = page.locator('#sub-boko .word-token[data-dropped="true"]');
  await expect.poll(() => dropped.count()).toBeGreaterThan(0);
  expect(await dropped.count()).toBeLessThanOrEqual(3);
  expect(await dropped.first().textContent()).not.toBe("");
  // Owner, 1 Dec 2026: outside Immersive, "Show text" is a 44 px item in More.
  await page.locator("#btn-more").click();
  const show = page.locator("#act-show-text");
  await expect(show).toBeVisible();
  const box = await show.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await show.click();
  await expect(dropped).toHaveCount(0);
});

test("Gentle and reduced motion: no lamp-out, no receded word, full aperture", async ({ page }) => {
  await serveLampEvent(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReader(page);
  await goBeat(page, 3);
  await page.waitForTimeout(300);
  expect(await lamp(page)).toBe("lit");
  await expect(page.locator('#sub-boko .word-token[data-dropped="true"]')).toHaveCount(0);
  const scale = await page.evaluate(() => getComputedStyle(document.getElementById("fitila-veil")!).getPropertyValue("--lamp-scale").trim());
  expect(["", "1"]).toContain(scale);
});
