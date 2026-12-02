// PACK 5.2 (PACK-R6.2, PACK-P13). The empty, loading, error and success states of the inner pages, with a 44 px close control
// and the Hausa labels the mock carries. Each status is in a live region that is never `hidden` (UI-12).
import { test, expect, type Page } from "@playwright/test";
import { openReader } from "./reader-helpers";
import { ANSWERS } from "./waitlist-mock";

const DIALOGS = ["source-dialog", "share-dialog", "packet-dialog", "report-dialog"] as const;

async function openFromMore(page: Page, act: string, dlg: string) {
  // Source is on the phone bar since the 27 Nov owner ruling; the rest open from More.
  if (act === "act-source") await page.locator("#btn-source").click();
  else {
    await page.locator("#btn-more").click();
    await page.locator(`#${act}`).click();
  }
  await expect(page.locator(`#${dlg}`)).toBeVisible();
}
const answer = (page: Page, a: { status: number; body: string }, delayMs = 0) =>
  page.route("**/_serverFn/**", async (route) => {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    await route.fulfill({ status: a.status, contentType: "application/json", headers: { "x-tss-serialized": "true" }, body: a.body });
  });

test("every inner page has a 44 px close control with a name, and the Hausa labels are there", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  for (const [act, dlg] of [["act-packet", "packet-dialog"], ["act-share", "share-dialog"], ["act-source", "source-dialog"]] as const) {
    await openFromMore(page, act, dlg);
    await page.waitForTimeout(450);
    const bx = (await page.locator(`#${dlg} [data-close-dialog="${dlg}"]`).boundingBox())!;
    expect(bx.width >= 44 && bx.height >= 44, `${dlg} ${JSON.stringify(bx)}`).toBe(true);
    await page.keyboard.press("Escape");
  }
  for (const id of DIALOGS) {
    const close = page.locator(`#${id} [data-close-dialog="${id}"]`);
    await expect(close, id).toHaveCount(1);
    await expect(close).toHaveAttribute("aria-label", /close/i);
  }
  await openFromMore(page, "act-report", "report-dialog");
  await page.waitForTimeout(450);
  const b = (await page.locator('#report-dialog [data-close-dialog="report-dialog"]').boundingBox())!;
  expect(b.width >= 44 && b.height >= 44, JSON.stringify(b)).toBe(true);
  await expect(page.locator("#report-title")).toContainText("(Gyara)");
  await page.keyboard.press("Escape");
  await openFromMore(page, "act-share", "share-dialog");
  await expect(page.locator("#share-title")).toContainText("(Raba)");
  await page.keyboard.press("Escape");
  await page.locator("#btn-more").click();
  await expect(page.locator("#act-share .pill-ha")).toHaveText("(raba)");
  await expect(page.locator("#act-report .pill-ha")).toHaveText("(gyara)");
});

test("empty: the wordbook says No saved words yet", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await openFromMore(page, "act-packet", "packet-dialog");
  await expect(page.locator("#wordbook-total")).toHaveText("0");
  await expect(page.locator("#wordbook-list")).toContainText("No saved words yet");
});

test("success: exporting the handout and drawing the card are said in a live region", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await openFromMore(page, "act-packet", "packet-dialog");
  const status = page.locator("#packet-status");
  await expect(status).toHaveAttribute("aria-live", "polite");
  expect(await status.evaluate((e) => !e.hasAttribute("hidden"))).toBe(true);
  const dl = page.waitForEvent("download");
  await page.locator("#btn-download-md").click();
  await dl;
  await expect(status).toContainText("Handout saved");
  await page.keyboard.press("Escape");
  await openFromMore(page, "act-share", "share-dialog");
  await expect(page.locator("#share-status")).toHaveAttribute("aria-live", "polite");
  await expect(page.locator("#share-status")).toContainText("Card ready");
});

test("error: a card that cannot be drawn says so and keeps the sheet usable", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await page.evaluate(() => { HTMLCanvasElement.prototype.getContext = () => null; });
  await openFromMore(page, "act-share", "share-dialog");
  await expect(page.locator("#share-status")).toContainText("Could not make the card");
  await expect(page.locator('#share-dialog [data-close-dialog="share-dialog"]')).toBeVisible();
});

test("loading, success: the report sheet says Sending… and then Sent", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await answer(page, ANSWERS.ok, 800);
  await openReader(page);
  await openFromMore(page, "act-report", "report-dialog");
  await page.locator("#report-notes").fill("a note");
  await page.locator("#report-form button[type=submit]").click();
  await expect(page.locator("#report-status")).toHaveText("Sending…");
  await expect(page.locator("#report-status")).toHaveText("Sent, thank you", { timeout: 10_000 });
});

test("error: rate limited is said in words and the note is kept", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await answer(page, ANSWERS.rateLimited);
  await openReader(page);
  await openFromMore(page, "act-report", "report-dialog");
  await page.locator("#report-notes").fill("a note");
  await page.locator("#report-form button[type=submit]").click();
  await expect(page.locator("#report-status")).toHaveText("Try again later");
  // The note is kept for another try (a 429 keeps the report).
  await expect(page.locator("#report-notes")).toHaveValue("a note");
});

test("error: a scan that fails to load says so and keeps its caption and link", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.route("**/scans/**", (r) => r.abort());
  await openReader(page);
  await openFromMore(page, "act-source", "source-dialog");
  await expect(page.locator("#source-dialog .scan-leaf[data-scan-state='failed']").first()).toBeVisible({ timeout: 10_000 });
  await expect(page.locator("#source-dialog .scan-fail").first()).toContainText("could not be loaded");
  await expect(page.locator("#src-left-caption")).not.toHaveText("");
  await expect(page.locator("#source-dialog a[href*='archive.org']").first()).toBeVisible();
});
