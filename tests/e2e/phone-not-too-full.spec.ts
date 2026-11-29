// READ 7.5 (READ-R19.1 to READ-R19.5, READ-P33): on a phone the plate keeps its share, English is collapsed behind one tap,
// the header and provenance are one line each, the player bar is one row with "More", and nothing is removed.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { openReader, watch, setDensity, visibleRects, chromeRects, unionHeight } from "./reader-helpers";

const cfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "config/reader.json"), "utf8"));
const PHONES = [
  { width: 360, height: 640 },
  { width: 360, height: 800 },
  { width: 390, height: 844 },
];
const DENSITIES = ["reading", "listening", "immersive"] as const;

for (const vp of PHONES) {
  test.describe(`${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("the plate keeps its share on every beat, in every density, with and without the sheet", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      const beats = await page.locator("#beat-counter").innerText().then((t) => Number(t.split("/")[1]));
      expect(beats).toBeGreaterThan(1);
      for (const density of DENSITIES) {
        await setDensity(page, density);
        await page.evaluate(() => document.querySelector<HTMLElement>("#btn-source") && 0);
        for (let i = 0; i < beats; i++) {
          if (i > 0) await page.locator("#btn-next").click();
          const rects = await chromeRects(page);
          const covered = unionHeight(rects, vp.height);
          const share = 1 - covered / vp.height;
          expect(share, `${density} beat ${i + 1}: plate share`).toBeGreaterThanOrEqual(cfg.plateShare[density] - 0.005);
          const sum = rects.reduce((s, r) => s + r.h, 0);
          expect(sum / vp.height, `${density} beat ${i + 1}: chrome sum`).toBeLessThanOrEqual(cfg.chromeShare + 0.005);
        }
        // with the More sheet open on the last beat
        await page.locator("#btn-more").click();
        await expect(page.locator("#more-popover")).toBeVisible();
        const open = await chromeRects(page, ["#more-popover"]);
        expect(1 - unionHeight(open, vp.height) / vp.height, `${density}: plate share with the sheet open`).toBeGreaterThanOrEqual(cfg.plateShare[density] - 0.005);
        await page.keyboard.press("Escape");
        await expect(page.locator("#more-popover")).toBeHidden();
        await page.evaluate(() => document.querySelector<HTMLElement>("#btn-prev") && 0);
        for (let i = 1; i < beats; i++) await page.locator("#btn-prev").click();
      }
      expect(problems).toEqual([]);
    });

    test("English starts collapsed behind a 44 px 'Show English', remembers the choice, and stays in the DOM", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      const btn = page.locator("#btn-show-english");
      const box = await btn.boundingBox();
      expect(box && box.width >= 44 && box.height >= 44, JSON.stringify(box)).toBe(true);
      await expect(btn).toHaveAttribute("aria-expanded", "false");
      expect((await visibleRects(page, "#sub-en")).length).toBe(0);
      expect((await page.locator("#sub-en").innerText()).length).toBeGreaterThan(0);
      await btn.click();
      await expect(btn).toHaveAttribute("aria-expanded", "true");
      expect((await visibleRects(page, "#sub-en")).length).toBe(1);
      await page.reload();
      await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached();
      await page.locator("#gate-skip").click();
      await expect(page.locator("#btn-show-english")).toHaveAttribute("aria-expanded", "true");
      expect(problems).toEqual([]);
    });

    test("one-line header and provenance; one player-bar row with More; the rest lives in the sheet", async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await openReader(page);
      const head = (await visibleRects(page, ".site-head"))[0]!;
      expect(head.h, "header height").toBeLessThanOrEqual(56);
      const kicker = (await visibleRects(page, "#story-kicker"))[0]!;
      expect(kicker.h, "provenance is one line").toBeLessThanOrEqual(24);
      const tops = [];
      // Ruling 2 (27 Nov): Source sits on the phone bottom bar; only Settings stays in the overflow sheet.
      for (const id of ["btn-prev", "btn-play", "btn-next", "btn-source", "btn-more"]) {
        const b = await page.locator(`#${id}`).boundingBox();
        expect(b && b.width >= 44 && b.height >= 44, `${id} ${JSON.stringify(b)}`).toBe(true);
        tops.push(b!.y);
      }
      expect(Math.max(...tops) - Math.min(...tops), "one row").toBeLessThanOrEqual(8);
      expect((await visibleRects(page, "#btn-settings")).length, "btn-settings is not a stage button on a phone").toBe(0);
      await page.locator("#btn-more").click();
      expect((await visibleRects(page, "#act-source")).length, "Source is not duplicated in the overflow sheet").toBe(0);
      for (const id of ["act-settings", "act-share", "act-packet", "act-bookmark", "act-report"]) {
        const b = await page.locator(`#${id}`).boundingBox();
        expect(b && b.height >= 44, `${id} ${JSON.stringify(b)}`).toBe(true);
      }
      await page.keyboard.press("Escape");
      await expect(page.locator("#more-popover")).toBeHidden();
      await page.locator("#btn-source").click();
      await expect(page.locator("#source-dialog")).toBeVisible();
      expect(problems).toEqual([]);
    });

    test("no horizontal scroll with the sheet open", async ({ page }) => {
      await openReader(page);
      await page.locator("#btn-more").click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    });
  });
}
