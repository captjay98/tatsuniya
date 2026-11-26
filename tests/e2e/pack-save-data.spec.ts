// LIB 4.5 (LIB-R8.4): with data saving on, Download asks about the moving pictures first. "Text and plates only" leaves the
// clips out and the pack reads partial. Emulated at 360x800: the question's buttons are at least 44x44, reachable by keyboard.
import { test, expect, type Page } from "@playwright/test";

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

const LIST = {
  schemaVersion: 1,
  packs: {
    "auta-dodo": {
      bytes: 40,
      files: [
        { url: "/test-pack/a.json", bytes: 10, kind: "json", lazy: false },
        { url: "/test-pack/fx.webm", bytes: 30, kind: "clip", lazy: true },
      ],
    },
  },
};

async function arrange(page: Page, saveData: boolean) {
  const hits = { clip: 0, json: 0 };
  await page.addInitScript((on) => {
    Object.defineProperty(navigator, "connection", { value: { saveData: on }, configurable: true });
  }, saveData);
  await page.route("**/data/packs.json", (r) => r.fulfill({ json: LIST }));
  await page.route("**/test-pack/a.json", (r) => { hits.json++; return r.fulfill({ status: 200, contentType: "application/json", body: "{}" }); });
  await page.route("**/test-pack/fx.webm", (r) => { hits.clip++; return r.fulfill({ status: 200, contentType: "video/webm", body: Buffer.alloc(30) }); });
  await page.goto("/tales/auta-dodo");
  await page.waitForLoadState("networkidle"); // the pack button works only once the island has hydrated
  return hits;
}
const dl = (page: Page) => page.locator('[data-pack-action="download"]').first();

test("data saving on: Download asks first, in plain words, and fetches nothing yet", async ({ page }) => {
  const hits = await arrange(page, true);
  await dl(page).click();
  const ask = page.locator("[data-pack-ask]");
  await expect(ask).toContainText("Download the moving pictures too? They use more data.");
  expect(hits.clip + hits.json).toBe(0);
  for (const sel of ['[data-pack-clips="yes"]', '[data-pack-clips="no"]']) {
    const box = await page.locator(sel).boundingBox();
    expect(box?.width, sel).toBeGreaterThanOrEqual(44);
    expect(box?.height, sel).toBeGreaterThanOrEqual(44);
    expect(box!.x + box!.width, "no horizontal overflow").toBeLessThanOrEqual(360);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
});

test("data saving on: Text and plates only skips the clip and the pack reads partial; the buttons are keyboard reachable", async ({ page }) => {
  const hits = await arrange(page, true);
  await dl(page).click();
  await page.locator('[data-pack-clips="yes"]').focus();
  await page.keyboard.press("Tab");
  await expect(page.locator('[data-pack-clips="no"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-pack-state]").first()).toHaveAttribute("data-pack-state", "partial", { timeout: 15_000 });
  expect(hits.json).toBeGreaterThan(0);
  expect(hits.clip).toBe(0);
});

test("data saving on: Yes fetches the clip and the pack reads ready", async ({ page }) => {
  const hits = await arrange(page, true);
  await dl(page).click();
  await page.locator('[data-pack-clips="yes"]').click();
  await expect(page.locator("[data-pack-state]").first()).toHaveAttribute("data-pack-state", "ready", { timeout: 15_000 });
  expect(hits.clip).toBe(1);
});

test("data saving off: no question, the clip is part of the download", async ({ page }) => {
  const hits = await arrange(page, false);
  await dl(page).click();
  await expect(page.locator("[data-pack-state]").first()).toHaveAttribute("data-pack-state", "ready", { timeout: 15_000 });
  await expect(page.locator("[data-pack-ask]")).toHaveCount(0);
  expect(hits.clip).toBe(1);
});
