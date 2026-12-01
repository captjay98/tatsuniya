// READ 7.5 review round 5 (BL-A, BL-B, SF-A, SF-D) in a real browser at 360x640 and 390x844.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    // Owner, 1 Dec 2026: the provenance line and the header credit left the reading screen; nothing sits on the Hausa line.
    test("BL-A: no provenance or credit line on screen, and the Hausa line is the top element where it sits", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      await expect(page.locator("#story-kicker")).toBeHidden();
      await expect(page.locator("#brand-sub")).toBeHidden();
      const top = await page.evaluate(() => {
        const k = document.getElementById("sub-boko")!.getBoundingClientRect();
        const e = document.elementFromPoint(k.x + 20, k.y + Math.min(12, k.height / 2));
        return !!e?.closest("#sub-boko");
      });
      expect(top).toBe(true);
      expect(problems).toEqual([]);
    });

    // Owner, 1 Dec 2026: the mode chip left the screen; the level is set in Settings, one 44 px item in More.
    test("BL-B: Settings is a 44 px item in More and opens the settings sheet", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      await expect(page.locator("#mode-chip")).toBeHidden();
      await page.locator("#btn-more").click();
      const item = page.locator("#act-settings");
      const box = (await item.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(43.5);
      expect(box.width).toBeGreaterThanOrEqual(44);
      await item.click();
      await expect(page.locator("#settings-dialog")).toBeVisible();
      expect(problems).toEqual([]);
    });

    test("SF-D: every badge in the meta row sits inside the viewport", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      const boxes = await page.evaluate(() =>
        ["#prov-toggle", "#draft-badge", "#mode-chip", "#audio-badge"].map((s) => {
          const e = document.querySelector(s) as HTMLElement | null;
          const r = e?.getBoundingClientRect();
          return { s, shown: !!e && !e.hidden && !!r && r.width > 0, right: r?.right ?? 0, left: r?.left ?? 0 };
        }),
      );
      for (const b of boxes.filter((x) => x.shown)) {
        expect(b.right, `${b.s} right edge`).toBeLessThanOrEqual(vp.width + 0.5);
        expect(b.left, `${b.s} left edge`).toBeGreaterThanOrEqual(-0.5);
      }
      expect(problems).toEqual([]);
    });
  });
}

test.describe("SF-A: a browser with no Popover API", () => {
  test.use({ viewport: { width: 360, height: 640 } });
  test("the More sheet is shut until tapped, opens, and closes on an outside tap", async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.addInitScript(() => {
      delete (HTMLElement.prototype as unknown as { showPopover?: unknown }).showPopover;
      delete (HTMLElement.prototype as unknown as { hidePopover?: unknown }).hidePopover;
      // an old browser ignores the attributes, so the page's own code is the only way to open the sheet
      const strip = (n: Element) => {
        n.removeAttribute("popovertarget");
        n.removeAttribute("popover");
        n.querySelectorAll("[popovertarget],[popover]").forEach(strip);
      };
      new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n instanceof Element && strip(n)))).observe(document, { childList: true, subtree: true });
    });
    await openReader(page);
    expect(await page.locator("#btn-more").getAttribute("popovertarget")).toBeNull();
    await expect(page.locator("#more-popover")).toBeHidden();
    await page.locator("#btn-more").click();
    await expect(page.locator("#more-popover")).toBeVisible();
    await page.mouse.click(180, 60);
    await expect(page.locator("#more-popover")).toBeHidden();
    await page.locator("#btn-more").click();
    await page.locator("#act-settings").click();
    await expect(page.locator("#settings-dialog")).toBeVisible();
    expect(problems).toEqual([]);
  });
});
