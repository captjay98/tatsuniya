// READ 6.5 (READ-R13.1, FRIGHT-R9.1, FRIGHT-R9.3, FRIGHT-R9.6; READ-P26): four levels in the settings control, Nightmare
// named, the mode chip follows, targets are at least 44 px and nothing overflows sideways. Nightmare is offered only
// on a tale that declares it: the demo is full-dark, so the Nightmare tests serve a copy whose level is `nightmare`.
import { test, expect, type Page } from "@playwright/test";
import { openReader, setFright, watch } from "./reader-helpers";

const VIEWPORTS = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

/** Serve the demo tale with fright.level changed (a test copy; the shipped file is untouched). */
async function serveLevel(page: Page, level: string) {
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const tale = await res.json();
    tale.fright.level = level;
    await route.fulfill({ response: res, json: tale });
  });
}

async function openSettings(page: Page) {
  // A reader's path: on a phone Settings lives in the visible More menu, on a desktop in the bar. No hidden-button clicks.
  if (await page.locator("#btn-settings").isVisible()) await page.locator("#btn-settings").click();
  else {
    await page.locator("#btn-more").click();
    await page.locator("#act-settings").click();
  }
  await expect(page.locator("#fright-reason")).toBeAttached();
  await page.waitForTimeout(600); // the dialog's open transition
}

for (const vp of VIEWPORTS) {
  test(`all four levels are named and Nightmare is reachable on a tale that declares it at ${vp.width}x${vp.height}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await serveLevel(page, "nightmare");
    await page.setViewportSize(vp);
    await openReader(page);
    await openSettings(page);
    const labels = await page.locator("[data-set-fright]").allTextContents();
    expect(labels.map((t) => t.trim())).toEqual(["Gentle (sauƙi)", "Night (dare)", "Full Dark (duhu)", "Nightmare (tsoro)"]);
    for (const b of await page.locator("[data-set-fright]").all()) {
      const box = await b.boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
      expect(box!.width).toBeGreaterThanOrEqual(44);
    }
    await page.locator('[data-set-fright="nightmare"]').click();
    expect(await page.evaluate(() => document.documentElement.dataset.fright)).toBe("nightmare");
    expect(await page.locator("#mode-chip").innerText()).toBe("Nightmare (tsoro)");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await setFright(page, "gentle");
    expect(await page.locator("#mode-chip").innerText()).toBe("Gentle (sauƙi)");
    expect(problems).toEqual([]);
  });

  test(`a full-dark tale shows Nightmare disabled with its reason in text at ${vp.width}x${vp.height}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await openReader(page);
    await openSettings(page);
    const btn = page.locator('[data-set-fright="nightmare"]');
    await expect(btn).toBeDisabled();
    const box = await btn.boundingBox();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    await setFright(page, "fulldark");
    await expect(page.locator("#fright-reason")).toHaveText(/This tale goes no darker than Full Dark/);
    await expect(page.locator("#btn-go-darker")).toBeHidden();
    await setFright(page, "nightmare"); // a disabled option does nothing
    expect(await page.evaluate(() => document.documentElement.dataset.fright)).toBe("fulldark");
    expect(problems).toEqual([]);
  });
}
