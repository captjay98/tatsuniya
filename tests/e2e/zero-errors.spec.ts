// DEPLOY 5.1 (DEPLOY-R1.1, DEPLOY-R1.2, DEPLOY-P1): at the three viewports the page asks only its own origin,
// every request succeeds, and the console stays silent. Runs for the built app under `vite preview` (the build is
// made first in beforeAll) and for the baseline mock opened over file://.
import { test, expect, type Page } from "@playwright/test";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { createServer } from "node:net";
import { VIEWPORTS, watch } from "./reader-helpers";

const MOCK = pathToFileURL(resolve("mocks/theater/index.html")).href;

let preview: ChildProcess | undefined;
let previewOrigin = "";

function freePort(): Promise<number> {
  return new Promise((ok, bad) => {
    const s = createServer();
    s.once("error", bad);
    s.listen(0, "127.0.0.1", () => {
      const p = (s.address() as { port: number }).port;
      s.close(() => ok(p));
    });
  });
}

test.beforeAll(async () => {
  test.setTimeout(240_000);
  const build = spawnSync("npx", ["vite", "build"], { encoding: "utf8" });
  if (build.status !== 0) throw new Error(`vite build failed: ${(build.stdout + build.stderr).slice(-600)}`);
  const port = await freePort();
  previewOrigin = `http://127.0.0.1:${port}`;
  preview = spawn("npx", ["vite", "preview", "--host", "127.0.0.1", "--port", String(port), "--strictPort"], { stdio: "ignore" });
  const until = Date.now() + 60_000;
  for (;;) {
    try { if ((await fetch(previewOrigin)).status < 500) break; } catch { /* not up yet */ }
    if (Date.now() > until) throw new Error("vite preview did not start in 60 s");
    await new Promise((r) => setTimeout(r, 300));
  }
});

test.afterAll(() => { preview?.kill("SIGTERM"); });

function watchFailures(page: Page) {
  const failed: string[] = [];
  page.on("requestfailed", (r) => failed.push(`failed: ${r.url()} ${r.failure()?.errorText ?? ""}`));
  page.on("response", (r) => { if (r.status() >= 400) failed.push(`status ${r.status()}: ${r.url()}`); });
  return failed;
}

for (const vp of VIEWPORTS) {
  test(`app under vite preview at ${vp.name}: no external request, no failed request, no console error`, async ({ page }) => {
    const problems = watch(page, previewOrigin);
    const failed = watchFailures(page);
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.clock.setFixedTime(new Date(2026, 10, 22, 22, 0, 0));
    await page.goto(`${previewOrigin}/`);
    await page.waitForLoadState("networkidle");
    await page.goto(`${previewOrigin}/tales/auta-dodo/read`);
    await expect(page.locator("#reader-root[data-status=ready]")).toBeAttached({ timeout: 30_000 });
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
    expect(failed).toEqual([]);
  });

  test(`mock over file:// at ${vp.name}: no external request, no failed request, no console error`, async ({ page }) => {
    const problems: string[] = [];
    const failed = watchFailures(page);
    page.on("console", (m) => { if (m.type() === "error") problems.push(`console error: ${m.text()}`); });
    page.on("pageerror", (e) => problems.push(`pageerror: ${e.message}`));
    page.on("request", (r) => {
      const u = r.url();
      if (!u.startsWith("file:") && !u.startsWith("data:") && !u.startsWith("blob:")) problems.push(`off-origin request: ${u}`);
    });
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto(MOCK);
    await page.waitForLoadState("networkidle");
    expect(problems).toEqual([]);
    expect(failed).toEqual([]);
  });
}
