// READ 7.2 (READ-R15.1 to READ-R15.3, READ-P28): the header is compact at 360 px, keeps "(tsinke)" and clears the source line.
import { test, expect } from "@playwright/test";
import { openReader, watch, visibleRects, intersects } from "./reader-helpers";

for (const vp of [{ width: 360, height: 640 }, { width: 360, height: 800 }]) {
  test(`header at ${vp.width}x${vp.height}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    const head = (await visibleRects(page, ".site-head"))[0]!;
    const lineHeight = await page.locator(".brand h1").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
    expect(head.h, "at most two lines").toBeLessThanOrEqual(Math.ceil(lineHeight * 1.6 * 2) + 24);
    expect(await page.locator("#btn-ritual").innerText()).toContain("(tsinke)");
    expect((await visibleRects(page, "#btn-ritual .pill-ha")).length, "(tsinke) is visible").toBe(1);
    expect(await page.locator(".site-head").evaluate((e) => e.scrollWidth <= e.clientWidth)).toBe(true);
    const h1 = (await visibleRects(page, ".brand h1"))[0]!;
    expect(h1.h, "brand is not wrapped").toBeLessThanOrEqual(lineHeight * 1.5);
    const sub = await visibleRects(page, "#brand-sub");
    const kicker = await visibleRects(page, "#story-kicker");
    for (const s of sub) for (const k of kicker) expect(intersects(s, k), "brand sub-line vs source line").toBe(false);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}
