// MKT 6.3 (MKT-R5.1 to R5.5, R17.3, R17.4; MKT-P16, MKT-P38). /tales and /tales/:slug in a real browser.
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import { checkHtml } from "../../src/content/marketing/lib/label-guard";

const tale = JSON.parse(fs.readFileSync("public/data/tales/auta-dodo.json", "utf8"));

test.describe("a tale with text", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("the content notes come before the plate; the plate, the first beat and the labels show; nothing plays", async ({ page }) => {
    const audio: string[] = [];
    page.on("request", (r) => { if (/\.(opus|mp3|ogg|m4a|wav)(\?|$)/.test(r.url())) audio.push(r.url()); });
    await page.goto("/tales/auta-dodo");
    const notes = page.locator("[data-content-notes]").first();
    const plate = page.locator('[data-tale-preview] [data-mkt-media="plate"]');
    await expect(notes).toBeVisible();
    await expect(plate).toBeVisible();
    const [ny, py] = [(await notes.boundingBox())!.y, (await plate.boundingBox())!.y];
    expect(ny).toBeLessThan(py);
    await expect(plate).toHaveAttribute("data-mkt-label", "AI-assisted art");
    await expect(page.locator("[data-tale-preview] [lang=ha]")).toHaveText(tale.beats[0].ha);
    await expect(page.locator("[data-tale-preview]")).toContainText("Modern Boko draft");
    await expect(page.locator("[data-tale-preview] .mkt-preview-en")).toContainText(tale.beats[0].en.slice(0, 40));
    // spoiler-free: the second beat's English is nowhere on the page
    expect(await page.locator("body").innerText()).not.toContain(tale.beats[1].en.slice(0, 50));
    expect(await page.locator("audio, video").count()).toBe(0);
    expect(audio).toEqual([]);
  });

  test("the page passes the label guard and does not scroll sideways", async ({ page }) => {
    await page.goto("/tales/auta-dodo");
    expect(checkHtml(await page.content(), { catalogueHausa: tale.beats.map((b: { ha: string }) => b.ha) })).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth)).toBe(false);
  });

  test("Read is the filled action, and the content notes sit in the badge row (29 Nov owner cut: no dark sentence on the tale page)", async ({ page }) => {
    await page.goto("/tales/auta-dodo");
    await expect(page.locator("a.shelf-read.is-primary")).toHaveText("Read");
    await expect(page.locator("[data-dark-sentence]")).toHaveCount(0);
    await expect(page.locator(".shelf-badges [data-content-notes]")).toContainText("Content notes:");
  });
});

// baby-witch-town is compiled (all seven launch tales are): it is a readable tale, not Coming.
test("baby-witch-town is readable and shows its content notes before Read", async ({ page }) => {
  await page.goto("/tales/baby-witch-town");
  await expect(page.locator(".shelf-badges [data-content-notes]")).toContainText("Content notes:");
  await expect(page.locator("[data-coming]")).toHaveCount(0);
  await expect(page.locator("a.shelf-read.is-primary")).toHaveText("Read");
});

// The Coming tale is derived: the first catalogue stretch tale with no compiled file in public/data/tales.
const STRETCH_SLUGS = ["goat-hyena", "gizo-hyena-cubs", "gizo-lion"];
const COMING = STRETCH_SLUGS.filter((s) => !fs.existsSync(`public/data/tales/${s}.json`));

test("a stretch tale is Coming with the waitlist link", async ({ page }) => {
  expect(COMING.length).toBeGreaterThan(0);
  await page.goto(`/tales/${COMING[0]}`);
  await expect(page.locator("[data-coming]")).toContainText("Coming");
  await expect(page.locator('a[href="/pricing#night"]')).toBeVisible();
});

test("an unknown slug answers with the not-found page and a way back", async ({ page }) => {
  const res = await page.goto("/tales/no-such-tale");
  expect(res?.status()).toBe(404);
  await expect(page.locator("h1")).toHaveText("Tale not found");
  await expect(page.locator('a[href="/shelf"]').first()).toBeVisible();
});

test.describe("/tales", () => {
  test("with JavaScript it moves on to the shelf", async ({ page }) => {
    await page.goto("/tales");
    await page.waitForURL("**/shelf");
    expect(new URL(page.url()).pathname).toMatch(/^\/shelf\/?$/);
  });
  test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });
    test("it is a plain list of ten tales, seven launch and three Coming", async ({ page }) => {
      await page.goto("/tales");
      expect(await page.locator("main a[href^='/tales/']").count()).toBe(10);
      await expect(page.locator("main")).toContainText("Seven tales, with more to come");
      await expect(page.locator("main h2")).toHaveText("Coming");
    });
  });
});
