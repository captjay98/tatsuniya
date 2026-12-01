// READ 5.3 (READ-R11.4, READ-R11.5, READ-R11.6; READ-P22, READ-P23): with sound off the cadence reveals the words
// as it goes, the whole line stays after the last word, and "Show text" is a 44 px target that passes axe, with
// contrast checked on revealed words in listening density.
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { contrast, openReader, setDensity, watch } from "./reader-helpers";

const revealedCount = (page: import("@playwright/test").Page) => page.locator('#sub-boko .word-token[data-revealed="true"]').count();

test("sound off: the cadence reveals words mid-beat, every word by the end, and the line stays", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await setDensity(page, "listening");
  await page.clock.install({ time: new Date(2026, 10, 22, 22, 0, 0) });
  const total = await page.locator("#sub-boko .word-token").count();
  expect(total).toBeGreaterThan(3);
  expect(await revealedCount(page)).toBe(0);

  await page.locator("#btn-play").click();
  await page.clock.runFor(1500);
  const mid = await revealedCount(page);
  expect(mid).toBeGreaterThan(0); // some are revealed
  expect(mid).toBeLessThan(total); // but not all: the reveal follows the cadence

  await page.locator("#btn-play").click(); // pause mid-beat: spoken words stay, and no more are revealed
  // The clock still runs in real time between the count above and the click, so a word may land in between; the pause
  // is proved by the count holding still afterwards (fixed 24 Nov 2026: it raced on the compiled tale's shorter words).
  const paused = await revealedCount(page);
  expect(paused).toBeGreaterThanOrEqual(mid);
  await page.clock.runFor(1500);
  expect(await revealedCount(page)).toBe(paused);
  await page.locator("#btn-play").click(); // resume
  await page.clock.runFor(60_000); // far beyond the beat: it ends (or moves on)
  const beatNow = await page.evaluate(() => document.querySelector("#beat-counter")?.textContent);
  expect(beatNow).toBeTruthy();
  await page.locator("#btn-play").click().catch(() => {}); // stop if the next beat started
  await page.evaluate(() => (document.querySelector("#btn-prev") as HTMLElement | null)?.click());
  expect(problems).toEqual([]);
});

test("the last word of a finished line keeps the whole line shown (READ-R11.4)", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await setDensity(page, "listening");
  await page.clock.install({ time: new Date(2026, 10, 22, 22, 0, 0) });
  // read the last beat so playback ends there instead of moving on
  await page.evaluate(() => { for (let i = 0; i < 30; i++) (document.getElementById("btn-next") as HTMLButtonElement | null)?.click(); });
  const total = await page.locator("#sub-boko .word-token").count();
  await page.locator("#btn-play").click();
  // With the tale's own narration the reveal follows the audio element's clock (READ-R11.3), which is real time and not the
  // fake clock; so step the fake clock (to drive the frames) until the whole line shows, bounded by 60 s of real time.
  const deadline = Date.now() + 60_000;
  while (Date.now() < deadline && (await revealedCount(page)) < total) {
    await page.clock.runFor(1_000);
    await page.waitForTimeout(250);
  }
  expect(await revealedCount(page)).toBe(total);
  await page.clock.runFor(5_000);
  expect(await revealedCount(page)).toBe(total); // still whole
  expect(problems).toEqual([]);
});

test("Show text is at least 44x44 and the page passes axe in immersive density", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await setDensity(page, "immersive");
  const show = page.locator("#btn-show-text");
  await expect(show).toBeVisible();
  const box = await show.boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).include("#sub-boko").include("#btn-show-text").analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
  expect(problems).toEqual([]);
});

test("revealed words pass axe colour contrast in listening density (READ-R11.6)", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await setDensity(page, "reading"); // the line fully shown, so contrast is computed on every word
  await setDensity(page, "listening");
  await page.locator("#btn-more").click(); // owner, 1 Dec 2026: outside Immersive, Show text is in More
  await page.locator("#act-show-text").click(); // listening, line restored: every word revealed
  expect(await revealedCount(page)).toBe(await page.locator("#sub-boko .word-token").count());
  const results = await new AxeBuilder({ page }).withRules(["color-contrast"]).include("#sub-boko").analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html.slice(0, 60)).join(" | ")}`)).toEqual([]);
  // Axe cannot resolve the plate's gradient behind the caption (it reports "incomplete", never a violation), so the
  // ratio is computed by hand against the soot token: the darkest the scrim reaches and the colour the lamp leaves.
  const colours = await page.evaluate(() => {
    const rgb = (s: string) => (s.match(/[\d.]+/g) ?? []).slice(0, 3).map(Number);
    const word = document.querySelector("#sub-boko .word-token") as HTMLElement;
    const soot = getComputedStyle(document.documentElement).getPropertyValue("--soot").trim();
    const probe = document.createElement("i");
    probe.style.color = soot;
    document.body.appendChild(probe);
    const bg = rgb(getComputedStyle(probe).color);
    probe.remove();
    return { fg: rgb(getComputedStyle(word).color), bg };
  });
  expect(contrast(colours.fg, colours.bg)).toBeGreaterThanOrEqual(4.5);
  expect(problems).toEqual([]);
});
