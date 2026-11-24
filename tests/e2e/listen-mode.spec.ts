// READ 5.2 (READ-R11.1, READ-R11.3, READ-R11.5; READ-P22): Listen mode in a real browser at 360x800 and 1440x900.
import { test, expect } from "@playwright/test";
import { openReader, setDensity, watch } from "./reader-helpers";

for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test(`Listen mode keeps every token in the DOM and reveals words with the voice at ${vp.width}x${vp.height}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    const tale = await (await page.request.get("/data/tales/auta-dodo.json")).json();
    const words = tale.beats[0].ha.split(/\s+/).filter(Boolean);

    await setDensity(page, "listening");
    expect(await page.evaluate(() => document.documentElement.dataset.density)).toBe("listening");
    // every token is present, in the accessibility tree order, with none revealed before play
    const tokens = page.locator("#sub-boko .word-token");
    expect((await tokens.allTextContents()).map((t) => t.trim())).toEqual(words);
    expect(await page.locator('#sub-boko .word-token[data-revealed="true"]').count()).toBe(0);

    await page.clock.install({ time: new Date(2026, 10, 22, 22, 0, 0) });
    await page.locator("#btn-play").click();
    await page.clock.runFor(1800);
    const revealed = await page.locator('#sub-boko .word-token[data-revealed="true"]').count();
    expect(revealed).toBeGreaterThan(0);
    expect(await tokens.count()).toBe(words.length);
    expect(problems).toEqual([]);
  });
}

test("immersive density hides the line and one control restores it", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await setDensity(page, "immersive");
  const show = page.locator("#btn-show-text");
  await expect(show).toBeVisible();
  await show.click();
  expect(await page.locator('#sub-boko .word-token[data-revealed="false"]').count()).toBe(0);
  expect(await page.locator("#sub-en").innerText()).not.toBe("");
  expect(problems).toEqual([]);
});

test("on a phone the visible density control (More, Text density) changes the density (READ-R11.2)", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await expect(page.locator("#btn-density")).toBeHidden(); // the stage-bar control is hidden at 480 px and below
  const before = await page.evaluate(() => document.documentElement.dataset.density);
  await page.locator("#btn-more").click();
  const item = page.locator("#act-density");
  await expect(item).toBeVisible();
  const box = await item.boundingBox();
  expect(box!.height).toBeGreaterThanOrEqual(44);
  await item.click();
  const after = await page.evaluate(() => document.documentElement.dataset.density);
  expect(after).not.toBe(before);
  expect(problems).toEqual([]);
});
