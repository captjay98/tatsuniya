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
    // Leave the dev page before going offline: it runs Vite's client, which reloads the page when its socket drops, and
    // that reload aborted the next navigation (ERR_ABORTED, review round 3 B-1). about:blank runs no script, and the
    // next in-scope navigation is still answered by the worker. offline.html runs no Vite client either.
    await page.goto("about:blank");
    await context.setOffline(true);
    await page.goto("/this-page-was-never-visited");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("needs a connection");
    await expect(page.getByRole("link", { name: "Go to the shelf" })).toHaveAttribute("href", "/shelf");

    // The precached /shelf is checked as the worker serves it. A navigation would also hydrate, and in dev the shelf's
    // split chunk is `/src/routes/shelf/index.tsx?tsr-split=component`: a query URL the worker never keeps (review N-4),
    // so offline it came only from the browser's memory cache, by chance (2 of 8 repeats failed, review round 3 B-1).
    // The production build serves hashed /assets/ files cache first; a hydrated offline /shelf on that build is not tested here.
    const shelf = await page.evaluate(async () => {
      const r = await fetch("/shelf");
      return { status: r.status, html: await r.text() };
    });
    expect(shelf.status).toBe(200);
    expect(shelf.html).toContain("Tonight");
    expect(shelf.html).not.toContain("needs a connection");
    await context.setOffline(false);
  });
});
