// Review S-10 of marketing-site 6.x (MKT-R5.2 "one preview plate with a short lamp-reveal"; MKT-R17; fright-and-safety: every animation
// has a reduced-motion override and a static state). Proved with computed style in a real browser (TE-6), not a regex on CSS.
// The reveal is CSS only: a lamp-shaped mask that opens once, then the plate stays fully lit. No flash, no loop, no sound.
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 360, height: 800 } });
const pic = '[data-tale-preview] .mkt-preview-plate picture';

test("the preview plate has a short, single lamp-reveal that ends fully lit", async ({ page }) => {
  await page.goto("/tales/auta-dodo");
  const s = await page.locator(pic).evaluate((e) => {
    const c = getComputedStyle(e);
    return { name: c.animationName, dur: parseFloat(c.animationDuration), count: c.animationIterationCount, fill: c.animationFillMode, mask: c.maskImage || (c as any).webkitMaskImage };
  });
  expect(s.name).toBe("mkt-lamp-reveal");
  expect(s.dur).toBeGreaterThan(0);
  expect(s.dur, "short").toBeLessThanOrEqual(2.5);
  expect(s.count).toBe("1");
  expect(s.fill).toMatch(/both|forwards/);
  expect(s.mask).toMatch(/radial-gradient/);
  // once it ends the whole plate shows: the mask circle is past the corners
  await page.waitForTimeout(2800);
  const r = await page.locator(pic).evaluate((e) => getComputedStyle(e).getPropertyValue("--mkt-reveal").trim());
  expect(parseFloat(r)).toBeGreaterThanOrEqual(150);
});

test.describe("Reduced Motion", () => {
  test.use({ reducedMotion: "reduce" });
  test("no reveal: the plate is static and fully lit from the start", async ({ page }) => {
    await page.goto("/tales/auta-dodo");
    const s = await page.locator(pic).evaluate((e) => {
      const c = getComputedStyle(e);
      return { name: c.animationName, mask: c.maskImage || (c as any).webkitMaskImage };
    });
    expect(s.name).toBe("none");
    expect(s.mask).toBe("none");
  });
});

test("the in-app Reduced Motion switch also stops the reveal", async ({ page }) => {
  await page.goto("/tales/auta-dodo");
  await page.evaluate(() => document.documentElement.setAttribute("data-reduced-motion", "true"));
  const s = await page.locator(pic).evaluate((e) => { const c = getComputedStyle(e); return { name: c.animationName, mask: c.maskImage || (c as any).webkitMaskImage }; });
  expect(s.name).toBe("none");
  expect(s.mask).toBe("none");
});

// Review N-f: Gentle widens the lamp and removes creeping motion (fright-and-safety), so the reveal is off in Gentle too.
test("Gentle (html[data-fright=gentle]) also stops the reveal", async ({ page }) => {
  await page.goto("/tales/auta-dodo");
  await page.evaluate(() => document.documentElement.setAttribute("data-fright", "gentle"));
  const s = await page.locator(pic).evaluate((e) => { const c = getComputedStyle(e); return { name: c.animationName, mask: c.maskImage || (c as any).webkitMaskImage }; });
  expect(s.name).toBe("none");
  expect(s.mask).toBe("none");
});
