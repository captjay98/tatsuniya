// MKT 3.2 (MKT-R7.2, MKT-R7.3; MKT-P18). The compact form in the footer of the home page. It sends nothing in these tests.
import { test, expect } from "@playwright/test";

test("the home footer has the compact form, with the collected-fields and no-charge statements", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("footer.mkt-foot #waitlist-compact");
  await expect(form).toBeVisible();
  await expect(form.locator("input")).toHaveCount(1);
  await expect(form).toContainText("We keep your email, the edition you asked about and the date you sent it, and nothing else");
  await expect(form).toContainText("Nothing is charged");
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
});

test("a bad email shows an error with words and keeps what was typed", async ({ page }) => {
  await page.goto("/");
  const form = page.locator("#waitlist-compact");
  await expect(form.locator('button[type="submit"]')).toBeEnabled(); // hydrated: typed values are React state from here on
  await form.locator('input[name="email"]').fill("not-an-email");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator(".pub-err")).toContainText("Error:");
  await expect(form.locator('input[name="email"]')).toHaveValue("not-an-email");
});

test("offline, the form says so and keeps the email", async ({ page, context }) => {
  await page.goto("/");
  const form = page.locator("#waitlist-compact");
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
  await context.setOffline(true);
  await form.locator('input[name="email"]').fill("keep@example.org");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator(".pub-status")).toContainText("needs a connection");
  await expect(form.locator('input[name="email"]')).toHaveValue("keep@example.org");
  await context.setOffline(false);
});

test("the compact input and button are at least 44x44 at 360x800 and the page does not scroll sideways", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  for (const sel of ["#waitlist-compact input", '#waitlist-compact button[type="submit"]']) {
    const box = await page.locator(sel).boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
});

// MKT-R7.2: the compact form is in the tale-page footer too (conductor ruling 24 Nov 2026, DEPLOY-R7.7 conflict logged).
test("a tale page has the marketing footer with the compact form", async ({ page }) => {
  await page.goto("/tales/auta-dodo");
  const foot = page.locator("footer.mkt-foot");
  await expect(foot).toBeVisible();
  await expect(foot).toContainText("AI-assisted art");
  await expect(foot).toContainText("MIT");
  await expect(foot.locator('a[href="/sources"]')).toHaveCount(1);
  await expect(foot.locator("#waitlist-compact")).toHaveCount(1);
});

// Review SF-1 (MKT-P18): the home form posts the same payload as /pricing to the one server function.
test("a valid email goes to the server function as {email, tier: night-edition}", async ({ page }) => {
  let body = "";
  await page.route("**/_serverFn/**", async (route) => {
    body = route.request().postData() ?? "";
    await route.fulfill({ status: 200, contentType: "application/json", body: JSON.stringify({ ok: true }) });
  });
  await page.goto("/");
  const form = page.locator("#waitlist-compact");
  await expect(form.locator('button[type="submit"]')).toBeEnabled();
  await form.locator('input[name="email"]').fill("reader@example.org");
  await form.locator('button[type="submit"]').click();
  await expect.poll(() => body).toContain("reader@example.org");
  expect(body).toContain("night-edition");
});

// Review SF-3 and round-2 SF-1: the brand, the h1 and the footer content share one left edge at 360, 390 and 1440,
// on every public route. A centred but narrower column fails this (the old assertion `h1.x >= brand.x - 1` did not).
// Home has no bar and no brand (owner ruling 27 Nov 2026, docs/spec-issues.md "Home without a header bar"): there the hero plate
// takes the brand's place against the footer's first column (home's footer carries the waitlist form, so at 1440 its links sit in the
// second column), and at 1440, where the name sits on the plate's inset, the call shares the name's edge.
for (const width of [360, 390, 1440]) {
  for (const route of ["/", "/pricing", "/sources", "/judges"]) {
    test(`brand, h1 and footer share a left edge at ${width} on ${route}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      // Measure only once the boxes have stopped moving (fonts and hydration can shift the first layout; review S-5).
      const edges = () => page.evaluate(() => {
        const x = (s: string) => (document.querySelector(s) as HTMLElement | null)?.getBoundingClientRect().x ?? NaN;
        return { brand: x(".mkt-brand"), plate: x(".mkt-hero-plate"), say: x(".mkt-night-say"), h1: x("main h1"), foot: x(".mkt-foot-links"), footCol: x(".mkt-foot > *") };
      });
      let prev = JSON.stringify(await edges());
      await expect.poll(async () => { const now = JSON.stringify(await edges()); const same = now === prev; prev = now; return same; }, { timeout: 5000, intervals: [100] }).toBe(true);
      const { brand, plate, say, h1, foot, footCol } = await edges();
      if (route === "/") {
        expect(Number.isNaN(brand), "home has no brand mark").toBe(true);
        expect(Math.abs(plate - footCol)).toBeLessThanOrEqual(1);
        if (width >= 900) expect(Math.abs(say - h1)).toBeLessThanOrEqual(1);
        else expect(Math.abs(plate - h1)).toBeLessThanOrEqual(1);
        return;
      }
      expect(Math.abs(say - h1)).toBeLessThanOrEqual(1); // the call takes the brand's place on the left edge (28 Nov 2026)
      expect(Math.abs(say - foot)).toBeLessThanOrEqual(1);
    });
  }
}
