// MKT 6.5 (MKT-R7.1, R7.3, R7.4; MKT-P18). /pricing sits in the marketing layout and reuses the JUDGE forms: no second implementation.
import { test, expect } from "@playwright/test";
import fs from "node:fs";

test("/pricing is in the marketing shell with one h1 and its nav item current", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator("header.mkt-night")).toBeVisible();
  await expect(page.locator("a.mkt-skip")).toHaveAttribute("href", "#main");
  await expect(page.locator("main#main")).toBeVisible();
  await expect(page.locator("footer.mkt-foot")).toBeVisible();
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator('header.mkt-night a[href="/pricing"]')).toHaveAttribute("aria-current", "page");
});

test("the two forms are the JUDGE forms: same ids, same fields, one server function", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator("#waitlist-night-edition input[name=email]")).toHaveCount(1);
  await expect(page.locator("#waitlist-course-licence input[name=email]")).toHaveCount(1);
  await expect(page.locator("#waitlist-course-licence input[name=institution]")).toHaveCount(1);
  // No second implementation: the route and the page import the one WaitlistForm and one server function, and no other form file exists.
  const route = fs.readFileSync("src/routes/pricing/index.tsx", "utf8");
  const pageSrc = fs.readFileSync("src/lib/pricing/PricingPage.tsx", "utf8");
  expect(route).toContain("submitWaitlist");
  expect(pageSrc).toContain('from "./WaitlistForm"');
  expect(fs.readdirSync("src/lib/pricing").filter((f) => /form/i.test(f)).sort()).toEqual(["WaitlistForm.tsx", "waitlist-form.ts"]);
});

test("it states what is collected, that nothing is charged and that a price is not set yet", async ({ page }) => {
  await page.goto("/pricing");
  const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  expect(text).toMatch(/We keep the email, the tier and, for a Course Licence, the institution you type\. Nothing else\./);
  expect(text).toContain("Nothing is charged.");
  expect(text).toMatch(/No price is set yet\./);
});

test.describe("with JavaScript off", () => {
  test.use({ javaScriptEnabled: false });
  test("the page reads in full and says that sending a form needs JavaScript and a connection", async ({ page }) => {
    await page.goto("/pricing");
    const text = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " "); // textContent: the words in the page, not their CSS upper-casing
    for (const s of ["Free", "Night Edition", "Course Licence", "Nothing is charged."]) expect(text).toContain(s);
    expect(text).toMatch(/Sending a form needs JavaScript and a connection\./);
    await expect(page.locator("[data-no-js-note]")).toBeVisible();
  });
});

test("with JavaScript on, the no-JavaScript note is not a warning to the visitor", async ({ page }) => {
  await page.goto("/pricing");
  await expect(page.locator("#waitlist-night-edition button[type=submit]")).toBeEnabled();
  // the note stays in the page as a plain sentence; it never blocks the form
  await expect(page.locator("[data-no-js-note]")).toHaveCount(1);
});
