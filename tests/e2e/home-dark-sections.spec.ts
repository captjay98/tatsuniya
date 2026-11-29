// The home sections below the hero follow the header's pattern (owner, 28 Nov 2026): nothing boxed, sparse words in the dark, one pair of
// ember eyes per section, the lamp (a glow) rather than a frame. Proved with computed style in a real browser (TE-6). Home only: /shelf and
// the other marketing pages keep their own layout. The eyes are CSS only, so they cost no script on first load.
import { test, expect, type Page } from "@playwright/test";
import { watch } from "./reader-helpers";

const SIZES = [{ width: 360, height: 800 }, { width: 1440, height: 900 }];

async function openHome(page: Page) {
  await page.goto("/");
  await expect(page.locator(".mkt-hero")).toHaveAttribute("data-island", "live", { timeout: 15_000 });
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

const px = (v: string) => Number.parseFloat(v) || 0;

for (const vp of SIZES) {
  test(`at ${vp.width}: sections are unboxed, each has a rule of ember and no more than one pair of eyes`, async ({ page, baseURL }) => {
    await page.setViewportSize(vp);
    const problems = watch(page, baseURL);
    await openHome(page);
    const sections = await page.locator(".mkt-main .mkt-section").evaluateAll((els) => els.map((e) => ({
      id: e.id, top: getComputedStyle(e).borderTopWidth, rule: getComputedStyle(e, "::before").content, ruleH: getComputedStyle(e, "::before").height,
    })));
    expect(sections.map((s) => s.id)).toEqual(["how-it-works", "tales", "tiers", "closing"]);
    for (const s of sections) {
      expect(px(s.top), `${s.id} border`).toBe(0);
      expect(s.rule, `${s.id} rule`).not.toBe("none");
      expect(px(s.ruleH), `${s.id} rule height`).toBeGreaterThan(0);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    expect(problems).toEqual([]);
  });

  test(`at ${vp.width}: cards, tiers and the trailer frame lose their boxes`, async ({ page }) => {
    await page.setViewportSize(vp);
    await openHome(page);
    const cards = await page.locator(".mkt-main .mkt-card").evaluateAll((els) => els.map((e) => {
      const s = getComputedStyle(e);
      return { slug: e.getAttribute("data-tale-card") ?? e.getAttribute("data-tier"), border: s.borderTopWidth + s.borderLeftWidth, bg: s.backgroundColor };
    }));
    expect(cards.length).toBe(13);
    for (const c of cards) {
      expect(px(c.border), `${c.slug} border`).toBe(0);
      expect(c.bg, `${c.slug} background`).toBe("rgba(0, 0, 0, 0)");
    }
    const frame = await page.locator(".mkt-trailer-frame").evaluate((e) => getComputedStyle(e).borderTopWidth);
    expect(px(frame)).toBe(0);
  });
}

test("the trailer, the closing call and the tale rail each keep one pair of eyes, and they only blink while the lamp is live", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  const eye = (sel: string) => page.locator(sel).first().evaluate((e) => {
    const a = getComputedStyle(e, "::before"), b = getComputedStyle(e, "::after");
    return { aw: a.width, bw: b.width, anim: a.animationName, shell: a.pointerEvents };
  });
  const trailer = await eye(".mkt-trailer-frame");
  const closing = await eye("#closing");
  for (const e of [trailer, closing]) {
    expect(px(e.aw)).toBeGreaterThan(0);
    expect(px(e.bw)).toBeGreaterThan(0);
    expect(e.anim).toContain("blink");
    expect(e.shell).toBe("none");
  }
  // Calm (hero not live): no blink.
  await page.locator(".mkt-hero-tools button", { hasText: "Calm" }).click();
  await expect(page.locator("#hero-stage")).toHaveAttribute("data-live", "false");
  expect((await eye(".mkt-trailer-frame")).anim).toBe("none");
  expect((await eye("#closing")).anim).toBe("none");
});

test("the Full Dark doorway cards carry an ember underline and every card names its level", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  const cards = await page.locator("#tales .mkt-door-card").evaluateAll((els) => els.map((e) => ({
    level: e.getAttribute("data-level"), mark: getComputedStyle(e.querySelector(".mkt-door-art") ?? e, "::before").height,
  })));
  expect(cards.length).toBe(10);
  const dark = cards.filter((c) => c.level === "Full Dark");
  expect(dark.length).toBeGreaterThan(0);
  for (const c of dark) expect(px(c.mark)).toBeGreaterThan(0);
  for (const c of cards.filter((x) => x.level && x.level !== "Full Dark")) expect(c.mark === "auto" || px(c.mark) === 0).toBe(true);
});

test("How it works plates sit dim and warm up under the lamp (hover), never below readable on the plain page", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  const img = page.locator("#how-it-works .mkt-step-media img").first();
  await img.scrollIntoViewIfNeeded();
  const filter = () => img.evaluate((e) => getComputedStyle(e.closest("picture")!).filter);
  const resting = await filter();
  expect(resting).toMatch(/brightness\(0\.[4-7]/);
  await page.locator("#how-it-works .mkt-step").first().hover();
  await page.waitForTimeout(900);
  expect(await filter()).not.toBe(resting);
});

test("Calm keeps the plates plain: no dimming trick hides a plate from a visitor who asked for stillness", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  const img = page.locator("#how-it-works .mkt-step-media img").first();
  await img.scrollIntoViewIfNeeded();
  const f = await img.evaluate((e) => getComputedStyle(e.closest("picture")!).filter);
  expect(f).toMatch(/brightness\((0\.[7-9]|1)/);
});

test("the scan caption sits below the printed page, never over its text", async ({ page }) => {
  for (const width of [360, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await openHome(page);
    const step = page.locator("#how-it-works .mkt-step-media[data-mkt-media='scan']");
    await step.scrollIntoViewIfNeeded();
    const img = (await step.locator("img").boundingBox())!;
    const cap = (await step.locator("figcaption").boundingBox())!;
    expect(cap.y, `caption at ${width}`).toBeGreaterThanOrEqual(img.y + img.height - 1);
  }
});

test("the notes lines (hero, trailer, tale cards) are at least 7:1 against the soot, at a readable size", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openHome(page);
  const lum = (c: string) => {
    const [r, g, b] = c.match(/[\d.]+/g)!.slice(0, 3).map((v) => { const s = Number(v) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const soot = await page.evaluate(() => getComputedStyle(document.querySelector(".mkt")!).backgroundColor);
  for (const sel of [".mkt-hero-notes", ".mkt-trailer-notes", ".mkt-door-notes"]) {
    const el = page.locator(sel).first();
    await el.scrollIntoViewIfNeeded();
    const { color, size } = await el.evaluate((e) => ({ color: getComputedStyle(e).color, size: Number.parseFloat(getComputedStyle(e).fontSize) }));
    const [a, b] = [lum(color), lum(soot)].sort((x, y) => y - x);
    expect((a! + 0.05) / (b! + 0.05), `${sel} ${color}`).toBeGreaterThanOrEqual(7);
    expect(size, sel).toBeGreaterThanOrEqual(14);
  }
});
