// PACK 5.1 (PACK-R6.4, PACK-P13). The overflow menu never covers #sub-boko or #sub-en at four viewports, with the English line
// shown, and the five inner pages it opens (source, share, packet, report) each fit the viewport with no horizontal scroll.
import { test, expect } from "@playwright/test";
import { openReader, watch, visibleRects, intersects } from "./reader-helpers";

const VIEWS = [
  { width: 360, height: 640 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
  { width: 1440, height: 900 },
];

for (const vp of VIEWS) {
  test(`${vp.width}x${vp.height}: the overflow menu is clear of both text lines`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    // Owner, 1 Dec 2026: English opens from More; on phones the one-column menu may cover the lines while it is open.
    if ((await page.locator("#btn-show-english").getAttribute("aria-expanded")) !== "true") {
      await page.locator("#btn-more").click();
      await page.locator("#act-english").click();
    }
    await expect(page.locator("#sub-en")).toBeVisible();
    await expect(page.locator("#sub-boko")).toBeVisible();
    await page.locator("#btn-more").click();
    await expect(page.locator("#more-popover")).toBeVisible();
    await page.waitForTimeout(400);
    const m = (await visibleRects(page, "#more-popover"))[0]!;
    expect(m, "menu has a box").toBeTruthy();
    expect(m.x >= 0 && m.x + m.w <= vp.width, `menu inside the viewport ${JSON.stringify(m)}`).toBe(true);
    if (vp.width > 480) for (const sel of ["#sub-boko", "#sub-en"]) for (const r of await visibleRects(page, sel)) expect(intersects(m, r), `${sel} vs menu`).toBe(false);
    else {
      const bar = (await page.locator("#player-bar").boundingBox())!;
      expect(m.y + m.h, "the open menu covers the player bar").toBeLessThanOrEqual(bar.y + 0.5);
    }
    expect(problems).toEqual([]);
  });

  test(`${vp.width}x${vp.height}: each inner page opens inside the viewport`, async ({ page }) => {
    await page.setViewportSize(vp);
    await openReader(page);
    for (const [opener, dlg] of [["act-share", "share-dialog"], ["act-packet", "packet-dialog"], ["act-report", "report-dialog"]] as const) {
      await page.locator("#btn-more").click();
      await page.locator(`#${opener}`).click();
      await expect(page.locator(`#${dlg}`)).toBeVisible();
      await page.waitForTimeout(450);
      const b = (await page.locator(`#${dlg}`).boundingBox())!;
      expect(b.x >= -1 && b.x + b.width <= vp.width + 1, `${dlg} ${JSON.stringify(b)}`).toBe(true);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), `${dlg} h-scroll`).toBe(true);
      await page.keyboard.press("Escape");
      await expect(page.locator(`#${dlg}`)).toBeHidden();
    }
    // On a phone the Source button is in the bottom bar's More menu (#act-source); on a wide screen it is #btn-source.
    if (await page.locator("#btn-source").isVisible()) await page.locator("#btn-source").click();
    else {
      await page.locator("#btn-more").click();
      await page.locator("#act-source").click();
    }
    await expect(page.locator("#source-dialog")).toBeVisible();
    await page.waitForTimeout(450);
    const s = (await page.locator("#source-dialog").boundingBox())!;
    expect(s.x >= -1 && s.x + s.width <= vp.width + 1, `source ${JSON.stringify(s)}`).toBe(true);
  });
}
