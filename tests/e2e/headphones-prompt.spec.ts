// FRIGHT 2.6. Property FRIGHT-P20. Requirements FRIGHT-R10.1, FRIGHT-R10.6.
// "Best with headphones": shown once the gate is answered on a night-or-above tale, no audio context before its
// button, targets of at least 44 px at 360x800, no horizontal scroll, remembered switch, none under reduced motion.
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

async function countAudioContexts(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __ac: number; AudioContext: new () => unknown };
    w.__ac = 0;
    const Real = w.AudioContext;
    if (!Real) return;
    w.AudioContext = class extends (Real as new () => object) { constructor() { super(); w.__ac++; } } as never;
  });
}
const made = (page: Page) => page.evaluate(() => (window as unknown as { __ac: number }).__ac);

test("the prompt shows after the gate, starts no sound, and has 44 px buttons without horizontal scroll at 360x800", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await countAudioContexts(page);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  const prompt = page.locator("#headphones-prompt");
  await expect(prompt).toBeVisible();
  await expect(prompt).toContainText("Best with headphones");
  expect(await made(page)).toBe(0);
  for (const id of ["btn-headphones-on", "btn-headphones-skip"]) {
    const box = await page.locator(`#${id}`).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(problems).toEqual([]);
});

test("Sound on starts the audio, ticks the sound switch and remembers it", async ({ page }) => {
  await countAudioContexts(page);
  await openReader(page);
  await page.locator("#btn-headphones-on").click({ timeout: 5000 });
  await expect(page.locator("#headphones-prompt")).toBeHidden();
  expect(await made(page)).toBeGreaterThan(0);
  expect(await page.evaluate(() => localStorage.getItem("tatsuniya_sound"))).toBe("1");
  expect(await page.evaluate(() => (document.getElementById("chk-sound") as HTMLInputElement).checked)).toBe(true);
});

test("Without sound closes the prompt and starts nothing", async ({ page }) => {
  await countAudioContexts(page);
  await openReader(page);
  await page.locator("#btn-headphones-skip").click();
  await expect(page.locator("#headphones-prompt")).toBeHidden();
  expect(await made(page)).toBe(0);
  expect(await page.evaluate(() => localStorage.getItem("tatsuniya_sound"))).not.toBe("1");
});

test("a remembered sound switch is ticked on return, the prompt does not nag, and still nothing sounds before a tap", async ({ page }) => {
  await countAudioContexts(page);
  await page.addInitScript(() => localStorage.setItem("tatsuniya_sound", "1"));
  await openReader(page, { pass: false });
  expect(await made(page)).toBe(0); // the remembered wish alone starts nothing
  await page.locator("#gate-skip").click(); // the first gesture
  await expect(page.locator("#headphones-prompt")).toBeHidden();
  expect(await page.evaluate(() => (document.getElementById("chk-sound") as HTMLInputElement).checked)).toBe(true);
  expect(await made(page)).toBeGreaterThan(0);
});

test("under reduced motion the reader is Gentle and shows no headphones prompt", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await openReader(page);
  await expect(page.locator("#headphones-prompt")).toBeHidden();
});
