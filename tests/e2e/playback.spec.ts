// READ 3.6 and 3.7 (READ-R9.1 to READ-R9.6): captions, controls, speeds, loop, hikima and no sound before a gesture.
import { test, expect } from "@playwright/test";
import { openReader, watch, useDemoFixture } from "./reader-helpers";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { __audioContexts: number; AudioContext: typeof AudioContext };
    w.__audioContexts = 0;
    const Real = w.AudioContext;
    if (Real) {
      w.AudioContext = class extends Real {
        constructor(...a: ConstructorParameters<typeof AudioContext>) { super(...a); w.__audioContexts++; }
      } as typeof AudioContext;
    }
  });
});

test("captions, badge, controls, speeds, loop and hikima", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 1440, height: 900 });
  // The hikima-card mechanics run on the mock demo fixture: the compiled auta-dodo has no isHikima beat and its `hikima`
  // copies the last beat (docs/spec-issues.md, 24 Nov 2026, hikima). reader-helpers, V-1.
  await useDemoFixture(page);
  await openReader(page);
  const tale = await (await page.request.get("/demo/auta-dodo.json")).json();

  const order = await page.locator(".caption-stack > *").evaluateAll((els) => els.map((e) => e.id));
  expect(order.indexOf("sub-boko-wrap")).toBeLessThan(order.indexOf("sub-en"));
  await expect(page.locator("#sub-en")).toHaveText(tale.beats[0].en);
  await expect(page.locator("#audio-badge")).toHaveText("Text preview");
  await expect(page.locator("#btn-prev")).toHaveAttribute("aria-label", /baya/);
  await expect(page.locator("#btn-play")).toHaveAttribute("aria-label", /kunna karatu/);
  await expect(page.locator("#btn-next")).toHaveAttribute("aria-label", /gaba/);
  await expect(page.locator("#beat-counter")).toHaveText(`1 / ${tale.beats.length}`);

  await page.locator("#btn-settings").click();
  await expect(page.locator("[data-set-speed]")).toHaveCount(3);
  await page.locator("#btn-loop-toggle").click();
  await expect(page.locator("#btn-loop-toggle")).toHaveAttribute("aria-pressed", "true");
  await page.locator("#chk-en").uncheck();
  await expect(page.locator("#sub-en")).toBeHidden();
  await page.locator("#chk-en").check();
  await page.keyboard.press("Escape");

  for (let i = 1; i < tale.beats.length; i++) {
    await expect(page.locator("#hikima-card")).toBeHidden();
    await page.locator("#btn-next").click();
  }
  await expect(page.locator("#hikima-card")).toBeVisible();
  await expect(page.locator("#hikima-ha")).toHaveText(tale.hikima.ha);
  expect(problems).toEqual([]);
});

test("no audio context before the first gesture; the cadence preview plays with sound off", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __audioContexts: number }).__audioContexts)).toBe(0);
  await page.locator("#gate-skip").click();
  await page.locator("#btn-play").click();
  await expect(page.locator("#btn-play")).toHaveAttribute("aria-label", /dakata/);
  await expect(page.locator('#sub-boko [aria-current="true"]')).toHaveCount(1, { timeout: 5000 });
});
