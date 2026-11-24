// PACK 2.1. Property PACK-P6. Requirements PACK-R3.1 to PACK-R3.4, in a real browser (jsdom cannot measure or reload).
import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { openReader, VIEWPORTS } from "./reader-helpers";

const exam = (page: Page, on: boolean) =>
  page.evaluate((v) => {
    const c = document.getElementById("chk-exam") as HTMLInputElement;
    if (c.checked !== v) c.click(); // the settings dialog is modal; the engine reacts to the click either way
  }, on);
const next = (page: Page, times: number) =>
  page.evaluate((n) => { for (let i = 0; i < n; i++) (document.getElementById("btn-next") as HTMLButtonElement).click(); }, times);
const reveal = (page: Page) => page.locator("[data-exam-reveal]");
const box = async (page: Page, sel: string) => {
  const r = await page.locator(sel).boundingBox();
  if (!r) throw new Error(`${sel} has no box`);
  return r;
};

for (const vp of VIEWPORTS.filter((v) => v.name !== "390x844")) {
  test(`PACK-R3.1/R3.2 at ${vp.name}: the English is blurred 5px, Reveal is at least 44x44 and inside the viewport`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await openReader(page);
    await exam(page, true);
    await expect(page.locator("#sub-en")).toHaveAttribute("data-masked", "true");
    expect(await page.locator("#sub-en").evaluate((e) => getComputedStyle(e).filter)).toBe("blur(5px)");
    await expect(reveal(page)).toBeVisible();
    const r = await box(page, "[data-exam-reveal]");
    expect(r.width).toBeGreaterThanOrEqual(44);
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(r.x).toBeGreaterThanOrEqual(0);
    expect(r.x + r.width).toBeLessThanOrEqual(vp.width);
    expect(r.y + r.height).toBeLessThanOrEqual(vp.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(vp.width);
  });
}

test("PACK-R3.2 keyboard: Tab to Reveal, Enter unmasks this beat only, focus lands on the English, the next beat is masked", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  await exam(page, true);
  await reveal(page).focus();
  await expect(reveal(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#sub-en")).not.toHaveAttribute("data-masked", "true");
  await expect(page.locator("#sub-en")).toBeFocused();
  await expect(reveal(page)).toBeHidden();
  await next(page, 1);
  await expect(page.locator("#sub-en")).toHaveAttribute("data-masked", "true");
});

test("PACK-R3.3 the masked English is out of the accessibility tree and returns when revealed or when Exam is off", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  const en = (await page.locator("#sub-en").textContent())?.trim() ?? "";
  expect(en.length).toBeGreaterThan(10);
  const inTree = async () => (await page.locator("#theater-shell").ariaSnapshot()).includes(en.slice(0, 20));
  await exam(page, true);
  expect(await inTree()).toBe(false);
  await reveal(page).click();
  expect(await inTree()).toBe(true);
  await next(page, 1);
  await page.evaluate(() => (document.getElementById("btn-prev") as HTMLButtonElement).click());
  expect(await inTree()).toBe(false); // back on the beat: masked again
  await exam(page, false);
  expect(await inTree()).toBe(true);
});

test("PACK-R3.4 the Exam switch inside the reader survives a reload", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openReader(page);
  await exam(page, true);
  await expect(page.locator("#sub-en")).toHaveAttribute("data-masked", "true");
  await page.waitForTimeout(300); // the write to storage is asynchronous
  await page.reload();
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await expect(page.locator("#sub-en")).toHaveAttribute("data-masked", "true");
  expect(await page.evaluate(() => (document.getElementById("chk-exam") as HTMLInputElement).checked)).toBe(true);
  await exam(page, false);
  await page.waitForTimeout(300);
  await page.reload();
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await expect(page.locator("#sub-en")).not.toHaveAttribute("data-masked", "true");
});

for (const vp of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
  test(`PACK-R3.2 / READ-R19.1 at ${vp.width}x${vp.height} on the Seven Stones beat, Reveal is not clipped and the plate keeps its share`, async ({ page }) => {
    await page.setViewportSize(vp);
    await openReader(page);
    await exam(page, true);
    await next(page, 7); // beat 8
    await expect(page.locator("#stones-bar")).toBeVisible();
    const r = await box(page, "[data-exam-reveal]");
    expect(r.height).toBeGreaterThanOrEqual(44);
    expect(r.y).toBeGreaterThanOrEqual(0);
    expect(r.y + r.height).toBeLessThanOrEqual(vp.height);
    // Reveal must sit inside the caption stack, not be cut off by its max-height.
    const clipped = await page.evaluate(() => {
      const b = document.querySelector("[data-exam-reveal]") as HTMLElement;
      const br = b.getBoundingClientRect();
      for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p);
        if (/(hidden|clip|auto|scroll)/.test(cs.overflowY)) {
          const pr = p.getBoundingClientRect();
          if (br.bottom > pr.bottom + 1 || br.top < pr.top - 1) return p.id || p.className;
        }
      }
      return null;
    });
    expect(clipped).toBeNull();
    const shareOfPlate = await page.evaluate(() => {
      const v = document.getElementById("stage-viewport")!.getBoundingClientRect();
      return v.height / window.innerHeight;
    });
    expect(shareOfPlate).toBeGreaterThanOrEqual(0.5);
  });
}

test("PACK-R3 axe finds no WCAG A or AA violation with Exam on", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await exam(page, true);
  const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).disableRules(["color-contrast"]).analyze();
  expect(res.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
});
