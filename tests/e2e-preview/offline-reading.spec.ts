// LIB 4.4 (LIB-R7.1, R7.2, R7.3; LIB-P19). Runs on the production build (`vite preview`, playwright.preview.config.ts), because
// the dev server never registers the worker and its split chunks are query URLs the worker does not keep (see
// tests/e2e/offline-shell.spec.ts). The named path in tasks.md is tests/e2e/offline-reading.spec.ts; the spec issue is in docs/spec-issues.md.
import { test, expect, type Page } from "@playwright/test";

test.use({ serviceWorkers: "allow", viewport: { width: 360, height: 800 } });

async function controlled(page: Page) {
  await expect.poll(() => page.evaluate(async () => {
    const shell = (await caches.keys()).find((n) => n.startsWith("tatsuniya-shell-v"));
    return shell ? (await (await caches.open(shell)).keys()).length : 0;
  }), { timeout: 30_000 }).toBeGreaterThan(10);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
}

test("a downloaded tale reads end to end offline at 360x800 with zero failed requests", async ({ page, context }) => {
  const failed: string[] = [];
  const errors: string[] = [];
  page.on("requestfailed", (r) => failed.push(`${r.url()} ${r.failure()?.errorText}`));
  page.on("response", (r) => { if (r.status() >= 400) failed.push(`${r.url()} HTTP ${r.status()}`); });
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  page.on("pageerror", (e) => errors.push(e.message));

  await page.goto("/tales/auta-dodo");
  await controlled(page);
  await page.locator("[data-pack-action=download]").click();
  await expect(page.locator("[data-pack-state=ready]")).toBeVisible({ timeout: 60_000 });

  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.goto("about:blank");
  await context.setOffline(true);
  failed.length = 0;
  errors.length = 0;

  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
  const total = Number((await page.locator("#beat-counter").innerText()).split("/")[1]);
  expect(total).toBe(16);
  for (let i = 1; i < total; i++) {
    await page.locator("#btn-next").click();
    await expect(page.locator("#beat-counter")).toHaveText(`${i + 1} / ${total}`);
  }
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  // F-6: the plate painted from a file the pack holds.
  const painted = await page.evaluate(() => { const i = document.querySelector<HTMLImageElement>("#stage-art"); return { w: i?.naturalWidth ?? 0, src: i?.currentSrc ?? "" }; });
  expect(painted.w).toBeGreaterThan(0);
  expect(painted.src).not.toContain("tale-29-cow");
  // B-1 fixed: the stage ships no placeholder image, so no request fails and only the offline codes are tolerated in the console.
  expect(failed).toEqual([]);
  expect(errors.filter((e) => !/ERR_INTERNET_DISCONNECTED|ERR_FAILED/.test(e))).toEqual([]);
  await context.setOffline(false);
});

test("an uncached tale offline shows the Not downloaded notice, not a blank stage", async ({ page, context }) => {
  await page.goto("/shelf");
  await controlled(page);
  await page.goto("about:blank");
  await context.setOffline(true);
  await page.goto("/tales/auta-dodo/read");
  const notice = page.locator("#reader-not-downloaded");
  await expect(notice).toBeVisible({ timeout: 15_000 });
  await expect(notice).toContainText("Not downloaded");
  await expect(page.getByRole("link", { name: "Back to shelf" })).toHaveAttribute("href", "/shelf");
  // Offline there is no download action; online there is one.
  await expect(page.locator("#btn-reader-download")).toHaveCount(0);
  // F-2: when the connection returns the Download action appears.
  await context.setOffline(false);
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.locator("#btn-reader-download")).toBeVisible();
  const link = await page.getByRole("link", { name: "Back to shelf" }).boundingBox();
  expect(link?.height ?? 0).toBeGreaterThanOrEqual(44);
  await context.setOffline(false);
});
