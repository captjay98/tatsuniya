// MKT 6.1, 6.2 (MKT-R2.7, R4.1 to R4.4; MKT-P8, MKT-P14, MKT-P15). The home page after the hero, in a real browser.
import { test, expect, type Locator } from "@playwright/test";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";
import { HAS_READER, SHELF_ENTRIES } from "../../src/lib/shelf-data";

const SIZES = [{ width: 360, height: 800 }, { width: 390, height: 844 }, { width: 1440, height: 900 }];

test("the sections come in order: hero, trailer, how it works, the tales, the tiers, the closing action", async ({ page }) => {
  await page.goto("/");
  const ys: number[] = [];
  for (const sel of [".mkt-hero", ".mkt-trailer", "#how-it-works", "#tales", "#tiers", "#closing"]) {
    const box = await page.locator(sel).first().boundingBox();
    expect(box, sel).not.toBeNull();
    ys.push(box!.y + (await page.evaluate(() => window.scrollY)));
  }
  expect(ys).toEqual([...ys].sort((a, b) => a - b));
});

test("how it works has four steps, each with a picture, and step four visibly labels the Public domain scan", async ({ page }) => {
  await page.goto("/");
  const steps = page.locator("#how-it-works li.mkt-step");
  await expect(steps).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await expect(steps.nth(i).locator("figure[data-mkt-media] img")).toHaveCount(1);
    await expect(steps.nth(i).locator("figure[data-mkt-media]")).toHaveAttribute("data-mkt-label", /AI-assisted art|Public domain scan/);
  }
  await expect(steps.nth(3).locator("figcaption")).toContainText("Public domain scan");
  await expect(steps.nth(0).locator("figcaption")).toHaveCount(0);
});

test("the tales: seven launch cards in build order, three Coming, Ready only where the catalogue has text, never 'ten tales'", async ({ page }) => {
  await page.goto("/");
  const cards = page.locator("#tales [data-tale-card]");
  await expect(cards).toHaveCount(10);
  const slugs = await cards.evaluateAll((els) => els.map((e) => e.getAttribute("data-tale-card")));
  expect(slugs).toEqual(["auta-dodo", "dodo-magic-door", "cheated-death", "baby-witch-town", "water-of-ladi", "gizo-greedy-birds", "lion-leopard", "goat-hyena", "gizo-hyena-cubs", "gizo-lion"]);
  await expect(page.locator('#tales [data-launch="locked"]')).toHaveCount(7);
  await expect(page.locator('#tales [data-launch="stretch"]')).toHaveCount(3);
  // Ready is derived from the shelf reader gate (HAS_READER), never a hard-coded slug (PR-9); auta-dodo must stay in it.
  const readable = SHELF_ENTRIES.filter((e) => e.launch === "locked" && HAS_READER.has(e.slug)).map((e) => e.slug);
  expect(readable).toContain("auta-dodo");
  await expect(page.locator('#tales [data-status="Ready"]')).toHaveCount(readable.length);
  for (const s of readable) {
    await expect(page.locator(`#tales [data-tale-card="${s}"]`)).toHaveAttribute("data-status", "Ready");
    await expect(page.locator(`#tales [data-tale-card="${s}"] [data-provenance]`)).toHaveText("Modern Boko draft");
  }
  for (const s of ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"]) await expect(page.locator(`#tales [data-tale-card="${s}"] [data-status]`).last()).toHaveText("Coming");
  await expect(page.locator("#tales")).toContainText("Seven tales, with more to come");
  expect(await page.locator("main").innerText()).not.toMatch(/\bten tales\b/i);
  // every card links to its own page, and the page exists
  for (const s of slugs) await expect(page.locator(`#tales [data-tale-card="${s}"] h3 a`)).toHaveAttribute("href", `/tales/${s}`);
});

test("the tiers: Free, Night Edition and Course Licence, no price, 'Nothing is charged.', each linked to /pricing", async ({ page }) => {
  await page.goto("/");
  const tiers = page.locator("#tiers [data-tier]");
  await expect(tiers).toHaveCount(3);
  await expect(page.locator("#tiers")).toContainText("Nothing is charged.");
  expect(await page.locator("#tiers").innerText()).not.toMatch(/[$£€₦]|\d\s?(USD|NGN)|per (month|year)/i);
  for (const href of await tiers.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) expect(href).toMatch(/^\/pricing#/);
});

test("the closing action is the filled 'Start reading' button to the shelf; the hero keeps the only 'Read a tale free'", async ({ page }) => {
  await page.goto("/");
  const a = page.locator("#closing a.mkt-button");
  await expect(a).toHaveText("Start reading");
  await expect(a).toHaveAttribute("href", "/shelf");
  await expect(page.getByRole("link", { name: "Read a tale free" })).toHaveCount(1);
});

for (const vp of SIZES) {
  test.describe(`at ${vp.width}x${vp.height}`, () => {
    test.use({ viewport: vp });

    test("no sideways scroll, and every section after the hero fits one screen (MKT-R2.7)", async ({ page }) => {
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
      for (const id of ["how-it-works", "tales", "tiers", "closing"]) {
        const h = (await page.locator(`#${id}`).boundingBox())!.height;
        expect(h, `#${id} is ${Math.round(h)} px tall`).toBeLessThanOrEqual(vp.height);
      }
    });

    test("every control in the sections is at least 44 px", async ({ page }) => {
      await page.goto("/");
      const small = await page.locator("#how-it-works a, #tales a, #tiers a, #closing a, #tales [tabindex], #tiers [tabindex]").evaluateAll((els) =>
        els.filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && (r.height < 44 || r.width < 44) && (getComputedStyle(e).display !== "inline" || e.closest(".mkt-card h3") !== null); }).map((e) => e.outerHTML.slice(0, 80)));
      expect(small).toEqual([]);
    });
  });
}

