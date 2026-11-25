// PACK 5.1 review B-1 (PACK-R1.1, PACK-R4.1, SP-5, SP-6). The handout, the card header and the report line name the tale that is
// open: its own title, number, source and file name. A Rattray tale (told by Malam Shaihu) is never credited to Tremearne and no
// other tale's number ("86") is the fallback.
import { test, expect, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";

async function openTale(page: Page, slug: string) {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.goto(`/tales/${slug}/read`);
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  await expect(page.locator("#threshold-gate")).toBeHidden();
  if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
}
async function openFromMore(page: Page, act: string, dlg: string) {
  await page.locator("#btn-more").click();
  await page.locator(`#${act}`).click();
  await expect(page.locator(`#${dlg}`)).toBeVisible();
}

test("a Tremearne tale's handout is named and titled for that tale, not for auta-dodo", async ({ page }) => {
  await openTale(page, "gizo-greedy-birds");
  await openFromMore(page, "act-packet", "packet-dialog");
  const dl = page.waitForEvent("download");
  await page.locator("#btn-download-md").click();
  const d = await dl;
  expect(d.suggestedFilename()).toBe("tatsuniya-gizo-greedy-birds-packet.md");
  const text = await readFile((await d.path())!, "utf8");
  expect(text).toContain("The Greedy Spider and the Birds");
  expect(text).not.toMatch(/Story 86|Auta|408/);
});

test("the share card file and the report line use the open tale", async ({ page }) => {
  await openTale(page, "gizo-greedy-birds");
  await openFromMore(page, "act-share", "share-dialog");
  const dl = page.waitForEvent("download");
  await page.locator("#btn-download-card").click();
  const d = await dl;
  expect(d.suggestedFilename()).toMatch(/^tatsuniya-gizo-greedy-birds-\d+\.png$/);
  await page.keyboard.press("Escape");
  await openFromMore(page, "act-report", "report-dialog");
  await expect(page.locator("#report-context")).toContainText("Story 36");
  await expect(page.locator("#report-context")).not.toContainText("86");
});
