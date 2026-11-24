// JUDGE 2.3 (JUDGE-R2.6; JUDGE-P7). /sources is prerendered and reads the same offline as online.
// Same method as offline-shell.spec.ts (LIB 3.2): the dev server does not register the worker, so the spec registers /sw.js,
// waits for the shell cache, leaves the Vite page (its client reloads on a dropped socket), goes offline and reads what the
// worker serves.
import { test, expect } from "@playwright/test";

test.use({ serviceWorkers: "allow" });

const strip = (html: string) =>
  html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();

test("/sources says the same offline as online, with every credit, licence line and scan link", async ({ page, context }) => {
  await page.goto("/sources");
  const online = await page.evaluate(async () => (await fetch("/sources")).text());
  await page.evaluate(async () => {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    await navigator.serviceWorker.ready;
  });
  await expect.poll(() => page.evaluate(async () => {
    const shell = (await caches.keys()).find((n) => n.startsWith("tatsuniya-shell-v"));
    if (!shell) return false;
    return !!(await (await caches.open(shell)).match("/sources"));
  }), { timeout: 30_000 }).toBe(true);
  await page.reload();
  await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
  await page.goto("about:blank");
  await context.setOffline(true);
  await page.goto("about:blank");

  // Read /sources as the worker serves it, from a same-origin page that is not the Vite client.
  await page.goto("/offline.html").catch(() => undefined);
  const offline = await page.evaluate(async () => {
    const r = await fetch("/sources");
    return { status: r.status, html: await r.text() };
  });
  expect(offline.status).toBe(200);
  expect(offline.html).not.toContain("needs a connection");
  expect(strip(offline.html)).toBe(strip(online));
  const t = strip(offline.html);
  for (const s of ["Malam Shaihu", "R. S. Rattray", "A. J. N. Tremearne", "MIT", "public domain"]) expect(t).toContain(s);
  expect(offline.html).toContain("archive.org");
  await context.setOffline(false);
});
