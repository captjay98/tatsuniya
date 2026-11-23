// LIB 3.2, review SF-2 and SF-5. Runs against `vite preview` of the production build with the app's own registration.
// No warm reload: the first visit must leave the reader chunks cached, then offline the shell opens, and the single
// prerendered reader shell must hydrate as the tale in the URL, not as auta-dodo.
import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

test("the built worker is stamped, precaches the built assets, and a first visit then works offline", async ({ page, context }) => {
  await page.goto("/shelf");
  await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
  const sw = await page.evaluate(async () => (await fetch("/sw.js")).text());
  expect(sw).toMatch(/const SHELL_VERSION = "[0-9a-f]{12}";/);
  expect(sw).toMatch(/const BUILD_ASSETS = \["\/assets\//);

  // The app registers the worker itself; wait for it to install and fill the cache.
  await expect.poll(() => page.evaluate(async () => {
    const shell = (await caches.keys()).find((n) => n.startsWith("tatsuniya-shell-v"));
    if (!shell) return [];
    return (await (await caches.open(shell)).keys()).map((r) => new URL(r.url).pathname);
  }), { timeout: 30_000 }).toEqual(expect.arrayContaining(["/shelf", "/offline.html", "/tales/auta-dodo/read"]));
  const cached = await page.evaluate(async () => {
    const shell = (await caches.keys()).find((n) => n.startsWith("tatsuniya-shell-v")) as string;
    return (await (await caches.open(shell)).keys()).map((r) => new URL(r.url).pathname);
  });
  expect(cached.filter((p) => p.startsWith("/assets/") && p.endsWith(".js")).length).toBeGreaterThan(0);

  // Claim the page without a warm reload of the network: reload once is only to let the worker control the page.
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await context.setOffline(true);

  await page.goto("/tales/gizo-greedy-birds/read");
  // Only auta-dodo has a reader today, so gizo must hydrate as "not ready", never as the auta-dodo stage the cached shell was built for.
  await expect(page.locator("#reader-root")).toHaveAttribute("data-status", "missing", { timeout: 15_000 });
  await expect(page.getByText("This tale is not ready to read yet.")).toBeVisible();
  await expect(page.locator("#theater-shell")).toHaveCount(0);
  await context.setOffline(false);
});
