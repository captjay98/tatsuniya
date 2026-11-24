// CORP 2.2 (CORP-R7.6): the hotspot bounds check that `node scripts/verify-tales.mjs --viewport` runs.
// At 360x800 and 1440x900, on every beat of every compiled tale that has a reader (and the mock demo tale), every
// visible hotspot pin lies inside [8, W-8] horizontally, inside the viewport vertically, and is at least 44 px tall.
// A tale with no hotspots passes with a note, and the test fails if no tale at all has a pin to measure.
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { openReader, useDemoFixture, watch } from "./reader-helpers";

const SIZES = [
  { name: "360x800", width: 360, height: 800 },
  { name: "1440x900", width: 1440, height: 900 },
];

const dir = path.resolve(process.cwd(), "public/data/tales");
const compiled = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""));

async function measure(page: Page, width: number, height: number, label: string) {
  await page.waitForTimeout(250);
  const boxes = await page.locator(".hotspot-pin").evaluateAll((pins) =>
    pins.filter((p) => getComputedStyle(p).opacity !== "0").map((p) => { const r = p.getBoundingClientRect(); return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height }; }),
  );
  for (const b of boxes) {
    const at = `${label} ${JSON.stringify(b)}`;
    expect(b.left, at).toBeGreaterThanOrEqual(8 - 0.5);
    expect(b.right, at).toBeLessThanOrEqual(width - 8 + 0.5);
    expect(b.top, at).toBeGreaterThanOrEqual(0);
    expect(b.bottom, at).toBeLessThanOrEqual(height + 0.5);
    expect(b.height, at).toBeGreaterThanOrEqual(44 - 0.5);
  }
  return boxes.length;
}

async function walk(page: Page, width: number, height: number, label: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReader(page);
  await page.evaluate(() => document.querySelector<HTMLButtonElement>('[data-set-fright="gentle"]')?.click());
  let pins = 0;
  const beats = await page.evaluate(() => document.querySelectorAll("[data-beat]").length).catch(() => 0);
  for (let i = 0; i < Math.max(beats, 6); i++) {
    if (i > 0) {
      const next = page.locator("#btn-next");
      if (await next.isDisabled()) break;
      await next.click();
    }
    pins += await measure(page, width, height, `${label} beat ${i + 1}`);
  }
  return pins;
}

for (const size of SIZES) {
  test(`mock demo tale: pins are in bounds at ${size.name}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize({ width: size.width, height: size.height });
    await useDemoFixture(page);
    const pins = await walk(page, size.width, size.height, "demo");
    expect(pins, "the demo tale must put at least one pin on screen, or the check measured nothing").toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });

  // The reader route serves one compiled tale today (auta-dodo); other slugs have no reader yet and are listed, not measured.
  test(`compiled tale auta-dodo: any pins are in bounds at ${size.name}`, async ({ page, baseURL }) => {
    test.skip(!compiled.includes("auta-dodo"), "no compiled auta-dodo");
    const problems = watch(page, baseURL);
    await page.setViewportSize({ width: size.width, height: size.height });
    const pins = await walk(page, size.width, size.height, "auta-dodo");
    test.info().annotations.push({ type: "pins", description: `${pins} visible pin(s) measured; compiled tales on disk: ${compiled.join(", ")}` });
    expect(problems).toEqual([]);
  });
}
