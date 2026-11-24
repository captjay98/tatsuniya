// FRIGHT 2.4. Property FRIGHT-P11. Requirements FRIGHT-R5.1, R5.2, R5.4, R5.6.
// Reduced motion works both ways and live (media query and in-app switch), forces Gentle, keeps `--creep` at 0, keeps
// the monster visible as a still, keeps Skip to story at 44x44 px, and starts no sound before a gesture.
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

const root = (page: Page, prop: string) => page.evaluate((p) => document.documentElement.style.getPropertyValue(p) || getComputedStyle(document.documentElement).getPropertyValue(p), prop);

async function toThreatBeat(page: Page) {
  for (let i = 0; i < 16 && !(await page.locator("#stones-bar").isVisible()); i++) {
    await page.locator("#btn-next").click();
    await page.waitForTimeout(150);
  }
  await expect(page.locator("#stones-bar")).toBeVisible();
}

test("the media query turns reduced motion on and off live, without a reload", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  expect(await page.evaluate(() => document.documentElement.dataset.reducedMotion)).toBe("false");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.reducedMotion)).toBe("true");
  expect(await page.evaluate(() => document.documentElement.dataset.fright)).toBe("gentle");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.reducedMotion)).toBe("false");
  expect(problems).toEqual([]);
});

test("under reduced motion --creep stays 0 on the threat beat and the monster is still visible", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReader(page);
  await toThreatBeat(page);
  await page.waitForTimeout(1500);
  expect(Number((await root(page, "--creep")) || "0")).toBe(0);
  const plane = page.locator("#dodo-threat-plane");
  await expect(plane).toBeVisible(); // the still monster, not hidden
  expect(await plane.evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
  expect(problems).toEqual([]);
});

test("at Night the monster beat does not creep (FRIGHT-R2.1, review SF-1)", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  // First run is Night (D-first-run), so no switch is touched.
  await expect.poll(() => page.evaluate(() => document.documentElement.dataset.fright)).toBe("night");
  await toThreatBeat(page);
  await page.waitForTimeout(1500);
  const v = await root(page, "--creep");
  expect(v === "" ? 0 : Number(v)).toBe(0);
  expect(problems).toEqual([]);
});

test("Skip to story is at least 44x44 px and works under reduced motion", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReader(page);
  await toThreatBeat(page);
  const box = await page.locator("#btn-skip-stones").boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await expect(page.locator("#btn-skip-stones")).toContainText("Skip to story");
  await page.locator("#btn-skip-stones").click();
  await expect(page.locator("#stones-bar")).toBeHidden();
  expect(problems).toEqual([]);
});

test("no audio context is created before a gesture", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.addInitScript(() => {
    const w = window as unknown as { __ac: number; AudioContext: new () => unknown };
    w.__ac = 0;
    const Real = w.AudioContext;
    w.AudioContext = class extends (Real as unknown as new () => object) { constructor() { super(); w.__ac++; } } as unknown as new () => unknown;
  });
  await openReader(page, { pass: false });
  await page.waitForTimeout(500);
  expect(await page.evaluate(() => (window as unknown as { __ac: number }).__ac)).toBe(0);
  expect(problems).toEqual([]);
});
