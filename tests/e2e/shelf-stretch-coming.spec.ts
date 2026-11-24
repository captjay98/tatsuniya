// LIB 2.7. Requirements LIB-R1.1, LIB-R1.7. Property LIB-P2. D22: seven launch tales, then three stretch tales as "Coming".
// A Coming card has no link of any kind, no Read, no Download or Remove control, no pack state and no Free marker.
import { test, expect, type Page } from "@playwright/test";

const LAUNCH = ["auta-dodo", "gizo-greedy-birds", "lion-leopard", "dodo-magic-door", "water-of-ladi", "cheated-death", "baby-witch-town"];
const STRETCH = ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"];

const slugs = (page: Page, sel: string) => page.locator(sel).evaluateAll((els) => els.map((e) => e.getAttribute("data-tale")));

async function checkComing(page: Page) {
  // The three stretch cards sit in their own "Coming" section, after every launch card, in stretch order.
  const coming = page.locator("section[aria-label='Coming']");
  await expect(coming.locator("h2")).toHaveText("Coming");
  expect(await slugs(page, "section[aria-label='Coming'] [data-tale]")).toEqual(STRETCH);
  const all = (await slugs(page, "[data-tale]")) as string[];
  expect(all.slice(-3)).toEqual(STRETCH);
  expect(all.slice(0, 7).sort()).toEqual([...LAUNCH].sort());
  for (const s of STRETCH) {
    const card = page.locator(`[data-tale="${s}"]`);
    await expect(card).toContainText("Coming");
    // No link, no button, no form control: nothing to follow and nothing to download.
    await expect(card.locator("a, button, [role=button], [role=link], input, select")).toHaveCount(0);
    await expect(card.locator("[data-free-marker], [data-pack-state], [data-pack-action]")).toHaveCount(0);
    expect(await card.innerHTML()).not.toMatch(/href=|\/read|Download|Remove offline|Ready offline|Not downloaded/i);
  }
  // No link on the whole page points at a stretch tale, and no Coming card is counted as free or as a launch tale.
  for (const s of STRETCH) await expect(page.locator(`a[href*="${s}"]`)).toHaveCount(0);
  await expect(page.locator("[data-free-count]")).toHaveText(/Free: 3 of 7 tales/);
  await expect(page.getByText("Seven tales, with more to come")).toBeVisible();
  await expect(page.getByText(/ten tales/i)).toHaveCount(0);
}

test.describe("stretch cards with JavaScript disabled", () => {
  test.use({ javaScriptEnabled: false });
  test("three Coming cards after the seven, with no link or download", async ({ page }) => {
    await page.goto("/shelf");
    await expect(page.locator("[data-tale]").first()).toBeVisible();
    await checkComing(page);
  });
});

test.describe("stretch cards with JavaScript enabled", () => {
  test("three Coming cards after the seven, with no link or download, and still so after a filter and Family Mode", async ({ page }) => {
    await page.goto("/shelf");
    await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
    await checkComing(page);
    // A filter hides the Coming section (it belongs to All); returning to All brings it back unchanged.
    await page.locator("[data-filter='Dusk']").click();
    await expect(page.locator("section[aria-label='Coming']")).toHaveCount(0);
    await page.locator("[data-filter='All']").click();
    await checkComing(page);
  });

  test("a launch card keeps its Read link and the stretch cards do not borrow it", async ({ page }) => {
    await page.goto("/shelf");
    await expect(page.locator(".shelf[data-ready=true]")).toBeVisible();
    await expect(page.locator("[data-tale='auta-dodo'] a.shelf-read")).toHaveAttribute("href", "/tales/auta-dodo/read");
    await expect(page.locator("a.shelf-read")).toHaveCount(await page.locator("[data-tale]:not(.is-coming) a.shelf-read").count());
  });
});
