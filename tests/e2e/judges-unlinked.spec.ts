// MKT 3.3 (MKT-R10.1 to R10.3; MKT-P22). /judges is in the marketing shell, noindex and linked from nowhere; /sources is linked.
import { test, expect } from "@playwright/test";

// /shelf is left out on purpose: screens.md S1 puts a "90s Tour" pill there (docs/spec-issues.md, 24 Nov 2026, marketing-site 3.x).
const PAGES = ["/", "/pricing", "/sources", "/judges", "/tales/auta-dodo", "/how-its-made", "/faq"];

test("no page links to /judges", async ({ page }) => {
  for (const p of PAGES) {
    await page.goto(p);
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href") ?? ""));
    expect(hrefs.filter((h) => h.startsWith("/judges")), p).toEqual([]);
  }
});

test("/judges is noindex and uses the marketing shell", async ({ page }) => {
  await page.goto("/judges");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", "noindex");
  await expect(page.locator("a.mkt-skip")).toHaveAttribute("href", "#main");
  await expect(page.locator("header.mkt-night")).toBeVisible();
  await expect(page.locator("main#main")).toBeVisible();
  await expect(page.locator("footer.mkt-foot")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
});

test("/sources uses the shell and its footer links Sources; the header links it too", async ({ page }) => {
  await page.goto("/sources");
  await expect(page.locator("header.mkt-night")).toBeVisible();
  await expect(page.locator('footer.mkt-foot a[href="/sources"]')).toHaveCount(1);
  await expect(page.locator('header.mkt-night a[href="/sources"]')).toHaveAttribute("aria-current", "page");
});

test("the shell does not scroll sideways at 360x800", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const p of ["/sources", "/judges", "/pricing"]) {
    await page.goto(p);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth), p).toBe(false);
  }
});

// MKT 3.3 (MKT-R10.1): /sources is linked from the footer (above), and from How it's made and the FAQ, now that 6.4 and 6.6 exist.
test("/how-its-made and /faq link /sources from the page, the header and the footer, in the marketing shell", async ({ page }) => {
  for (const p of ["/how-its-made", "/faq"]) {
    await page.goto(p);
    await expect(page.locator("header.mkt-night")).toBeVisible();
    await expect(page.locator("footer.mkt-foot")).toBeVisible();
    await expect(page.locator("h1"), p).toHaveCount(1);
    await expect(page.locator('main#main a[href="/sources"]').first(), `${p} body`).toBeVisible();
    await expect(page.locator('header.mkt-night a[href="/sources"]'), `${p} header`).toHaveCount(1);
    await expect(page.locator('footer.mkt-foot a[href="/sources"]'), `${p} footer`).toHaveCount(1);
    await expect(page.locator("header.mkt-night [data-soon]"), `${p}: no nav item is left as "(soon)" for these two routes`).toHaveCount(0);
  }
  await page.goto("/how-its-made");
  await expect(page.locator('header.mkt-night a[href="/how-its-made"]')).toHaveAttribute("aria-current", "page");
  await page.goto("/faq");
  await expect(page.locator('header.mkt-night a[href="/faq"]')).toHaveAttribute("aria-current", "page");
});

test("the /sources link in the body of How it's made and the FAQ opens the Sources page", async ({ page }) => {
  for (const p of ["/how-its-made", "/faq"]) {
    await page.goto(p);
    await page.locator('main#main a[href="/sources"]').first().click();
    await expect(page).toHaveURL(/\/sources\/?$/);
    await expect(page.locator("h1")).toHaveCount(1);
  }
});
