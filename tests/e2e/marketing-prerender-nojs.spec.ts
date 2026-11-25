// MKT 7.8 (MKT-R14.1, MKT-R14.3; MKT-P31). The built output, served as plain files, read with JavaScript turned off: each built
// marketing route shows its h1, text, links and JSON-LD. (That a marketing route uses no server function but submitWaitlist is proved
// in scripts/tests/prerender-output.test.mjs, not here: with JavaScript off nothing could call one.)
import { test, expect } from "@playwright/test";
import { serveDist } from "./helpers/static-dist";
import { marketingRoutes } from "./helpers/marketing-routes";

let site: Awaited<ReturnType<typeof serveDist>>;
test.beforeAll(async () => { site = await serveDist(); });
test.afterAll(async () => { await site?.close(); });

test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });

const { built } = marketingRoutes();

test("the route pin lists built routes", () => { expect(built.length).toBeGreaterThanOrEqual(8); });

for (const url of built.filter((u) => u !== "/offline.html")) {
  test(`${url}: h1, text and links are readable with JavaScript off`, async ({ page }) => {
    const res = await page.goto(site.url + url);
    expect(res?.status()).toBe(200);
    const h1 = page.locator("h1");
    // /tales redirects to /shelf in script; with JavaScript off its static page still names the destination.
    expect(await h1.count(), "an h1 in the HTML").toBeGreaterThanOrEqual(1);
    await expect(h1.first()).toBeVisible();
    const text = (await page.locator("body").innerText()).replace(/\s+/g, " ");
    expect(text.length).toBeGreaterThan(120);
    expect(await page.locator("a[href^='/']").count()).toBeGreaterThan(0);
  });
}

test("the home page's JSON-LD is in the markup and parses", async ({ page }) => {
  await page.goto(site.url + "/");
  const blocks = await page.locator('script[type="application/ld+json"]').evaluateAll((els) => els.map((e) => e.textContent ?? ""));
  expect(blocks.length).toBeGreaterThan(0);
  for (const b of blocks) expect(() => JSON.parse(b)).not.toThrow();
});

test("the offline page reads with JavaScript off", async ({ page }) => {
  await page.goto(site.url + "/offline.html");
  expect((await page.locator("body").innerText()).trim().length).toBeGreaterThan(20);
});

test("the server really answers 404 for an unknown path (the helper is not serving index.html for everything)", async ({ page }) => {
  const res = await page.goto(site.url + "/no-such-page");
  expect(res?.status()).toBe(404);
});
