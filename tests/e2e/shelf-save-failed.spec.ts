// Review S-2 of marketing 7.1 to 7.4 (TE-1, UI-12, UI-13). When the shelf cannot save a filter or Family Mode choice
// (storage.update gives { ok: false } or the storage import fails), it says so in a live region that was already in the page,
// so a screen reader announces it. Storage is made unusable before the page scripts run: IndexedDB.open throws and
// localStorage.setItem throws (what a locked-down private window does).
import { test, expect } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("the save-failed live region is in the page before any failure, empty and visible to assistive tech", async ({ page }) => {
  await page.goto("/shelf");
  await expect(page.locator(".shelf[data-ready=true]")).toBeAttached({ timeout: 15_000 });
  const region = page.locator("[data-save-status]");
  await expect(region).toHaveAttribute("role", "status");
  await expect(region).toHaveText("");
  expect(await region.evaluate((e) => (e as HTMLElement).hidden || getComputedStyle(e).display === "none")).toBe(false);
});

test("a choice that cannot be saved shows the not-saved notice in that live region, and the choice still applies", async ({ page }) => {
  await page.addInitScript(() => {
    const idb = window.indexedDB;
    if (idb) Object.defineProperty(idb, "open", { value: () => { throw new DOMException("blocked", "SecurityError"); } });
    Storage.prototype.setItem = () => { throw new DOMException("blocked", "QuotaExceededError"); };
  });
  await page.goto("/shelf");
  await expect(page.locator(".shelf[data-ready=true]")).toBeAttached({ timeout: 15_000 });
  const region = page.locator("[data-save-status]");
  await expect(region).toHaveText("");
  await page.getByRole("button", { name: /^Late Night/ }).click();
  await expect(region).toHaveText("Could not save this choice. It applies until you leave this page.", { timeout: 10_000 });
  await expect(page.getByRole("button", { name: /^Late Night/ })).toHaveAttribute("aria-pressed", "true");
});
