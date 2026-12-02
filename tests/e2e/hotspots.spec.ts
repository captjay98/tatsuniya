// READ 3.2 (READ-R3.2 to READ-R3.4, READ-P4, READ-P6): pins stay inside [8, W-8], are at least 44 px tall and are
// recomputed on resize, orientation and scene change; player-bar controls are at least 44x44 and the bar does not overflow.
import { test, expect, type Page } from "@playwright/test";
import { VIEWPORTS, openReader, watch, useDemoFixture } from "./reader-helpers";

// The compiled auta-dodo has no hotspots yet; the pins are tested on the mock demo fixture (reader-helpers, V-1).
test.beforeEach(async ({ page }) => { await useDemoFixture(page); });

async function pinBoxes(page: Page) {
  return page.locator(".hotspot-pin").evaluateAll((pins) =>
    pins.filter((p) => getComputedStyle(p).opacity !== "0").map((p) => { const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height }; }),
  );
}
async function expectPinsInside(page: Page, width: number) {
  await page.waitForTimeout(250);
  const boxes = await pinBoxes(page);
  expect(boxes.length).toBeGreaterThan(0);
  for (const b of boxes) {
    expect(b.left).toBeGreaterThanOrEqual(8 - 0.5);
    expect(b.right).toBeLessThanOrEqual(width - 8 + 0.5);
    expect(b.height).toBeGreaterThanOrEqual(44 - 0.5);
  }
}

for (const vp of VIEWPORTS) {
  test(`pins clamp and controls are 44 px at ${vp.name}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openReader(page);
    await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-set-fright="gentle"]')?.click());
    for (let beat = 0; beat < 6; beat++) {
      if (beat > 0) await page.locator("#btn-next").click();
      if ((await page.locator(".hotspot-pin").count()) > 0) await expectPinsInside(page, vp.width);
    }
    const bar = page.locator("#player-bar");
    expect(await bar.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const phone = vp.width <= 480; // Source and Settings move into the More menu on a phone
    for (const id of ["btn-prev", "btn-play", "btn-next", "btn-more", ...(phone ? [] : ["btn-source", "btn-settings"])]) {
      const b = await page.locator(`#${id}`).boundingBox();
      expect(b && b.width >= 44 && b.height >= 44, `${id} ${JSON.stringify(b)}`).toBe(true);
    }
    if (phone) {
      await page.locator("#btn-more").click();
      for (const id of ["act-settings"]) { // Source is on the phone bar since the 27 Nov owner ruling
        const b = await page.locator(`#${id}`).boundingBox();
        expect(b && b.width >= 44 && b.height >= 44, `${id} ${JSON.stringify(b)}`).toBe(true);
      }
    }
    expect(problems).toEqual([]);
  });
}

test("pins are recomputed on resize (orientation has its own test below)", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-set-fright="gentle"]')?.click());
  await expectPinsInside(page, 1440);
  await page.setViewportSize({ width: 360, height: 800 });
  await expectPinsInside(page, 360);
  await page.setViewportSize({ width: 800, height: 360 });
  await expectPinsInside(page, 800);
});

// Mutation-proof (3.2 reviewer blocker): knock every pin out of bounds by hand, fire ONLY the one event under test
// (no viewport change, so the resize listener cannot do the work), and require the pins to come back inside [8, W-8].
async function displacePins(page: Page) {
  await page.locator(".hotspot-pin").evaluateAll((pins) => pins.forEach((p) => { (p as HTMLElement).style.left = "-900px"; }));
  expect((await pinBoxes(page)).every((b) => b.right < 8)).toBe(true);
}

test("orientationchange alone recomputes displaced pins", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-set-fright="gentle"]')?.click());
  await expectPinsInside(page, 360);
  await displacePins(page);
  await page.evaluate(() => window.dispatchEvent(new Event("orientationchange")));
  await expectPinsInside(page, 360);
});

// SF-7: the default Night level with full motion (no reduced-motion emulation, no Gentle switch), and a font-load recompute.
for (const vp of VIEWPORTS) {
  test(`pins stay inside the stage with full motion at the default level, ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await openReader(page);
    let seen = 0;
    for (let beat = 0; beat < 6; beat++) {
      if (beat > 0) await page.locator("#btn-next").click();
      await page.waitForTimeout(250);
      const boxes = await page.locator(".hotspot-pin").evaluateAll((pins) => pins.map((p) => { const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, height: r.height }; }));
      for (const b of boxes) {
        seen++;
        expect(b.left).toBeGreaterThanOrEqual(8 - 0.5);
        expect(b.right).toBeLessThanOrEqual(vp.width - 8 + 0.5);
        expect(b.height).toBeGreaterThanOrEqual(44 - 0.5);
      }
    }
    expect(seen).toBeGreaterThan(0);
  });
}

test("pins are recomputed when a font finishes loading", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-set-fright="gentle"]')?.click());
  await page.evaluate(() => document.fonts.ready);
  await expectPinsInside(page, 360);
  // The dispatched `loadingdone` is synthetic: it proves the listener is wired, not that a real font swap moves the pins.
  await displacePins(page);
  await page.evaluate(() => document.fonts.dispatchEvent(new Event("loadingdone")));
  await expectPinsInside(page, 360);
});
