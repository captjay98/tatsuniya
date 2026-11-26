// d41-reader-r1 F4: at 1440 the beat dots of a 45-50 beat tale stay inside their own region and never run under the player or More.
import { test, expect } from "@playwright/test";
import { watch } from "./reader-helpers";

for (const slug of ["cheated-death", "baby-witch-town"]) {
  test(`${slug} at 1440: dots do not overlap the bar controls`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
    await page.goto(`/tales/${slug}/read`);
    await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
    await page.locator("#gate-skip").click();
    if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();

    const steps = (await page.locator("#steps").boundingBox())!;
    const prev = (await page.locator("#btn-prev").boundingBox())!;
    expect(steps.x + steps.width, "steps end before ‹").toBeLessThanOrEqual(prev.x + 0.5);
    // Every dot that is painted inside the visible region must lie inside it; the rest scroll (overflow-x on #steps).
    expect(await page.locator("#steps").evaluate((e) => getComputedStyle(e).overflowX)).toBe("auto");
    const more = (await page.locator("#btn-more").boundingBox())!;
    expect(more.x + more.width, "More is not cut at the right edge").toBeLessThanOrEqual(1440);
    const dots = await page.locator("#steps .step-dot").evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
    const visibleDots = dots.filter((d) => d.left >= steps.x - 0.5 && d.right <= steps.x + steps.width + 0.5);
    for (const d of visibleDots) expect(d.right).toBeLessThanOrEqual(prev.x + 0.5);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}
