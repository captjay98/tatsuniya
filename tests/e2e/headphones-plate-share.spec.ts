// d41-reader-r1 F7 (READ-R19.1): with the "Best with headphones" prompt open the plate still keeps its share on a phone.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { watch, chromeRects, unionHeight } from "./reader-helpers";

const cfg = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "config/reader.json"), "utf8"));

for (const vp of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  for (const slug of ["water-of-ladi", "auta-dodo"]) {
    test(`${slug} ${vp.width}x${vp.height}: plate share with the headphones prompt open`, async ({ page, baseURL }) => {
      const problems = watch(page, baseURL);
      await page.setViewportSize(vp);
      await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
      await page.goto(`/tales/${slug}/read`);
      await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
      await page.locator("#gate-skip").click();
      if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
      await expect(page.locator("#headphones-prompt")).toBeVisible();
      const rects = await chromeRects(page, ["#headphones-prompt"]);
      const share = 1 - unionHeight(rects, vp.height) / vp.height;
      expect(share, `plate share ${share.toFixed(3)}`).toBeGreaterThanOrEqual(0.5);
      expect(share).toBeGreaterThanOrEqual(cfg.plateShare.reading - 0.005);
      expect(problems).toEqual([]);
    });
  }
}
