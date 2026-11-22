// READ 7.5 review round 5 (BL-A, BL-B, SF-A, SF-D) in a real browser at 360x640 and 390x844.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("BL-A: with the provenance open, its own text is the top element and the credit line is not on top of it", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      await page.locator("#prov-toggle").click();
      const kicker = await page.locator("#story-kicker").boundingBox();
      const sub = await page.locator("#brand-sub").boundingBox();
      expect(kicker && sub, "both lines shown").toBeTruthy();
      expect(sub!.y, `credit line ${JSON.stringify(sub)} sits under provenance ${JSON.stringify(kicker)}`).toBeGreaterThanOrEqual(kicker!.y + kicker!.height - 0.5);
      const top = await page.evaluate(() => {
        const k = document.getElementById("story-kicker")!.getBoundingClientRect();
        const e = document.elementFromPoint(k.x + 20, k.y + k.height / 2);
        return e?.id || e?.className || e?.tagName;
      });
      expect(top).toBe("story-kicker");
      await expect(page.locator("#story-kicker")).toContainText(/HA p\./);
      expect(problems).toEqual([]);
    });

    test("BL-B: the mode chip has a 44 px hit area and opens Settings", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      const hits = await page.evaluate(() => {
        const chip = document.getElementById("mode-chip")!;
        const r = chip.getBoundingClientRect();
        const cx = r.x + r.width / 2;
        const cy = r.y + r.height / 2;
        const at = (dy: number) => !!document.elementFromPoint(cx, cy + dy)?.closest("#mode-chip");
        let n = 0;
        for (let dy = -40; dy <= 40; dy++) if (document.elementFromPoint(cx, cy + dy)?.closest("#mode-chip")) n++;
        return { w: r.width, hitHeight: n, mid: at(0) };
      });
      expect(hits.mid).toBe(true);
      expect(hits.hitHeight, "px of hit area down the chip's centre line").toBeGreaterThanOrEqual(44);
      expect(hits.w).toBeGreaterThanOrEqual(44);
      await page.locator("#mode-chip").click();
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
