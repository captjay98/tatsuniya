// LIB 4.5 (LIB-R8.1, LIB-P20): the engine follows the lazy plan for clips. No clip is requested before the reader's first
// gesture, even when a beat with a clip is shown by code; after a real tap the clip for that beat is fetched.
import { test, expect, type Page } from "@playwright/test";
import { openReader } from "./reader-helpers";

const PNG_1x1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

async function serveClip(page: Page) {
  const hits = { clip: 0 };
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const tale = await res.json();
    tale.scenes.lair.clips = [{ src: "./art/test-clip.webm", poster: "./art/test-clip-poster.png", bytes: 4096, durationSec: 4, loop: true, maskedByLamp: true, beat: 4 }];
    await route.fulfill({ response: res, json: tale });
  });
  await page.route("**/art/test-clip.webm", (route) => { hits.clip++; return route.fulfill({ status: 200, contentType: "video/webm", body: Buffer.alloc(64) }); });
  await page.route("**/art/test-clip-poster.png", (route) => route.fulfill({ status: 200, contentType: "image/png", body: PNG_1x1 }));
  return hits;
}

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

test("a beat with a clip, reached before any gesture, requests no clip; the first tap then loads it", async ({ page }) => {
  const hits = await serveClip(page);
  await openReader(page, { pass: false });
  // Code-driven step (no pointer or key event), so no gesture has been seen.
  await page.evaluate(() => document.querySelectorAll<HTMLElement>(".step-dot")[3]?.click());
  await page.waitForTimeout(800);
  expect(hits.clip, "no clip request before the first gesture").toBe(0);
  await page.mouse.click(5, 5); // a real pointerdown
  await expect.poll(() => hits.clip, { timeout: 5000 }).toBeGreaterThan(0);
});
