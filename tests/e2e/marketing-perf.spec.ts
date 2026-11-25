// MKT 7.5 (MKT-R13.3; MKT-P28). Lab measurement of the built, prerendered site at 390x844: Largest Contentful Paint, Cumulative
// Layout Shift and the longest task, with mid-tier mobile throttling (CPU 4x slower; network 1.6 Mbps down, 750 Kbps up, 150 ms
// round trip: the Lighthouse "simulated slow 4G" numbers, not the DevTools "Slow 4G" preset of about 562 ms and 0.9 x 1.6 Mbps).
// Each route is loaded three times in a fresh context; the median LCP, the worst CLS
// and the longest task are written to docs/evidence/ui/marketing-perf.md and compared with config/marketing.json.
// Not measured here (stated in the file): a real phone, the Workers edge, the _headers cache rules (the static server sends none),
// and the service worker (blocked, so every load is cold).
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";
import { serveDist } from "./helpers/static-dist";
import { marketingRoutes } from "./helpers/marketing-routes";

const cfg = JSON.parse(fs.readFileSync("config/marketing.json", "utf8")) as { budgets: { lcpMs: number; cls: number; longTaskMs: number } };
const RUNS = 3;
const OUT = path.resolve("docs/evidence/ui/marketing-perf.md");
const routes = marketingRoutes().built.filter((u) => u !== "/offline.html" && u !== "/tales" && (!u.startsWith("/tales/") || u === "/tales/auta-dodo")); // one tale page is timed (cost); the others are checked by the a11y and no-JS specs

interface Sample { lcp: number; cls: number; longest: number }
const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;

let site: Awaited<ReturnType<typeof serveDist>>;
test.beforeAll(async () => { site = await serveDist(); });
test.afterAll(async () => { await site?.close(); });

test.use({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
test.setTimeout(600_000);

test("LCP, CLS and the longest task of every built marketing route are within the configured targets, and the numbers are recorded", async ({ browser }) => {
  test.skip(browser.browserType().name() !== "chromium", "the lab profile uses the Chrome DevTools protocol");
  const results: { route: string; lcp: number; cls: number; longest: number; runs: Sample[] }[] = [];
  for (const route of routes) {
    const runs: Sample[] = [];
    for (let i = 0; i < RUNS; i++) {
      const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, serviceWorkers: "block" });
      const page = await ctx.newPage();
      const cdp = await ctx.newCDPSession(page);
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      await page.addInitScript(() => {
        const w = window as any;
        w.__m = { lcp: 0, cls: 0, longest: 0 };
        new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__m.lcp = e.startTime; }).observe({ type: "largest-contentful-paint", buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries() as any[]) if (!e.hadRecentInput) w.__m.cls += e.value; }).observe({ type: "layout-shift", buffered: true });
        new PerformanceObserver((l) => { for (const e of l.getEntries()) w.__m.longest = Math.max(w.__m.longest, e.duration); }).observe({ type: "longtask", buffered: true });
      });
      await page.goto(site.url + route, { waitUntil: "load" });
      await page.waitForTimeout(2500); // settle: hydration, lazy chunks, late shifts
      const m = (await page.evaluate(() => (window as any).__m)) as Sample;
      runs.push(m);
      await ctx.close();
    }
    results.push({ route, lcp: median(runs.map((r) => r.lcp)), cls: Math.max(...runs.map((r) => r.cls)), longest: Math.max(...runs.map((r) => r.longest)), runs });
  }

  const b = cfg.budgets;
  const ok = (r: (typeof results)[number]) => r.lcp <= b.lcpMs && r.cls <= b.cls && r.longest <= b.longTaskMs;
  const f = (n: number, d = 0) => n.toFixed(d);
  const lines = [
    "# Marketing performance (MKT 7.5, MKT-R13.3, MKT-P28)",
    "",
    `Measured by \`tests/e2e/marketing-perf.spec.ts\`, ${new Date().toISOString().slice(0, 16)}Z, Chromium ${"headless"}, on the built site (\`dist/client\`) served as plain files.`,
    "",
    "Profile: viewport 390x844, device scale 3, CPU throttled 4x, network 1.6 Mbps down / 750 Kbps up / 150 ms round trip, text gzip-compressed as Cloudflare does, service worker blocked (every load cold), " +
      `${RUNS} loads per route in fresh contexts. LCP is the median; CLS and the longest task are the worst of the ${RUNS}. "Longest task" is the longest main-thread task seen in the load plus a 2.5 s settle, not only before first input (no input is sent), so it is stricter than MKT-R13.3. Chromium reports only tasks over 50 ms, so 0 means no task over 50 ms was seen.`,
    "",
    `Targets (config/marketing.json): LCP <= ${b.lcpMs} ms, CLS <= ${b.cls}, longest task <= ${b.longTaskMs} ms.`,
    "",
    "| Route | LCP ms (median) | CLS (worst) | Longest task ms (worst) | Within targets |",
    "|---|---|---|---|---|",
    ...results.map((r) => `| ${r.route} | ${f(r.lcp)} | ${f(r.cls, 4)} | ${f(r.longest)} | ${ok(r) ? "yes" : "NO"} |`),
    "",
    "Not measured: a real phone, the Cloudflare edge, the `_headers` cache rules (the local server sends none, so repeat visits are not shown), the service worker, Lighthouse scoring. Throttling is a CPU rate of 4x plus the Lighthouse simulated-4G network numbers (150 ms latency, 1.6 Mbps), not the DevTools Slow-4G preset (about 562 ms, 0.9 x 1.6 Mbps); it approximates a mid-tier phone and is not a device. /tales and /offline.html are not measured.",
    "",
  ];
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.writeFileSync(OUT, lines.join("\n"));

  const failing = results.filter((r) => !ok(r)).map((r) => `${r.route}: LCP ${f(r.lcp)} ms, CLS ${f(r.cls, 4)}, longest task ${f(r.longest)} ms`);
  expect(failing, "routes over a configured target").toEqual([]);
});
