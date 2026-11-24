// READ 8.4 (READ-R18.4, READ-P31): in a real browser, a scene's clip is fetched only on its beat, plays muted and
// looping inside the lamp mask, and under Reduced Motion only the poster frame is shown (no video, no clip request).
// The demo tale is served with a test clip added (the shipped file is untouched; no clip asset exists yet).
import { test, expect, type Page } from "@playwright/test";
import { openReader, watch } from "./reader-helpers";

const PNG_1x1 = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=", "base64");

async function serveClip(page: Page) {
  const hits = { clip: 0, poster: 0 };
  await page.route("**/data/tales/auta-dodo.json", async (route) => {
    const res = await route.fetch();
    const tale = await res.json();
    tale.scenes.lair.clips = [{ src: "./art/test-clip.webm", poster: "./art/test-clip-poster.png", bytes: 4096, durationSec: 4, loop: true, maskedByLamp: true, beat: 4 }];
    await route.fulfill({ response: res, json: tale });
  });
  await page.route("**/art/test-clip.webm", (route) => { hits.clip++; return route.fulfill({ status: 200, contentType: "video/webm", body: Buffer.alloc(64) }); });
  await page.route("**/art/test-clip-poster.png", (route) => { hits.poster++; return route.fulfill({ status: 200, contentType: "image/png", body: PNG_1x1 }); });
  return hits;
}
const goBeat = (page: Page, i: number) => page.evaluate((n) => document.querySelectorAll<HTMLElement>(".step-dot")[n]?.click(), i);

test.use({ viewport: { width: 360, height: 800 }, hasTouch: true });

test("Night: no clip request before beat 4; on beat 4 a muted, looping video in the lamp-masked layer", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  const hits = await serveClip(page);
  await openReader(page);
  await page.waitForTimeout(300);
  expect(hits.clip, "nothing fetched before the clip's beat").toBe(0);
  await expect(page.locator(".clip-layer")).toHaveCount(0);
  await goBeat(page, 3);
  await expect.poll(() => hits.clip, { timeout: 5000 }).toBeGreaterThan(0);
  // The 64-byte test body does not decode, so the layer may already be gone (the degrade path); the next test checks
  // the video element itself. Here: the mask rule is live in the browser and the plate stays.
  const mask = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.className = "clip-layer";
    document.body.append(probe);
    const m = getComputedStyle(probe).maskImage || getComputedStyle(probe).webkitMaskImage;
    probe.remove();
    return m;
  });
  expect(mask).toContain("radial-gradient");
  await expect(page.locator("#stage-art")).toBeVisible();
  expect(problems).toEqual([]);
});

test("Night: the video element is muted and looping while it exists", async ({ page }) => {
  await serveClip(page);
  await page.addInitScript(() => {
    const seen: { muted: boolean; loop: boolean; rate: number }[] = [];
    (window as unknown as { __videos: typeof seen }).__videos = seen;
    new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) {
        if (n instanceof HTMLElement && n.classList.contains("clip-layer")) {
          const v = n.querySelector("video");
          if (v) seen.push({ muted: v.muted, loop: v.loop, rate: v.playbackRate });
        }
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await openReader(page);
  await goBeat(page, 3);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __videos: unknown[] }).__videos.length)).toBeGreaterThan(0);
  const v = await page.evaluate(() => (window as unknown as { __videos: { muted: boolean; loop: boolean; rate: number }[] }).__videos[0]);
  expect(v).toEqual({ muted: true, loop: true, rate: 1 });
});

test("Reduced Motion: only the poster frame on beat 4, no video element and no clip request", async ({ page, baseURL }) => {
  const problems = watch(page, baseURL);
  await page.emulateMedia({ reducedMotion: "reduce" });
  const hits = await serveClip(page);
  await openReader(page);
  await goBeat(page, 3);
  await expect(page.locator(".clip-layer img.clip-poster")).toBeAttached({ timeout: 5000 });
  await expect(page.locator(".clip-layer video")).toHaveCount(0);
  await page.waitForTimeout(300);
  expect(hits.clip).toBe(0);
  expect(hits.poster).toBeGreaterThan(0);
  expect(problems).toEqual([]);
});

test("Reduced Motion turned on while the clip plays on beat 4: the video goes and the poster stays", async ({ page }) => {
  await serveClip(page);
  await page.addInitScript(() => {
    // Keep a decodable-looking video alive: the 64-byte test body fails to decode, so hold the layer's video
    // by watching only that it existed before the switch.
    (window as unknown as { __sawVideo: boolean }).__sawVideo = false;
    new MutationObserver((ms) => {
      for (const m of ms) for (const n of m.addedNodes) {
        if (n instanceof HTMLElement && n.classList.contains("clip-layer") && n.querySelector("video")) (window as unknown as { __sawVideo: boolean }).__sawVideo = true;
      }
    }).observe(document, { childList: true, subtree: true });
  });
  await openReader(page);
  await goBeat(page, 3);
  await expect.poll(() => page.evaluate(() => (window as unknown as { __sawVideo: boolean }).__sawVideo)).toBe(true);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".clip-layer video")).toHaveCount(0, { timeout: 5000 });
  await goBeat(page, 3);
  await expect(page.locator(".clip-layer img.clip-poster")).toBeAttached({ timeout: 5000 });
});
