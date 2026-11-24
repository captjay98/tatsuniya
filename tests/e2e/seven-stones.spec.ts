// FRIGHT 2.2. Property FRIGHT-P8. Requirements FRIGHT-R3.1, FRIGHT-R3.5, FRIGHT-R3.6, FRIGHT-R3.7.
// The Seven Stones bar on the Seven Stones beat of auta-dodo (beat 8 of 16 in the compiled tale): dots, "n of 7" text, 44 px targets, a hint instead of a count when the
// lamp is not over Dodo, a resumed count, and a Skip to story that always works.
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

const VIEWPORTS = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];
// SF-A: the count lives in tatsuniya.progress.v2 (docs/interfaces.md §8), not in a private key.
const PROGRESS_KEY = "tatsuniya.progress.v2";
const LEGACY_KEY = "tatsuniya_stones_auta-dodo";

async function toStonesBeat(page: Page) {
  for (let i = 0; i < 16 && !(await page.locator("#stones-bar").isVisible()); i++) {
    await page.locator("#btn-next").click();
    await page.waitForTimeout(150);
  }
  await expect(page.locator("#stones-bar")).toBeVisible();
}

for (const vp of VIEWPORTS) {
  test(`the bar shows seven dots, the count and 44 px targets at ${vp.width}x${vp.height}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    await toStonesBeat(page);
    await expect(page.locator("#stones-dots .stone-dot")).toHaveCount(7);
    await expect(page.locator("#stones-count")).toHaveText("0 of 7");
    for (const id of ["btn-throw-stone", "btn-skip-stones"]) {
      const box = await page.locator(`#${id}`).boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(44);
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    expect(problems).toEqual([]);
  });
}

test("a throw with the lamp away from Dodo counts nothing and tells the reader what to do", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  await toStonesBeat(page);
  await page.locator("#btn-throw-stone").click();
  await expect(page.locator("#stones-count")).toHaveText("0 of 7");
  await expect(page.locator("#stage-cue")).toContainText("Hold the lamp over Dodo");
  expect(problems).toEqual([]);
});

test("a stored count resumes from tatsuniya.progress.v2, and the keyboard reaches both buttons", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.addInitScript((k) => localStorage.setItem(k, JSON.stringify({ lastTaleId: "auta-dodo", tales: { "auta-dodo": { beatIdx: 3, frightMode: "night", stonesThrown: 3, completed: false, updatedAt: "2026-11-23T13:00:00.000Z" } } })), PROGRESS_KEY);
  await openReader(page);
  await toStonesBeat(page);
  await expect(page.locator("#stones-count")).toHaveText("3 of 7");
  await expect(page.locator("#stones-dots .is-used")).toHaveCount(3);
  await page.locator("#btn-throw-stone").focus();
  await expect(page.locator("#btn-throw-stone")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#btn-skip-stones")).toBeFocused();
  expect(problems).toEqual([]);
});

test("Skip to story always works, records 7 in tatsuniya.progress.v2 and moves on; no private stones key", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  await toStonesBeat(page);
  await page.locator("#btn-skip-stones").click();
  await expect(page.locator("#stones-bar")).toBeHidden();
  // Section 8: IndexedDB first, localStorage as the fallback. Read the stored record the way the app does.
  const readStored = () => page.evaluate(async (k) => {
    const fromIdb = await new Promise<string | undefined>((resolve) => {
      const open = indexedDB.open("tatsuniya", 1);
      open.onerror = () => resolve(undefined);
      open.onupgradeneeded = () => { open.result.createObjectStore("kv"); };
      open.onsuccess = () => {
        const db = open.result;
        const req = db.transaction("kv", "readonly").objectStore("kv").get(k);
        req.onsuccess = () => { db.close(); resolve(typeof req.result === "string" ? req.result : undefined); };
        req.onerror = () => { db.close(); resolve(undefined); };
      };
    });
    return JSON.parse(fromIdb ?? localStorage.getItem(k) ?? "{}").tales?.["auta-dodo"]?.stonesThrown;
  }, PROGRESS_KEY);
  await expect.poll(readStored).toBe(7); // the write is asynchronous
  expect(await page.evaluate((k) => localStorage.getItem(k), LEGACY_KEY)).toBeNull();
  expect(problems).toEqual([]);
});
