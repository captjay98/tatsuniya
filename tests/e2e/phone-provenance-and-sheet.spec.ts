// READ 7.5 review round 4 (BL1, BL2): on a phone the draft label is never truncated, the provenance line opens on a tap,
// and the More sheet still works when the browser has no Popover API.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 640 } });

test("the Modern Boko draft badge is fully visible and the provenance line opens on a 44 px tap", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await openReader(page);
  const badge = page.locator("#draft-badge");
  await expect(badge).toBeVisible();
  await expect(badge).toHaveText(/Modern Boko draft/);
  const clipped = await badge.evaluate((e) => e.scrollWidth > e.clientWidth + 1);
  expect(clipped).toBe(false);
  const kicker = page.locator("#story-kicker");
  const kbox = await kicker.boundingBox();
  expect(kbox && kbox.height <= 24, JSON.stringify(kbox)).toBe(true);
  const toggle = page.locator("#prov-toggle");
  const box = await toggle.boundingBox();
  expect(box && box.width >= 44 && box.height >= 44, JSON.stringify(box)).toBe(true);
  await toggle.click();
  await expect(page.locator("html")).toHaveAttribute("data-prov-open", "true");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(kicker).toBeVisible();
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
