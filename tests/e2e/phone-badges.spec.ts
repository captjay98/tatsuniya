// READ-R19.5 (review BL-1) and READ-R19.3 (review SF-1): the voice badge is never cut off on a phone,
// and the provenance line is never covered by the credit line after a resize.
import { test, expect } from "@playwright/test";
import { openReader } from "./reader-helpers";

for (const width of [320, 360, 390]) {
  test(`${width}px: the voice and mode badges show all their text`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await openReader(page);
    for (const sel of [".audio-badge", ".mode-chip"]) {
      const loc = page.locator(sel).first();
      if ((await loc.count()) === 0 || !(await loc.isVisible())) continue;
      const m = await loc.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, t: el.textContent }));
      expect(m.sw, `${sel} "${m.t}" scrollWidth ${m.sw} > clientWidth ${m.cw}`).toBeLessThanOrEqual(m.cw);
    }
  });
}

test("--prov-h follows a resize while the provenance line is open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await openReader(page);
  await page.locator("#prov-toggle").click();
  await page.setViewportSize({ width: 320, height: 800 });
  await page.waitForTimeout(300);
  const m = await page.evaluate(() => {
    const kicker = document.querySelector<HTMLElement>(".story-kicker")!;
    const root = document.querySelector<HTMLElement>("[data-prov-open]")!;
    return { h: kicker.offsetHeight, v: parseFloat(root.style.getPropertyValue("--prov-h") || "0") };
  });
  expect(m.v).toBeGreaterThanOrEqual(m.h - 0.5);
});