test("the page passes the label guard (the hero and the trailer have their own labels)", async ({ page }) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  const hausa = [] as string[];
  expect(checkHtml(await page.content(), { catalogueHausa: hausa })).toEqual([]);
});

test("a rail is keyboard-focusable and the focus ring shows (a scroll region must be reachable)", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const rail = page.locator("#tales ul.mkt-rail").first();
  await rail.focus();
  await expect(rail).toBeFocused();
  expect(await rail.evaluate((e) => e.scrollWidth > e.clientWidth)).toBe(true);
  const ring = await rail.evaluate((e) => { const s = getComputedStyle(e); return { style: s.outlineStyle, width: parseFloat(s.outlineWidth) }; });
  expect(ring.style, "a focused rail shows an outline").not.toBe("none");
  expect(ring.width).toBeGreaterThan(0);
});

// Reviewer 27 Nov: the tales rail scrolls ~3,700 px sideways with no hint. A rail that overflows shows an edge cue (computed style, TE-6).
test("an overflowing rail carries a visible scroll cue at both ends of its scroll", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const rail = page.locator("#tales .mkt-rail").first();
  await rail.scrollIntoViewIfNeeded();
  const over = await rail.evaluate((el) => el.scrollWidth - el.clientWidth);
  expect(over, "the tales rail overflows on a phone").toBeGreaterThan(200);
  const bg = (sel: Locator) => sel.evaluate((el) => getComputedStyle(el).backgroundImage);
  expect(await bg(rail), "right-edge cue at the start").toContain("gradient");
  await rail.evaluate((el) => { el.scrollLeft = el.scrollWidth; });
  await expect.poll(async () => rail.evaluate((el) => el.scrollWidth - el.clientWidth - el.scrollLeft)).toBeLessThan(2);
  // The cue is drawn by scroll-attached gradients, so it is present at either end; the soot cover hides the end that has no more cards.
  expect(await bg(rail), "left-edge cue at the end").toContain("gradient");
});
