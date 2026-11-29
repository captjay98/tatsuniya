// TATSU 3.4. Requirement TATSU-R6.1. Every launch tale's landing page shows its fright level and its own plain content
// notes (from index.json), before Read, and never an age bracket. docs/interfaces.md 6.1.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

type Entry = { slug: string; launch: string; frightLevel: string; contentNotes: string[] };
const raw = JSON.parse(fs.readFileSync(path.resolve(process.cwd(), "public/data/tales/index.json"), "utf8"));
const launch: Entry[] = (Array.isArray(raw) ? raw : raw.tales).filter((e: Entry) => e.launch === "locked");

test("the launch set is read from index.json (a missing file must not pass silently)", () => {
  expect(launch.length).toBe(7);
});

for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test.describe(`tale landing ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });
    for (const e of launch) {
      test(`${e.slug}: fright badge, content notes and no age bracket`, async ({ page }) => {
        const errors: string[] = [];
        page.on("pageerror", (x) => errors.push(x.message));
        await page.goto(`/tales/${e.slug}`);
        await expect(page.locator("[data-fright-badge]")).toBeVisible();
        await expect(page.locator("[data-fright-badge]")).not.toHaveText("");
        await expect(page.locator("[data-fright-meaning]")).toHaveCount(0); // 29 Nov owner cut: the badge row says it once
        await expect(page.locator("[data-dark-notice]")).toHaveCount(0); // 29 Nov owner cut: notes sit in the badge row
        if (e.contentNotes.length > 0) {
          const line = page.locator("[data-content-notes]");
          await expect(line).toBeVisible();
          await expect(line).toHaveText(new RegExp(`Content notes: ${e.contentNotes.map((n) => n.replace(/[/]/g, "\\/")).join(", ")}\\.`));
        } else {
          await expect(page.locator("[data-content-notes]")).toHaveCount(0);
        }
        expect(await page.locator("main").innerText()).not.toMatch(/\b\d{1,2}\+|ages?\s+\d/i);
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
        expect(errors).toEqual([]);
      });
    }
  });
}
