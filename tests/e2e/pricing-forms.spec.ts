// JUDGE 2.4 review round 2 SF-1 (JUDGE-R3.2, privacy). A submit before hydration or with JavaScript off must never put the
// email in a URL: the forms are POST, and the submit stays disabled until the script has attached.
import { test, expect } from "@playwright/test";

const EMAIL = "nojs-probe@example.org";

test("with JavaScript off, a submit does not put the email in the URL", async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:5199" });
  const page = await ctx.newPage();
  const urls: string[] = [];
  page.on("request", (r) => urls.push(r.url()));
  await page.goto("/pricing");
  for (const id of ["#waitlist-night-edition", "#waitlist-course-licence"]) {
    const form = page.locator(id);
    await expect(form).toHaveAttribute("method", "post");
    await form.locator('input[name="email"]').fill(EMAIL);
    await form.locator('input[name="email"]').press("Enter");
    await form.locator('button[type="submit"]').click({ force: true, timeout: 2000 }).catch(() => undefined);
  }
  await page.waitForTimeout(300);
  expect(page.url()).not.toContain("nojs-probe");
  for (const u of urls) expect(decodeURIComponent(u)).not.toContain("nojs-probe");
  await expect(page.getByText("The forms need JavaScript").first()).toBeAttached();
  await ctx.close();
});

test("after hydration the submit is enabled", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator('#waitlist-night-edition button[type="submit"]')).toBeEnabled();
});
