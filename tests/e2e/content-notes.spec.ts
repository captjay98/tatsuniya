// FRIGHT 3.3. Property FRIGHT-P14. Requirement FRIGHT-R6.3.
// The first entry to a full-dark or nightmare tale shows the tale's content notes once, as a one-tap notice, and records it.
// (The landing-page line is `contentNotesLine`, unit-tested in tests/unit/ContentNoticeTest.ts; the landing route belongs to the library spec.)
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

test("the notice shows after the gate with the tale's own notes, before the headphones prompt, at 360x800 with 44 px target", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page, { notice: false });
  const notice = page.locator("#content-notice");
  await expect(notice).toBeVisible();
  await expect(notice).toContainText("Content notes:");
  await expect(notice).toContainText("killing");
  await expect(notice).not.toContainText(/\b\d+\+/);
  await expect(page.locator("#headphones-prompt")).toBeHidden();
  const box = await page.locator("#btn-content-notice-ok").boundingBox();
  expect(box!.width).toBeGreaterThanOrEqual(44);
  expect(box!.height).toBeGreaterThanOrEqual(44);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  expect(problems).toEqual([]);
});

test("one tap closes it, records it, and the headphones prompt follows", async ({ page }) => {
  await openReader(page, { notice: false });
  await page.locator("#btn-content-notice-ok").click();
  await expect(page.locator("#content-notice")).toBeHidden();
  await expect(page.locator("#headphones-prompt")).toBeVisible();
  const seen = await page.evaluate(() => JSON.parse(localStorage.getItem("tatsuniya.settings.v2") ?? "{}").seenFullDarkNotice);
  expect(seen).toEqual(["auta-dodo"]);
});

test("it does not come back on the next visit", async ({ page }) => {
  await openReader(page, { notice: false });
  await page.locator("#btn-content-notice-ok").click();
  await page.reload();
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  await expect(page.locator("#threshold-gate")).toBeHidden();
  await expect(page.locator("#content-notice")).toHaveCount(0);
  await expect(page.locator("#headphones-prompt")).toBeVisible();
});

test("the story is not blocked: the player stays reachable while the notice is up", async ({ page }) => {
  await openReader(page, { notice: false });
  await expect(page.locator("#content-notice")).toBeVisible();
  await expect(page.locator("#btn-play")).toBeEnabled();
  // Enabled is not enough: the notice must not sit on top of the player or its button.
  const play = (await page.locator("#btn-play").boundingBox())!;
  const note = (await page.locator("#content-notice").boundingBox())!;
  const overlap = play.x < note.x + note.width && note.x < play.x + play.width && play.y < note.y + note.height && note.y < play.y + play.height;
  expect(overlap).toBe(false);
});

test("the notes are in a polite live region so a screen reader announces them", async ({ page }) => {
  await openReader(page, { notice: false });
  await expect(page.locator("#content-notice-text")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("#content-notice-text")).not.toBeEmpty();
});

test("the tale landing page shows the content notes line (FRIGHT-R6.3); NOT RUN by the engineer lane", async ({ page }) => {
  await page.goto("/tales/auta-dodo");
  await expect(page.locator("[data-content-notes]").first()).toContainText("Content notes:");
});
