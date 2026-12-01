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

// Owner, 1 Dec 2026: the provenance line left the reading screen for the Source sheet; there it is never cut off.
test("320px: the Source labels and page line show all their text", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await openReader(page);
  await expect(page.locator("#story-kicker")).toBeHidden();
  await page.locator("#btn-source").click();
  for (const sel of ["#src-labels", ".src-beat-meta:has(.src-beat-page)"]) {
    const m = await page.locator(sel).first().evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth, t: el.textContent }));
    expect(m.sw, `${sel} "${m.t}" is cut off`).toBeLessThanOrEqual(m.cw);
  }
});
