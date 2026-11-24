// JUDGE 3.2 (JUDGE-R4.2; JUDGE-P13). Every form state of both forms at 360x800: empty, typing, error, sending, success,
// offline, rate-limited. Each state has its own words, is not colour alone, keeps the typed values on failure, and keeps
// the controls at least 44 px and inside the viewport.
import { test, expect, type Page } from "@playwright/test";
import { ANSWERS, fulfillWith, mockWaitlist } from "./waitlist-mock";

test.use({ viewport: { width: 360, height: 800 } });

const FORMS = [
  { name: "Night Edition", sel: "#waitlist-night-edition", course: false },
  { name: "Course Licence", sel: "#waitlist-course-licence", course: true },
] as const;

async function open(page: Page, sel: string) {
  await page.goto("/pricing");
  await expect(page.locator(`${sel} button[type="submit"]`)).toBeEnabled();
}

async function fill(page: Page, sel: string, course: boolean) {
  await page.locator(`${sel} input[name="email"]`).fill("keep@example.org");
  if (course) await page.locator(`${sel} input[name="institution"]`).fill("Keep University");
}

async function geometry(page: Page, sel: string) {
  const g = await page.evaluate((s) => {
    const f = document.querySelector(s)!;
    const w = document.documentElement.clientWidth;
    return [...f.querySelectorAll("input, button")].map((e) => { const r = e.getBoundingClientRect(); return { w: r.width, h: r.height, l: r.left, r: r.right, vw: w }; });
  }, sel);
  for (const b of g) {
    expect(b.h).toBeGreaterThanOrEqual(44);
    expect(b.w).toBeGreaterThanOrEqual(44);
    expect(b.l).toBeGreaterThanOrEqual(0);
    expect(b.r).toBeLessThanOrEqual(b.vw);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
}

for (const f of FORMS) {
  test.describe(f.name, () => {
    test("empty: no message, no error, labelled fields, controls fit at 360", async ({ page }) => {
      await open(page, f.sel);
      await expect(page.locator(`${f.sel} .pub-status`)).toHaveText("");
      await expect(page.locator(`${f.sel} .pub-err`)).toHaveCount(0);
      await expect(page.locator(`${f.sel} label[for="${f.sel.slice(1)}-email"]`)).toHaveText("Email");
      await geometry(page, f.sel);
    });

    test("typing: the value is kept as it is typed and nothing is flagged", async ({ page }) => {
      await open(page, f.sel);
      await page.locator(`${f.sel} input[name="email"]`).pressSequentially("typing@exa");
      await expect(page.locator(`${f.sel} input[name="email"]`)).toHaveValue("typing@exa");
      await expect(page.locator(`${f.sel} .pub-err`)).toHaveCount(0);
      await expect(page.locator(`${f.sel} input[name="email"]`)).not.toHaveAttribute("aria-invalid", "true");
    });

    test("error: words with an Error: prefix next to the field, summary below, fits at 360", async ({ page }) => {
      await open(page, f.sel);
      await page.locator(`${f.sel} input[name="email"]`).fill("nope");
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} .pub-err`).first()).toContainText("Error:");
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Check the highlighted fields");
      await expect(page.locator(`${f.sel} input[name="email"]`)).toHaveAttribute("aria-describedby", /err/);
      await geometry(page, f.sel);
    });

    test("sending: the button is disabled and says Sending, and a second tap sends nothing", async ({ page }) => {
      let calls = 0;
      let release!: () => void;
      const gate = new Promise<void>((r) => { release = r; });
      await page.route("**/_serverFn/**", async (route) => {
        calls++;
        await gate;
        await fulfillWith(route, ANSWERS.ok);
      });
      await open(page, f.sel);
      await fill(page, f.sel, f.course);
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} button[type="submit"]`)).toBeDisabled();
      await expect(page.locator(`${f.sel} button[type="submit"]`)).toContainText("Sending");
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Sending");
      await geometry(page, f.sel);
      release();
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Thank you");
      expect(calls).toBe(1);
    });

    test("success: says nothing was charged, clears the fields, marks the form as success", async ({ page }) => {
      await mockWaitlist(page, ANSWERS.ok);
      await open(page, f.sel);
      await fill(page, f.sel, f.course);
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Nothing has been charged");
      await expect(page.locator(`${f.sel}[data-state="success"]`)).toHaveCount(1);
      await expect(page.locator(`${f.sel} input[name="email"]`)).toHaveValue("");
      await geometry(page, f.sel);
    });

    test("offline: says a connection is needed and keeps the typed values", async ({ page, context }) => {
      await open(page, f.sel);
      await fill(page, f.sel, f.course);
      await context.setOffline(true);
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("needs a connection");
      await expect(page.locator(`${f.sel} input[name="email"]`)).toHaveValue("keep@example.org");
      if (f.course) await expect(page.locator(`${f.sel} input[name="institution"]`)).toHaveValue("Keep University");
      await geometry(page, f.sel);
      await context.setOffline(false);
    });

    test("rate-limited: says Try again later and keeps the typed values; a retry then succeeds", async ({ page }) => {
      await mockWaitlist(page, (n) => (n === 1 ? ANSWERS.rateLimited : ANSWERS.ok));
      await open(page, f.sel);
      await fill(page, f.sel, f.course);
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Try again later");
      await expect(page.locator(`${f.sel} input[name="email"]`)).toHaveValue("keep@example.org");
      await expect(page.locator(`${f.sel} button[type="submit"]`)).toBeEnabled();
      await geometry(page, f.sel);
      await page.locator(`${f.sel} button[type="submit"]`).click();
      await expect(page.locator(`${f.sel} .pub-status`)).toContainText("Thank you");
    });

    test("every state has its own message", async () => {
      const { FORM_MESSAGES } = await import("../../src/lib/pricing/waitlist-form");
      const shown = Object.entries(FORM_MESSAGES).filter(([k]) => k !== "idle").map(([, v]) => v);
      expect(new Set(shown).size).toBe(shown.length);
    });
  });
}
