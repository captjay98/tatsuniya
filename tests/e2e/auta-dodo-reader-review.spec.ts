// Visual review "auta-dodo-reader" (docs/evidence/visual/ui-auta-dodo-reader-verdict.md, 24 Nov 2026): V-1, V-2, V-3,
// V-5, V-5b, V-6, V-8 and V-10, each as a browser check.
import { test, expect, type Page } from "@playwright/test";
import { openReader, setFright, useDemoFixture, watch } from "./reader-helpers";
import { HAS_READER, SHELF_ENTRIES } from "../../src/lib/shelf-data";

const box = async (page: Page, sel: string) => {
  const b = await page.locator(sel).first().boundingBox();
  if (!b) throw new Error(`${sel} has no box`);
  return b;
};
const overlap = (a: { x: number; y: number; width: number; height: number }, b: { x: number; y: number; width: number; height: number }) =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;

test.describe("V-1: the reader loads the compiled tale", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  test("16 beats from /data/tales/auta-dodo.json, Seven Stones on beat 8, no request for the mock demo", async ({ page, baseURL }) => {
    const problems = watch(page, baseURL);
    const urls: string[] = [];
    page.on("request", (r) => urls.push(new URL(r.url()).pathname));
    await openReader(page);
    expect(urls).toContain("/data/tales/auta-dodo.json");
    expect(urls).not.toContain("/demo/auta-dodo.json");
    await expect(page.locator("#beat-counter")).toContainText("/ 16");
    for (let i = 1; i < 8; i++) await page.locator("#btn-next").click();
    await expect(page.locator("#beat-counter")).toContainText("8 / 16");
    await expect(page.locator("#stones-bar")).toBeVisible();
    expect(problems).toEqual([]);
  });
});

test.describe("V-2, V-5: the content notice at 360x800", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  test("names the compiled tale's notes and leaves the plate most of the height", async ({ page }) => {
    await openReader(page, { notice: false });
    const notice = page.locator("#content-notice");
    await expect(notice).toBeVisible();
    await expect(notice).toContainText("killing, eating people, slavery, beating, marriage/wives, death");
    const b = await box(page, "#content-notice");
    // READ-R19.1: the card is a strip, not a panel over the plate.
    expect(b.height).toBeLessThanOrEqual(800 * 0.2);
    const ok = await box(page, "#btn-content-notice-ok");
    expect(ok.height).toBeGreaterThanOrEqual(44);
  });
});

test.describe("V-3: the content notice at 1440x900", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("does not cover the kicker, the draft chip or the Hausa line", async ({ page }) => {
    await openReader(page, { notice: false });
    await expect(page.locator("#content-notice")).toBeVisible();
    const n = await box(page, "#content-notice");
    for (const sel of ["#story-kicker", "#sub-boko-wrap", ".draft-badge"]) {
      if (!(await page.locator(sel).first().isVisible())) continue;
      expect(overlap(n, await box(page, sel)), `${sel} is under the notice`).toBe(false);
    }
  });
});

test.describe("V-5b: the hooked letter in the level label", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  test("the chip says sauƙi and the ƙ comes from the self-hosted Gentium Plus", async ({ page }) => {
    await openReader(page);
    await setFright(page, "gentle");
    await expect(page.locator("#mode-chip")).toHaveText("Gentle (sauƙi)");
    const loaded = await page.evaluate(async () => {
      await document.fonts.ready;
      const el = document.getElementById("mode-chip")!;
      const fam = getComputedStyle(el).fontFamily;
      const btn = document.querySelector<HTMLElement>('#settings-dialog [data-set-fright="gentle"]')!;
      const btnFam = getComputedStyle(btn).fontFamily;
      const ok = await document.fonts.load('12px "Gentium Plus"', "ƙ");
      return { fam, btnFam, faces: ok.map((f) => f.status) };
    });
    expect(loaded.fam.split(",")[0]).toContain("Gentium Plus");
    expect(loaded.btnFam.split(",")[0]).toContain("Gentium Plus");
    expect(loaded.faces).toContain("loaded");
  });
});

test.describe("V-8: the hikima card on a phone", () => {
  test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });
  test("is never cut mid-line", async ({ page }) => {
    await useDemoFixture(page);
    await openReader(page);
    await setFright(page, "gentle");
    for (let i = 1; i < 6; i++) await page.locator("#btn-next").click();
    const card = page.locator("#hikima-card");
    await expect(card).toBeVisible();
    const fits = await card.evaluate((el) => el.scrollHeight <= el.clientHeight + 1);
    expect(fits).toBe(true);
    const c = await box(page, "#hikima-card");
    const bar = await box(page, "#player-bar");
    expect(c.y + c.height).toBeLessThanOrEqual(bar.y + 0.5);
  });
});

test.describe("V-6: the tale landing (screens.md S2)", () => {
  for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
    test(`header, padding, told-in-the-dark notice, level meaning, audio badge, archive link at ${vp.width}`, async ({ page }) => {
      await page.setViewportSize(vp);
      await page.goto("/tales/auta-dodo");
      await expect(page.locator(".shelf-night .mkt-eyes")).toBeVisible(); // 29 Nov: the night head replaced the brand bar
      const h1 = await box(page, "h1");
      expect(h1.x).toBeGreaterThanOrEqual(16);
      await expect(page.locator("[data-dark-notice]")).toHaveCount(0); // 29 Nov owner cut
      await expect(page.locator(".shelf-badges [data-content-notes]")).toContainText("Content notes: killing");
      await expect(page.locator("[data-fright-badge]")).toContainText("Full Dark");
      const expectedBadge = SHELF_ENTRIES.find((e) => e.slug === "auta-dodo")!.audioBadge;
      await expect(page.locator("[data-audio-badge]")).toHaveText(expectedBadge);
      await expect(page.locator('a[href^="https://archive.org/"]').first()).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    });
  }
});

test.describe("V-10: the shelf", () => {
  test.use({ viewport: { width: 360, height: 800 } });
  test("Settings and (saiti) are spaced; an unbuilt tale claims no audio state", async ({ page }) => {
    await page.goto("/shelf");
    await expect(page.locator(".shelf[data-ready=true]")).toBeAttached();
    const txt = await page.locator(".shelf-head #btn-settings").evaluate((el) => (el as HTMLElement).innerText);
    // The head sets this label in capitals with CSS, and innerText returns the rendered case; the words and the space are what this checks.
    expect(txt.replace(/\s+/g, " ").trim().toLowerCase()).toBe("settings (saiti)");
    const gap = await page.locator(".shelf-head #btn-settings").evaluate((el) => {
      const span = el.querySelector("span")!.getBoundingClientRect();
      const r = document.createRange();
      r.selectNodeContents(el.firstChild!);
      return span.left - r.getBoundingClientRect().right;
    });
    expect(gap).toBeGreaterThanOrEqual(2);
    // Derived from the shelf reader gate (PR-9): a tale with no reader claims no audio state; one with a reader shows its badge.
    const unbuilt = SHELF_ENTRIES.filter((e) => !HAS_READER.has(e.slug));
    expect(unbuilt.length).toBeGreaterThan(0);
    for (const e of unbuilt) await expect(page.locator(`[data-tale='${e.slug}'] [data-audio-badge]`)).toHaveCount(0);
    for (const e of SHELF_ENTRIES.filter((x) => HAS_READER.has(x.slug))) await expect(page.locator(`[data-tale='${e.slug}'] [data-audio-badge]`)).toHaveCount(1);
  });
});
