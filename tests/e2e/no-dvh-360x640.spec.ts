// READ 7.1 (READ-R14.2, READ-P27): the reader renders at 360x640 in a browser that does not understand dvh.
// We model such a browser by deleting every declaration that uses dvh, svh or lvh from the injected stylesheets
// before the page paints, which is what an old parser does to a value it cannot read.
import { test, expect } from "@playwright/test";
import { watch, visibleRects } from "./reader-helpers";

test.use({ viewport: { width: 360, height: 640 } });

test("stage, header and player bar render with dvh removed", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
  await page.addInitScript(() => {
    const strip = (css: string) => css.replace(/[^;{}]+:[^;{}]*\d(?:dvh|svh|lvh)[^;{}]*;?/gi, "");
    const fix = (el: Element) => {
      if (el instanceof HTMLStyleElement && /\d(?:dvh|svh|lvh)/i.test(el.textContent ?? "")) el.textContent = strip(el.textContent ?? "");
    };
    new MutationObserver((ms) => ms.forEach((m) => { m.addedNodes.forEach((n) => { if (n instanceof Element) { fix(n); n.querySelectorAll?.("style").forEach(fix); } }); if (m.target instanceof HTMLStyleElement) fix(m.target); }))
      .observe(document, { childList: true, subtree: true, characterData: true });
  });
  await page.goto("/tales/auta-dodo/read");
  await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
  await page.locator("#gate-skip").click();
  const leftovers = await page.evaluate(() => [...document.querySelectorAll("style")].filter((s) => /\d(?:dvh|svh|lvh)/i.test(s.textContent ?? "")).length);
  expect(leftovers, "no stylesheet still uses a dynamic viewport unit").toBe(0);
  for (const sel of [".site-head", "#stage-viewport", "#player-bar"]) {
    const r = await visibleRects(page, sel);
    expect(r.length, `${sel} is rendered`).toBe(1);
    expect(r[0]!.h, `${sel} has height`).toBeGreaterThan(30);
  }
  const stage = (await visibleRects(page, "#stage-viewport"))[0]!;
  expect(stage.h, "the stage fills the viewport").toBeGreaterThanOrEqual(600);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === document.documentElement.clientWidth)).toBe(true);
  expect(problems).toEqual([]);
});
