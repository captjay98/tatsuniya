// Owner, 29 Nov 2026: the reader's badges, toggles, bottom bar and More menu lose their boxes (computed style, TE-6).
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

async function open(page: Page, baseURL: string | undefined, vp: { width: number; height: number }) {
  const problems = watch(page, baseURL);
  await page.setViewportSize(vp);
  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
  if (await page.locator("#btn-headphones-skip").isVisible()) await page.locator("#btn-headphones-skip").click();
  return problems;
}

const boxed = (page: Page, sel: string) =>
  page.locator(sel).first().evaluate((el) => {
    const s = getComputedStyle(el);
    const sides = ["Top", "Right", "Bottom", "Left"].map((k) => parseFloat((s as unknown as Record<string, string>)[`border${k}Width`] ?? "0") > 0 && (s as unknown as Record<string, string>)[`border${k}Style`] !== "none");
    return { sides, radius: parseFloat(s.borderTopLeftRadius), h: el.getBoundingClientRect().height, w: el.getBoundingClientRect().width };
  });

for (const vp of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`reader chrome has no boxed chips, toggles or bar buttons at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = await open(page, baseURL, vp);
    // owner, 1 Dec 2026: the mode chip, density button and Show English left the screen (reader-declutter.spec.ts)
    for (const sel of ["#btn-prev", "#btn-next", "#btn-source", "#btn-more"]) {
      const b = await boxed(page, sel);
      expect(b.sides.every(Boolean), `${sel} is still a four-sided box`).toBe(false);
      expect(b.radius, `${sel} is still a pill`).toBeLessThan(8);
      expect(b.h, `${sel} under 44 px`).toBeGreaterThanOrEqual(43.5);
    }
    // the play button stays the one filled control
    const bg = await page.locator("#btn-play").evaluate((el) => getComputedStyle(el).backgroundColor);
    expect(bg).not.toBe("rgba(0, 0, 0, 0)");
    expect(problems).toEqual([]);
  });

  test(`the More menu is one plain column of ruled items at ${vp.width}`, async ({ page, baseURL }) => {
    await open(page, baseURL, vp);
    await page.locator("#btn-more").click();
    await expect(page.locator("#more-popover")).toBeVisible();
    const pop = await boxed(page, "#more-popover");
    expect(pop.radius).toBeLessThan(8);
    const items = page.locator("#more-popover .more-item:visible");
    const n = await items.count();
    expect(n).toBeGreaterThan(2);
    const xs = new Set<number>();
    for (let i = 0; i < n; i++) {
      const r = await items.nth(i).evaluate((el) => {
        const s = getComputedStyle(el), b = el.getBoundingClientRect();
        return { x: Math.round(b.x), bg: s.backgroundColor, radius: parseFloat(s.borderTopLeftRadius), rule: parseFloat(s.borderBottomWidth), h: b.height };
      });
      xs.add(r.x);
      expect(r.radius).toBeLessThan(4);
      expect(r.bg).toBe("rgba(0, 0, 0, 0)");
      expect(r.h).toBeGreaterThanOrEqual(43.5);
      if (i < n - 1) expect(r.rule, `item ${i} has no hairline`).toBeGreaterThan(0);
    }
    expect([...xs], "items are not in one column").toHaveLength(1); // owner, 1 Dec 2026: one column on phones too
  });

  test(`the headphones prompt buttons are not boxed at ${vp.width}`, async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    await page.setViewportSize(vp);
    await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
    await page.goto("/tales/auta-dodo/read");
    await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
    await page.locator("#gate-skip").click();
    if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
    await expect(page.locator("#headphones-prompt")).toBeVisible();
    for (const sel of ["#btn-headphones-skip", "#headphones-prompt"]) {
      const b = await boxed(page, sel);
      expect(b.sides.every(Boolean), `${sel} is still a four-sided box`).toBe(false);
    }
    const on = await page.locator("#btn-headphones-on").evaluate((el) => {
      const s = getComputedStyle(el);
      return { tt: s.textTransform, cut: s.backgroundImage, h: el.getBoundingClientRect().height };
    });
    expect(on.tt, "Sound on is in capitals").toBe("none");
    expect(on.cut, "Sound on keeps its cut-corner fill").toBe("none");
    expect(on.h).toBeGreaterThanOrEqual(43.5);
    const skip = await page.locator("#btn-headphones-skip").evaluate((el) => ({ tt: getComputedStyle(el).textTransform, h: el.getBoundingClientRect().height }));
    expect(skip.tt).toBe("none");
    expect(skip.h).toBeGreaterThanOrEqual(43.5);
    expect(problems).toEqual([]);
  });
}
