// SF-A (TATSU-SI-71): the stage captures the pointer on pointerdown (READ-R12.4). A real click on a hotspot pin or on
// "Light the lamp" must still reach that control. Real pointer input only (mouse and touch), no synthetic .click().
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch, useDemoFixture } from "./reader-helpers";

async function centre(page: Page, selector: string) {
  const b = await page.locator(selector).first().boundingBox();
  expect(b, `${selector} has a box`).not.toBeNull();
  return { x: b!.x + b!.width / 2, y: b!.y + b!.height / 2 };
}

/** Advance until a beat shows at least one hotspot pin (beats without pins are skipped). */
async function reachPin(page: Page) {
  for (let i = 0; i < 12; i++) {
    if ((await page.locator(".hotspot-pin:visible").count()) > 0) return;
    await page.locator("#btn-next").click().catch(() => {});
    await page.waitForTimeout(150);
  }
}

const popoverOpen = (page: Page) => page.locator("#note-popover").evaluate((e) => e.matches(":popover-open"));

test("mouse at 1440x900: a click reaches a hotspot pin", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.setViewportSize({ width: 1440, height: 900 });
  await useDemoFixture(page); // the compiled auta-dodo has no pins yet (reader-helpers, V-1)
  await openReader(page);
  await reachPin(page);
  expect(await page.locator(".hotspot-pin:visible").count(), "a beat with a pin").toBeGreaterThan(0);
  const c = await centre(page, ".hotspot-pin:visible");
  await page.mouse.click(c.x, c.y);
  await expect.poll(() => popoverOpen(page)).toBe(true);
  expect(problems).toEqual([]);
});

test("touch at 360x800: a tap reaches a hotspot pin", async ({ browser, baseURL }) => {
  const ctx = await browser.newContext({ baseURL, viewport: { width: 360, height: 800 }, hasTouch: true });
  const page = await ctx.newPage();
  const problems = watch(page, baseURL);
  await useDemoFixture(page); // the compiled auta-dodo has no pins yet (reader-helpers, V-1)
  await openReader(page);
  await reachPin(page);
  expect(await page.locator(".hotspot-pin:visible").count(), "a beat with a pin").toBeGreaterThan(0);
  const c = await centre(page, ".hotspot-pin:visible");
  await page.touchscreen.tap(c.x, c.y);
  await expect.poll(() => popoverOpen(page)).toBe(true);
  expect(problems).toEqual([]);
  await ctx.close();
});

for (const mode of [
  { name: "mouse 1440x900", vp: { width: 1440, height: 900 }, touch: false },
  { name: "touch 360x800", vp: { width: 360, height: 800 }, touch: true },
]) {
  test(`Reduced Motion, ${mode.name}: a real click on "Light the lamp" reaches the button`, async ({ browser, baseURL }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce", baseURL, viewport: mode.vp, hasTouch: mode.touch });
    const page = await ctx.newPage();
    const problems = watch(page, baseURL);
    await openReader(page);
    const btn = page.locator("#btn-light-lamp");
    await expect(btn).toBeVisible();
    // Count real clicks reaching the button itself (not the stage).
    await page.evaluate(() => {
      (window as any).__lampClicks = 0;
      document.getElementById("btn-light-lamp")!.addEventListener("click", () => { (window as any).__lampClicks++; });
    });
    const c = await centre(page, "#btn-light-lamp");
    if (mode.touch) await page.touchscreen.tap(c.x, c.y);
    else await page.mouse.click(c.x, c.y);
    await expect.poll(() => page.evaluate(() => (window as any).__lampClicks)).toBe(1);
    expect(problems).toEqual([]);
    await ctx.close();
  });
}
