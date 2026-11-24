// JUDGE 2.5 (JUDGE-R3.4, R3.5, R3.6; JUDGE-P10, JUDGE-P11).
// No third-party request, no price as a commitment, and the visible error states with the typed values kept.
import { test, expect, type Page } from "@playwright/test";
import { ANSWERS, mockWaitlist } from "./waitlist-mock";

const NIGHT = "#waitlist-night-edition";
const COURSE = "#waitlist-course-licence";

async function ready(page: Page, form: string) {
  await page.goto("/pricing");
  await expect(page.locator(`${form} button[type="submit"]`)).toBeEnabled(); // hydrated
}

test("JUDGE-P10: loading /pricing and sending both forms makes no request outside the origin and loads no payment or tracker script", async ({ page }) => {
  const seen: string[] = [];
  page.on("request", (r) => seen.push(r.url()));
  await mockWaitlist(page, ANSWERS.ok);
  await ready(page, NIGHT);
  await page.locator(`${NIGHT} input[name="email"]`).fill("a@example.org");
  await page.locator(`${NIGHT} button[type="submit"]`).click();
  await expect(page.locator(`${NIGHT} .pub-status`)).toContainText("Thank you");
  await page.locator(`${COURSE} input[name="email"]`).fill("b@example.org");
  await page.locator(`${COURSE} input[name="institution"]`).fill("A University");
  await page.locator(`${COURSE} button[type="submit"]`).click();
  await expect(page.locator(`${COURSE} .pub-status`)).toContainText("Thank you");
  const origin = new URL(page.url()).origin;
  const foreign = seen.filter((u) => !u.startsWith(origin) && !u.startsWith("data:") && !u.startsWith("blob:") && !u.startsWith("about:"));
  expect(foreign).toEqual([]);
  expect(seen.filter((u) => /stripe|paypal|paystack|flutterwave|analytics|gtag|hotjar|segment|sentry/i.test(u))).toEqual([]);
  expect(await page.locator("script[src]").evaluateAll((els) => els.map((e) => (e as HTMLScriptElement).src).filter((s) => !s.startsWith(location.origin)))).toEqual([]);
});

test("JUDGE-P11: no price is shown as a commitment, and the page says nothing is charged", async ({ page }) => {
  await page.goto("/pricing");
  const text = (await page.locator("main").innerText()).replace(/\s+/g, " ");
  expect(text).toMatch(/Nothing is charged/i);
  expect(text).not.toMatch(/[$£€₦]\s?\d|\d\s?(?:USD|NGN|GBP|EUR|naira|dollars?)\b|\bper (?:month|year)\b|\/\s?(?:mo|month|yr|year)\b/i);
  expect(await page.locator("form[action], input[type=\"tel\"], input[autocomplete^=\"cc-\"]").count()).toBe(0);
});

for (const [name, form] of [["Night Edition", NIGHT], ["Course Licence", COURSE]] as const) {
  test(`JUDGE-R3.6 ${name}: a 429 shows "Try again later" and keeps what was typed`, async ({ page }) => {
    await mockWaitlist(page, ANSWERS.rateLimited);
    await ready(page, form);
    await page.locator(`${form} input[name="email"]`).fill("keep@example.org");
    if (form === COURSE) await page.locator(`${form} input[name="institution"]`).fill("Keep University");
    await page.locator(`${form} button[type="submit"]`).click();
    await expect(page.locator(`${form} .pub-status`)).toContainText("Try again later");
    await expect(page.locator(`${form} input[name="email"]`)).toHaveValue("keep@example.org");
    if (form === COURSE) await expect(page.locator(`${form} input[name="institution"]`)).toHaveValue("Keep University");
  });

  test(`JUDGE-R3.6 ${name}: offline says the form needs a connection and keeps what was typed`, async ({ page, context }) => {
    await ready(page, form);
    await context.setOffline(true);
    await page.locator(`${form} input[name="email"]`).fill("keep@example.org");
    if (form === COURSE) await page.locator(`${form} input[name="institution"]`).fill("Keep University");
    await page.locator(`${form} button[type="submit"]`).click();
    await expect(page.locator(`${form} .pub-status`)).toContainText("needs a connection");
    await expect(page.locator(`${form} input[name="email"]`)).toHaveValue("keep@example.org");
    await context.setOffline(false);
  });

  test(`JUDGE-R3.3 ${name}: a bad email shows "Error:" with words, not colour alone, and keeps the value`, async ({ page }) => {
    await ready(page, form);
    await page.locator(`${form} input[name="email"]`).fill("not-an-email");
    await page.locator(`${form} button[type="submit"]`).click();
    await expect(page.locator(`${form} .pub-err`).first()).toContainText("Error:");
    await expect(page.locator(`${form} input[name="email"]`)).toHaveAttribute("aria-invalid", "true");
    await expect(page.locator(`${form} input[name="email"]`)).toHaveValue("not-an-email");
  });

  test(`JUDGE-R3.2 ${name}: a server error keeps what was typed and says so`, async ({ page }) => {
    await mockWaitlist(page, ANSWERS.server);
    await ready(page, form);
    await page.locator(`${form} input[name="email"]`).fill("keep@example.org");
    if (form === COURSE) await page.locator(`${form} input[name="institution"]`).fill("Keep University");
    await page.locator(`${form} button[type="submit"]`).click();
    await expect(page.locator(`${form} .pub-status`)).toContainText("Something went wrong");
    await expect(page.locator(`${form} input[name="email"]`)).toHaveValue("keep@example.org");
  });
}

test("JUDGE-R3.3: the Course Licence needs an institution", async ({ page }) => {
  await ready(page, COURSE);
  await page.locator(`${COURSE} input[name="email"]`).fill("ok@example.org");
  await page.locator(`${COURSE} button[type="submit"]`).click();
  await expect(page.locator(`${COURSE} #waitlist-course-licence-institution-err`)).toContainText("Error:");
  await expect(page.locator(`${COURSE} input[name="email"]`)).toHaveValue("ok@example.org");
});
