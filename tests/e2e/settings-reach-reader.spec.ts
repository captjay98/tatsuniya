// LIB 5.1 review B-1. A choice made in the shelf sheet reaches the reader (screens.md S7, D16).
import { test, expect, type Page } from "@playwright/test";

/** The sheet writes after the tap; wait until the record is stored before leaving the page. */
async function stored(page: Page, needle: string) {
  await expect.poll(() => page.evaluate(async (n) => {
    const key = "tatsuniya.settings.v2";
    const idb = await new Promise<string | undefined>((resolve) => {
      const open = indexedDB.open("tatsuniya", 1);
      open.onerror = () => resolve(undefined);
      open.onupgradeneeded = () => { open.result.createObjectStore("kv"); };
      open.onsuccess = () => {
        const db = open.result;
        const req = db.transaction("kv", "readonly").objectStore("kv").get(key);
        req.onsuccess = () => { db.close(); resolve(typeof req.result === "string" ? req.result : undefined); };
        req.onerror = () => { db.close(); resolve(undefined); };
      };
    });
    return (idb ?? localStorage.getItem(key) ?? "").includes(n);
  }, needle)).toBe(true);
}

for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test.describe(`settings reach the reader ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("Reduced Motion chosen on the shelf is on, and Gentle, in the reader", async ({ page }) => {
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await page.locator("#btn-settings").click();
      await page.locator('#settings-dialog [data-set-motion="reduce"]').click();
      await stored(page, '"reducedMotion":true');
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
      await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "true");
      await expect(page.locator("html")).toHaveAttribute("data-fright", "gentle");
    });

    test("Gentle chosen on the shelf opens the reader at Gentle without Reduced Motion", async ({ page }) => {
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await page.locator("#btn-settings").click();
      await page.locator('#settings-dialog [data-set-fright="gentle"]').click();
      await stored(page, '"frightMode":"gentle"');
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
      await expect(page.locator("html")).toHaveAttribute("data-fright", "gentle");
      await expect(page.locator("html")).toHaveAttribute("data-reduced-motion", "false");
    });
  });
}
