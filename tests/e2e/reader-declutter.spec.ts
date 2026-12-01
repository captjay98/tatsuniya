// Owner, 1 Dec 2026: the reading screen shows the plate, the text and the player bar only. The provenance line, the
// draft, level and voice labels and the Show text / Show English / Go darker toggles leave it. Nothing is removed:
// the toggles live in More and the labels and page live in Source (honesty: the labels stay one tap away).
import { test, expect, type Page } from "@playwright/test";
import { watch, visibleRects } from "./reader-helpers";

async function open(page: Page, baseURL: string | undefined, vp: { width: number; height: number }) {
  const problems = watch(page, baseURL);
  await page.setViewportSize(vp);
  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
  if (await page.locator("#btn-headphones-skip").isVisible()) await page.locator("#btn-headphones-skip").click();
  return problems;
}

for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`the reading screen carries no label row or caption toggles at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = await open(page, baseURL, vp);
    for (const sel of ["#story-kicker", "#draft-badge", "#mode-chip", "#btn-density", "#audio-badge", "#btn-show-english", "#btn-show-text", "#btn-go-darker"]) {
      await expect(page.locator(sel), `${sel} is still on the reading screen`).toBeHidden();
    }
    await expect(page.locator("#sub-boko")).toBeVisible();
    expect(problems).toEqual([]);
  });

  test(`More carries English, and Source carries the labels and the page at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = await open(page, baseURL, vp);
    await page.locator("#btn-more").click();
    const en = page.locator("#act-english");
    await expect(en).toBeVisible();
    expect((await en.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    const shownEn = async () => (await visibleRects(page, "#sub-en")).length > 0;
    const wasOpen = await shownEn();
    await en.click();
    await expect.poll(shownEn).toBe(!wasOpen);
    await page.locator("#btn-source").click();
    const sheet = page.locator("#source-dialog");
    await expect(sheet).toBeVisible();
    await expect(sheet.locator("#src-labels")).toContainText("Modern Boko draft");
    await expect(sheet.locator("#src-labels")).toContainText(/synthetic voice \(AI\)|human narration|text only/i);
    await expect(sheet.locator(".src-beat-page")).toContainText(/p\. \d+/);
    expect(problems).toEqual([]);
  });

  test(`no header credit line, and Text density is in More at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = await open(page, baseURL, vp);
    await expect(page.locator("#brand-sub")).toBeHidden();
    await page.locator("#btn-more").click();
    await expect(page.locator("#act-density")).toBeVisible();
    // the bar carries Source and Settings and the header the tour on a wide screen; More does not repeat them
    if (vp.width > 480) for (const id of ["#act-source", "#act-settings", "#act-tour"]) await expect(page.locator(id), `${id} repeated in More`).toBeHidden();
    expect(problems).toEqual([]);
  });

  test(`Show text stays on screen while Immersive hides the line at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = await open(page, baseURL, vp);
    for (let i = 0; i < 3 && (await page.locator("html").getAttribute("data-density")) !== "immersive"; i++) {
      if (!(await page.locator("#more-popover").isVisible())) await page.locator("#btn-more").click();
      await page.locator("#act-density").click();
    }
    await page.keyboard.press("Escape");
    await expect(page.locator("html")).toHaveAttribute("data-density", "immersive");
    const show = page.locator("#btn-show-text");
    await expect(show).toBeVisible();
    expect((await show.boundingBox())!.height).toBeGreaterThanOrEqual(43.5);
    await show.click();
    await expect.poll(async () => (await visibleRects(page, "#sub-boko")).length).toBeGreaterThan(0);
    expect(problems).toEqual([]);
  });
}
