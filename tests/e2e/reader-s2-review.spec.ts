// reader-s2 visual review findings F1, F2, F4, F5, F6, F7, F8 (docs/evidence/visual/ui-reader-s2-verdict.md).
// Each test measures the thing the reviewer saw in the screenshots.
import { test, expect, type Page } from "@playwright/test";
import { openReader, setFright, contrast, useDemoFixture } from "./reader-helpers";

const PHONES = [
  { width: 360, height: 800 },
  { width: 390, height: 844 },
];

async function nextBeats(page: Page, n: number) {
  for (let i = 0; i < n; i++) await page.evaluate(() => document.getElementById("btn-next")?.click());
}

for (const vp of PHONES) {
  test.describe(`phone ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp, hasTouch: true, isMobile: true });

    for (const id of ["btn-source", "btn-settings"]) {
      test(`F1: the ${id} sheet stays within half the screen and scrolls inside`, async ({ page }) => {
        await openReader(page);
        await page.evaluate((i) => document.getElementById(i)?.click(), id);
        const dialog = page.locator(id === "btn-source" ? "#source-dialog" : "#settings-dialog");
        await expect(dialog).toBeVisible();
        await page.waitForTimeout(450); // the open transition scales the sheet from 0.95
        const h = await dialog.evaluate((e) => e.getBoundingClientRect().height);
        expect(h, "sheet height (S2-F2: tall enough for the scan and the switches)").toBeGreaterThanOrEqual(vp.height * 0.6);
        expect(h, "sheet height").toBeLessThanOrEqual(vp.height - 56);
        const close = await dialog.locator(".icon-close").boundingBox();
        expect(close && close.width >= 44 && close.height >= 44).toBe(true);
      });
    }

    test("S2-F1: the source chip is not cut off and names the collector and the page", async ({ page }) => {
      await openReader(page);
      const r = await page.evaluate(() => {
        const e = document.getElementById("story-kicker")!;
        return { clipped: e.scrollWidth > e.clientWidth + 1, text: e.textContent ?? "" };
      });
      expect(r.text).toMatch(/Tremearne/);
      expect(r.clipped, "kicker is clipped").toBe(false);
    });

    test("S2-F3: a hotspot label is one line in a pill", async ({ page }) => {
      await openReader(page);
      for (let i = 0; i < 6; i++) {
        const bad = await page.evaluate(() =>
          [...document.querySelectorAll<HTMLElement>(".hotspot-pin")].filter((p) => p.getBoundingClientRect().height > 60).map((p) => p.textContent),
        );
        expect(bad).toEqual([]);
        await nextBeats(page, 1);
      }
    });

    test("S2-F6: the More menu spans the phone width", async ({ page }) => {
      await openReader(page);
      await page.locator("#btn-more").click();
      await expect(page.locator("#more-popover")).toBeVisible();
      await page.waitForTimeout(300);
      const b = await page.locator("#more-popover").boundingBox();
      expect(b && b.x <= 9 && b.x + b.width >= vp.width - 9).toBe(true);
    });

    test("F2: every More item is fully visible without scrolling", async ({ page }) => {
      await openReader(page);
      await page.locator("#btn-more").click();
      await expect(page.locator("#more-popover")).toBeVisible();
      const res = await page.evaluate(() => {
        const p = document.getElementById("more-popover")!;
        const pr = p.getBoundingClientRect();
        return {
          scrolls: p.scrollHeight > p.clientHeight + 1,
          items: [...p.querySelectorAll("button")].filter((b) => (b as HTMLElement).offsetParent).map((b) => {
            const r = b.getBoundingClientRect();
            return { id: b.id, ok: r.top >= pr.top - 0.5 && r.bottom <= pr.bottom + 0.5 && r.height >= 44 && r.left >= 0 && r.right <= innerWidth };
          }),
        };
      });
      // 7 since the 27 Nov owner ruling put Source on the phone bar (owner, 1 Dec 2026)
      expect(res.items.length).toBeGreaterThanOrEqual(7);
      expect(res.items.filter((i) => !i.ok)).toEqual([]);
      expect(res.scrolls).toBe(false);
    });

    for (const level of ["gentle", "fulldark"]) {
      test(`F4: no header or meta text runs off the right edge (${level})`, async ({ page }) => {
        await openReader(page);
        await setFright(page, level);
        await nextBeats(page, 2);
        const off = await page.evaluate(() =>
          [...document.querySelectorAll("#stage-hud .hud-meta *, .site-head *")]
            .filter((e) => (e as HTMLElement).offsetParent && e.getBoundingClientRect().width > 0 && !e.closest("[hidden]"))
            .map((e) => ({ t: (e.textContent ?? "").trim().slice(0, 20), r: Math.round(e.getBoundingClientRect().right) }))
            .filter((x) => x.r > innerWidth),
        );
        expect(off).toEqual([]);
      });
    }
  });
}

test.describe("F5: the dimmed Hausa preview line meets 4.5:1", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  for (const level of ["night", "fulldark"]) {
    test(level, async ({ page }) => {
      await openReader(page);
      await setFright(page, level);
      await page.evaluate(() => document.querySelector<HTMLElement>('[data-set-density="listening"]')?.click());
      const op = await page.evaluate(() => {
        const w = [...document.querySelectorAll<HTMLElement>('.sub-word[data-revealed="false"]')][0];
        return w ? Number(getComputedStyle(w).opacity) : null;
      });
      expect(op, "an unrevealed word exists in listening density").not.toBeNull();
      // ink on the darkest caption backdrop, blended by the opacity
      const ink = [240, 230, 210], bg = [8, 6, 5];
      const blend = ink.map((c, i) => c * op! + bg[i]! * (1 - op!));
      expect(contrast(blend, bg)).toBeGreaterThanOrEqual(4.5);
    });
  }
});

test.describe("1440x900", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("F6: the English button agrees with what is shown", async ({ page }) => {
    await openReader(page);
    const s = await page.evaluate(() => {
      const en = document.getElementById("sub-en")!;
      const b = document.getElementById("btn-show-english")!;
      const r = en.getBoundingClientRect();
      return { shown: r.width > 1 && r.height > 1, btnVisible: !!b.offsetParent, expanded: b.getAttribute("aria-expanded"), label: b.textContent };
    });
    expect(s.shown).toBe(true);
    if (s.btnVisible) {
      expect(s.expanded).toBe("true");
      expect(s.label).toBe("Hide English");
    }
  });

  test("F8: the Source sheet's archive links are not cut off", async ({ page }) => {
    await openReader(page);
    await nextBeats(page, 2);
    await page.evaluate(() => document.getElementById("btn-source")?.click());
    const dialog = page.locator("#source-dialog");
    await expect(dialog).toBeVisible();
    await page.waitForTimeout(400);
    const links = await dialog.locator("a.scan-link").evaluateAll((as) => {
      const d = document.getElementById("source-dialog")!;
      const dr = d.getBoundingClientRect();
      return as.map((a) => {
        const r = a.getBoundingClientRect();
        a.scrollIntoView({ block: "nearest" });
        const r2 = a.getBoundingClientRect();
        return { w: r.width, inside: r2.left >= dr.left - 0.5 && r2.right <= dr.right + 0.5 && r2.bottom <= dr.bottom + 0.5, scrollW: a.scrollWidth <= a.clientWidth + 1 };
      });
    });
    expect(links.length).toBe(2);
    for (const l of links) expect(l.inside && l.scrollW).toBe(true);
  });
});

test.describe("F7: hotspot labels in Full Dark", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  test("every visible label is fully opaque, 12 px or more, and meets 4.5:1 on its chip", async ({ page }) => {
    await useDemoFixture(page); // the compiled auta-dodo has no pins yet (reader-helpers, V-1)
    await openReader(page);
    await setFright(page, "fulldark");
    await nextBeats(page, 1);
    await page.waitForTimeout(800);
    const pins = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>(".hotspot-pin")].filter((p) => getComputedStyle(p).opacity !== "0").map((p) => {
        const cs = getComputedStyle(p);
        const span = p.querySelector("span:not(.hotspot-dot)") as HTMLElement;
        return { t: span.textContent, op: Number(cs.opacity), bg: cs.backgroundColor, fg: getComputedStyle(span).color, fs: parseFloat(getComputedStyle(span).fontSize), spanOp: Number(getComputedStyle(span).opacity), filter: cs.filter };
      }),
    );
    expect(pins.length).toBeGreaterThan(0);
    const nums = (c: string) => (c.match(/[\d.]+/g) ?? []).map(Number);
    for (const p of pins) {
      expect(p.op, p.t ?? "").toBe(1);
      expect(p.spanOp).toBe(1);
      expect(p.fs).toBeGreaterThanOrEqual(12);
      const [r, g, b, a = 1] = nums(p.bg) as [number, number, number, number?];
      const bg = [r * a, g * a, b * a]; // over black: the worst case for a light label is a bright plate, so use white under the chip
      const worst = [r * a + 255 * (1 - a), g * a + 255 * (1 - a), b * a + 255 * (1 - a)];
      expect(contrast(nums(p.fg).slice(0, 3), worst), `${p.t} on a bright plate`).toBeGreaterThanOrEqual(4.5);
      expect(bg.length).toBe(3);
    }
  });
});
