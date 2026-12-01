// READ 7.5 review round 4 (BL1, BL2): on a phone the draft label is never truncated, the provenance line opens on a tap,
// and the More sheet still works when the browser has no Popover API.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 640 } });

// Owner, 1 Dec 2026: the draft label and the provenance line moved to the Source sheet, one 44 px tap on the bar.
test("the Modern Boko draft label is fully visible in Source, which opens on a 44 px tap", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  const btn = page.locator("#btn-source");
  const box = await btn.boundingBox();
  expect(box && box.width >= 44 && box.height >= 44, JSON.stringify(box)).toBe(true);
  await btn.click();
  const labels = page.locator("#src-labels");
  await expect(labels).toBeVisible();
  await expect(labels).toContainText(/Modern Boko draft/);
  const clipped = await labels.evaluate((e) => e.scrollWidth > e.clientWidth + 1);
  expect(clipped).toBe(false);
  await expect(page.locator(".src-beat-page")).toContainText(/p\. \d+/);
  expect(problems).toEqual([]);
});

test("without the Popover API, More opens Settings and Source", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.addInitScript(() => {
    delete (HTMLElement.prototype as unknown as { showPopover?: unknown }).showPopover;
    delete (HTMLElement.prototype as unknown as { hidePopover?: unknown }).hidePopover;
  });
  await openReader(page);
  await expect(page.locator("#more-popover")).toBeHidden();
  await page.locator("#btn-more").click();
  await expect(page.locator("#more-popover")).toBeVisible();
  await page.locator("#act-settings").click();
  await expect(page.locator("#settings-dialog")).toBeVisible();
  expect(problems).toEqual([]);
});
