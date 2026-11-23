// LIB 3.2 (browser half). Requirements LIB-R5.2, LIB-R5.5. Properties LIB-P14, LIB-P15.
// The dev server does not register the worker (production only), so the spec registers /sw.js itself, waits for it to
// control the page, goes offline and checks what the worker serves. Shell files not built yet (faq, press, data/*) are skipped by the worker.
import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test.describe("offline shell", () => {
  test("a precached route opens offline and an unknown route gets the fallback with a shelf link", async ({ page, context }) => {
    await page.goto("/shelf");
    await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
    await page.evaluate(async () => {
      await navigator.serviceWorker.register("/sw.js", { scope: "/" });
      await navigator.serviceWorker.ready;
    });
    // Wait for the install to finish filling the cache, then reload so the worker controls the page.
    await expect.poll(() => page.evaluate(async () => {
      const names = await caches.keys();
      const shell = names.find((n) => n.startsWith("tatsuniya-shell-v"));
      if (!shell) return 0;
      return (await (await caches.open(shell)).keys()).length;
    }), { timeout: 30_000 }).toBeGreaterThan(10);
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

    await context.setOffline(true);
    await page.goto("/shelf");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Tonight's tales");

    await page.goto("/this-page-was-never-visited");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("needs a connection");
    await expect(page.getByRole("link", { name: "Go to the shelf" })).toHaveAttribute("href", "/shelf");
    await context.setOffline(false);
  });
});
