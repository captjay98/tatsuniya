// MKT 4.3 (MKT-R2.3, MKT-R2.6; MKT-P2, MKT-P7). The hero reveal: the auta-dodo plate and its creature in the aperture only, the name, one plain sentence,
// "Read a tale free" inside the viewport with no scrolling, 100vh before 100dvh, and the labels.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { watch } from "./reader-helpers";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

for (const vp of [{ width: 360, height: 640 }, { width: 390, height: 844 }]) {
  test(`at ${vp.width}x${vp.height} the name, the sentence and the primary action are in view with no scroll`, async ({ page, baseURL }) => {
    await page.setViewportSize(vp);
    const problems = watch(page, baseURL);
    await page.goto("/");
    // Review F-1: the hero island replaces the Calm markup once, after its code loads; measure the live hero (data-island="live").
    await expect(page.locator(".mkt-hero")).toHaveAttribute("data-island", "live");
    await expect(page.locator("#hero-stage")).toBeVisible();
    const hero = (await page.locator(".mkt-hero").boundingBox())!;
    expect(hero.y + hero.height, "the hero ends inside the viewport").toBeLessThanOrEqual(vp.height + 1);
    for (const sel of ["h1", ".mkt-hero-sentence", "a.mkt-button:has-text('Read a tale free')"]) {
      const r = (await page.locator(sel).first().boundingBox())!;
      expect(r.y, `${sel} top`).toBeGreaterThanOrEqual(0);
      expect(r.y + r.height, `${sel} bottom`).toBeLessThanOrEqual(vp.height);
    }
    const primary = (await page.getByRole("link", { name: "Read a tale free" }).boundingBox())!;
    expect(primary.height).toBeGreaterThanOrEqual(44);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
    await expect(page.getByRole("link", { name: "Read a tale free" })).toHaveAttribute("href", "/shelf");
    expect(problems).toEqual([]);
  });
}

test("the plate is labelled 'AI-assisted art' in plain sight, with the compiled alt text, and the guard passes", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  const fig = page.locator(".mkt-hero-plate[data-mkt-media=plate]");
  await expect(fig).toHaveAttribute("data-mkt-label", "AI-assisted art");
  const label = fig.locator(".mkt-hero-label");
  await expect(label).toBeVisible();
  await expect(label).toHaveText("AI-assisted art");
  const fs = parseFloat(await label.evaluate((e) => getComputedStyle(e).fontSize));
  expect(fs).toBeGreaterThanOrEqual(12);
  const tale = JSON.parse(readFileSync("public/data/tales/auta-dodo.json", "utf8"));
  await expect(fig.locator(".mkt-hero-lit img").first()).toHaveAttribute("alt", tale.scenes.lair.alt);
  expect(checkHtml(await page.content())).toEqual([]);
});

test("the creature is drawn inside the lamp-masked layer only, never in the dark layer", async ({ page }) => {
  await page.goto("/");
  const r = await page.evaluate(() => {
    const creature = document.querySelector<HTMLElement>(".mkt-hero-creature");
    const lit = creature?.closest<HTMLElement>(".mkt-hero-lit");
    const dark = document.querySelector<HTMLElement>(".mkt-hero-dark");
    const mask = lit ? getComputedStyle(lit).maskImage || getComputedStyle(lit).webkitMaskImage : "";
    return { hasCreature: !!creature, inLit: !!lit, mask, creatureInDark: !!dark?.querySelector(".mkt-hero-creature"), src: creature?.querySelector("img")?.currentSrc ?? "" };
  });
  expect(r.hasCreature).toBe(true);
  expect(r.inLit).toBe(true);
  expect(r.creatureInDark).toBe(false);
  expect(r.mask).toContain("radial-gradient");
  expect(r.src).toMatch(/lair-creature\.(avif|webp)$/);
});

// Review S-6 (TE-6): proved in the browser, from the loaded style sheets and the computed style, not from the CSS text.
test("the hero height is 100vh first, 100dvh inside @supports, and is no taller than the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.goto("/");
  await expect(page.locator(".mkt-hero")).toBeVisible();
  const r = await page.evaluate(() => {
    const base: string[] = [];
    const supports: string[] = [];
    const walk = (rules: CSSRuleList, inSupports: boolean) => {
      for (const rule of Array.from(rules)) {
        if (rule instanceof CSSSupportsRule) { walk(rule.cssRules, true); continue; }
        if (rule instanceof CSSMediaRule) { walk(rule.cssRules, inSupports); continue; }
        if (rule instanceof CSSStyleRule && rule.selectorText === ".mkt-hero") {
          const v = rule.style.getPropertyValue("--mkt-vh").trim();
          if (v) (inSupports ? supports : base).push(v);
        }
      }
    };
    for (const sheet of Array.from(document.styleSheets)) { try { walk(sheet.cssRules, false); } catch { /* cross-origin sheet */ } }
    const hero = document.querySelector(".mkt-hero") as HTMLElement;
    return { base, supports, used: getComputedStyle(hero).getPropertyValue("--mkt-vh").trim(), dvhKnown: CSS.supports("height", "100dvh"), h: hero.getBoundingClientRect().height, vh: innerHeight };
  });
  expect(r.base, "100vh is the base value").toContain("100vh");
  expect(r.supports.at(-1), "100dvh replaces it only inside @supports").toBe("100dvh");
  expect(r.used).toBe(r.dvhKnown ? "100dvh" : "100vh");
  expect(r.h).toBeLessThanOrEqual(r.vh);
});
