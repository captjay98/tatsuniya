// LIB 2.2 and 2.3 (browser half). Requirements LIB-R2.1 to LIB-R2.4, LIB-R4.4. Property LIB-P6.
import { test, expect, type Page } from "@playwright/test";

const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

/** The stored progress, read from IndexedDB first and localStorage second, as the app does. */
async function storedProgress(page: Page): Promise<{ lastTaleId: string | null; tales: Record<string, { beatIdx: number; frightMode: string; completed: boolean; stonesThrown?: number }> } | null> {
  return page.evaluate(async () => {
    const key = "tatsuniya.progress.v2";
    const fromIdb = await new Promise<string | undefined>((resolve) => {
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
    const raw = fromIdb ?? localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  });
}

for (const vp of SIZES) {
  test.describe(`continue tonight ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("no banner on a first visit", async ({ page }) => {
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await expect(page.locator("[data-tale]").first()).toBeVisible();
      await expect(page.locator("[data-continue]")).toHaveCount(0);
    });

    test("moving to a beat is saved, the shelf offers Continue, and the reader reopens on that beat", async ({ page }) => {
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status='ready']")).toBeVisible();
      // Skip the first-run gate if it is up, then go to the next beat.
      const gate = page.locator("#threshold-gate button, [data-gate-skip]").first();
      if (await gate.isVisible().catch(() => false)) await gate.click();
      await page.evaluate(() => document.querySelectorAll<HTMLElement>(".step-dot")[2]?.click());
      await expect.poll(async () => (await storedProgress(page))?.tales["auta-dodo"]?.beatIdx).toBe(2);

      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      const banner = page.locator("[data-continue]");
      await expect(banner).toBeVisible();
      await expect(banner).toContainText("How Auta Killed Dodo");
      await expect(banner).toContainText("beat 3");
      await banner.getByRole("link", { name: "Continue" }).click();
      await expect(page.locator("#reader-root[data-status='ready']")).toBeVisible();
      await expect(page.locator(".step-dot.is-current")).toHaveCount(1);
      expect(await page.evaluate(() => [...document.querySelectorAll(".step-dot")].findIndex((d) => d.classList.contains("is-current")))).toBe(2);
    });

    test("reading goes on when storage is blocked, and the shelf shows no banner", async ({ page }) => {
      await page.addInitScript(() => {
        Object.defineProperty(window, "indexedDB", { get() { throw new Error("blocked"); } });
        Object.defineProperty(window, "localStorage", { get() { throw new DOMException("blocked", "SecurityError"); } });
      });
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status='ready']")).toBeVisible();
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await expect(page.locator("[data-tale]")).toHaveCount(10);
      await expect(page.locator("[data-continue]")).toHaveCount(0);
      expect(errors).toEqual([]);
    });

    test("Clear my data removes progress and settings, and the banner goes (LIB-P12)", async ({ page }) => {
      await page.goto("/tales/auta-dodo/read");
      await expect(page.locator("#reader-root[data-status='ready']")).toBeVisible();
      const gate = page.locator("#threshold-gate button, [data-gate-skip]").first();
      if (await gate.isVisible().catch(() => false)) await gate.click();
      await page.evaluate(() => document.querySelectorAll<HTMLElement>(".step-dot")[1]?.click());
      await expect.poll(async () => (await storedProgress(page))?.tales["auta-dodo"]?.beatIdx).toBe(1);
      await page.goto("/shelf");
      await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
      await page.locator("[data-filter='Evening']").click();
      await expect(page.locator("[data-continue]")).toBeVisible();

      await page.locator("[data-clear-data]").click();
      await page.locator("[data-clear-yes]").click();
      await expect(page.locator("[data-clear-status]")).toContainText("cleared");
      await expect(page.locator("[data-continue]")).toHaveCount(0);
      expect(await storedProgress(page)).toBeNull();
      const left = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("tatsuniya")));
      expect(left).toEqual([]);
      await page.reload();
      await expect(page.locator("[data-filter='All']")).toHaveAttribute("aria-pressed", "true");
    });
  });
}
