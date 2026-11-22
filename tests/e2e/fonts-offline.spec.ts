// READ 2.3 (READ-R2.1, READ-R2.2, READ-P3): the self-hosted woff2 files carry the eight hooked letters, the reader
// renders them in Gentium Plus, and no request leaves the origin.
import { test, expect } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

const HOOKED = ["ɓ", "ɗ", "ƙ", "ƴ", "Ɓ", "Ɗ", "Ƙ", "Ƴ"];
void HOOKED;

// Glyph presence is proved by reading each file's cmap in node (scripts/tests/font-glyphs.test.mjs); a canvas width
// probe was tried and could not tell a missing glyph from a present one, so it is not used as evidence here.
test("the reader loads its fonts from /fonts/ only, renders hooked letters in Gentium Plus, and nothing leaves the origin", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  const fontRequests: string[] = [];
  page.on("request", (r) => { if (r.resourceType() === "font") fontRequests.push(new URL(r.url()).pathname); });
  await page.setViewportSize({ width: 360, height: 800 });
  await openReader(page);
  await page.evaluate(() => document.fonts.ready);
  expect(fontRequests.length).toBeGreaterThan(0);
  for (const p of fontRequests) expect(p).toMatch(/^\/fonts\/[a-z0-9-]+\.woff2$/);
  // document.fonts.check() is true for a family that does not exist, so assert the latin-ext face really loaded (SF-3).
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.status === "loaded").map((f) => `${f.family}|${f.weight}|${f.style}|${f.unicodeRange}`));
  expect(loaded.some((f) => /Gentium Plus/.test(f) && /U\+0?100-2BA/.test(f))).toBe(true);
  // READ-R2.1: font-src 'self' (BL-1). A fonts-only policy in the head, so any host enforces it.
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute("content");
  expect(csp).toMatch(/font-src 'self'/);
  const family = await page.locator("#sub-boko").evaluate((el) => getComputedStyle(el).fontFamily);
  expect(family).toMatch(/Gentium Plus/);
  await page.waitForLoadState("networkidle");
  expect(problems).toEqual([]);
});
