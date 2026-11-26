// DEPLOY 5.5 (DEPLOY-R10.5, DEPLOY-P20), the LOCAL half: the heaviest launch tale (largest pack in index.json) on the production
// build under `vite preview`. Phase 1: its pack downloads to ready with no console error and no failed or off-origin request.
// Phase 2: a beat with a clip plays the clip. The deployed-URL half stays for S10 (scripts/smoke-url.mjs, docs/deploy-log.md).
// Honest labels: no shipped tale carries a clip yet, so phase 2 injects a test clip (made here with ffmpeg, black, 1 s) into the
// tale JSON by route; it proves the engine plays a clip on this tale's scene, not that a clip ships. The named path in tasks.md is
// tests/e2e/heavy-tale-zero-errors.spec.ts; it lives here because the pack needs the stamped worker (docs/spec-issues.md).
import { test, expect, type Page, type BrowserContext } from "@playwright/test";
import { spawnSync } from "node:child_process";
import { readFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { layersFrozen } from "../../src/stage/layers.js";

const index = JSON.parse(readFileSync("public/data/tales/index.json", "utf8")) as { tales: { id: string; packBytes: number }[] };
const HEAVY = [...index.tales].sort((a, b) => b.packBytes - a.packBytes)[0]!.id; // derived, never a hard-coded slug (PR-9)
// Phase 2 needs a tale that may play a clip: a still tale (baby-witch-town, FRIGHT-R6.1) only ever shows a poster, so it is
// skipped by the engine's own rule, not by a slug here.
const CLIP_TALE = [...index.tales]
  .sort((a, b) => b.packBytes - a.packBytes)
  .find((t) => !layersFrozen({ reducedMotion: false, fright: "night", taleId: t.id }))!.id;

function watch(page: Page, origin: string) {
  const bad: string[] = [];
  page.on("console", (m) => { if (m.type() === "error") bad.push(`console: ${m.text()}`); });
  page.on("pageerror", (e) => bad.push(`pageerror: ${e.message}`));
  page.on("requestfailed", (r) => bad.push(`failed: ${r.url()} ${r.failure()?.errorText ?? ""}`));
  page.on("response", (r) => { if (r.status() >= 400) bad.push(`HTTP ${r.status()}: ${r.url()}`); });
  page.on("request", (r) => {
    const u = r.url();
    if (!u.startsWith("data:") && !u.startsWith("blob:") && new URL(u).origin !== origin) bad.push(`off-origin: ${u}`);
  });
  return bad;
}

test.describe("heavy tale, production build", () => {
  test.use({ viewport: { width: 360, height: 800 } });

  test("phase 1: the pack downloads to ready with no error, no failed and no external request", async ({ page, baseURL }) => {
    test.setTimeout(180_000);
    const bad = watch(page, new URL(baseURL!).origin);
    await page.goto(`/tales/${HEAVY}`);
    await expect.poll(() => page.evaluate(async () => {
      const shell = (await caches.keys()).find((n) => n.startsWith("tatsuniya-shell-v"));
      return shell ? (await (await caches.open(shell)).keys()).length : 0;
    }), { timeout: 30_000 }).toBeGreaterThan(10);
    await page.locator("[data-pack-action=download]").click();
    await expect(page.locator("[data-pack-state=ready]")).toBeVisible({ timeout: 120_000 });
    expect(bad).toEqual([]);
  });

  test.describe("phase 2", () => {
    test.use({ serviceWorkers: "block" }); // a worker would answer the routed requests below itself

    test("a clip on the heavy tale's scene plays, with no error, failed or external request", async ({ page, baseURL }) => {
      test.setTimeout(120_000);
      const dir = mkdtempSync(join(tmpdir(), "tatsuniya-clip-"));
      const webm = join(dir, "c.webm");
      const png = join(dir, "p.png");
      const a = spawnSync("ffmpeg", ["-y", "-f", "lavfi", "-i", "color=c=black:s=64x36:d=1:r=10", "-c:v", "libvpx-vp9", "-b:v", "20k", webm], { encoding: "utf8" });
      const b = spawnSync("ffmpeg", ["-y", "-f", "lavfi", "-i", "color=c=black:s=64x36", "-frames:v", "1", png], { encoding: "utf8" });
      expect(a.status, `ffmpeg webm: ${a.stderr.slice(-200)}`).toBe(0);
      expect(b.status, `ffmpeg png: ${b.stderr.slice(-200)}`).toBe(0);
      const webmBytes = readFileSync(webm);

      const bad = watch(page, new URL(baseURL!).origin);
      await page.route(`**/data/tales/${CLIP_TALE}.json`, async (route) => {
        const res = await route.fetch();
        const tale = await res.json();
        const beat = tale.beats[1];
        tale.scenes[beat.sceneId].clips = [{ src: "./art/test-heavy-clip.webm", poster: "./art/test-heavy-clip.png", bytes: webmBytes.length, durationSec: 1, loop: true, maskedByLamp: true, beat: beat.n }];
        await route.fulfill({ response: res, json: tale });
      });
      await page.route("**/art/test-heavy-clip.webm", (r) => r.fulfill({ status: 200, contentType: "video/webm", body: webmBytes }));
      await page.route("**/art/test-heavy-clip.png", (r) => r.fulfill({ status: 200, contentType: "image/png", body: readFileSync(png) }));

      await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
      await page.goto(`/tales/${CLIP_TALE}/read`);
      await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
      await page.locator("#gate-skip").click(); // a real tap: the first gesture
      if (await page.locator("#content-notice").isVisible()) await page.locator("#btn-content-notice-ok").click();
      await page.locator("#btn-next").click();
      await expect(page.locator("#beat-counter")).toContainText("2 /");

      const video = page.locator(".clip-layer video");
      await expect(video).toBeAttached({ timeout: 15_000 });
      await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.readyState >= 2 && v.currentTime > 0), { timeout: 15_000 }).toBe(true);
      expect(bad).toEqual([]);
    });
  });
});

void (null as unknown as BrowserContext);
