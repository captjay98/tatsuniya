// Review B-1 of marketing 7.1 to 7.4 (MKT-R13.2; TE-5, TE-6). Measures what a browser really FETCHES, with no input, on the BUILT
// /shelf and on a built tale landing page, against `otherJsGzipBytes`. The static import graph of marketing-budget.mjs leaves out
// chunks that load on mount; this spec does not. It also pins that the schema library (zod) is not among them, and that it does
// arrive when the visitor acts. A missing build fails loudly (never a skip).
import { test, expect } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = process.env.TATSU_DIST_SNAPSHOT ?? path.join(ROOT, "dist/client"); // TE-7: the pre-run copy (tests/e2e/global-setup.ts)
const BUDGET = JSON.parse(fs.readFileSync(path.join(ROOT, "config/marketing.json"), "utf8")).budgets.otherJsGzipBytes as number;
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };

let server: http.Server;
let origin = "";

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) throw new Error("dist/client/index.html is missing: run `npm run build` first");
  server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? "/").split("?")[0]!);
    let file = path.join(DIST, url);
    if (!file.startsWith(DIST)) { res.statusCode = 403; res.end(); return; }
    if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, "index.html");
    if (!fs.existsSync(file)) { res.statusCode = 404; res.end("not found"); return; }
    res.setHeader("content-type", TYPES[path.extname(file)] ?? "application/octet-stream");
    res.end(fs.readFileSync(file));
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  origin = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
test.afterAll(() => { server.close(); });

test.use({ serviceWorkers: "block" });

function record(page: import("@playwright/test").Page) {
  const seen = new Map<string, string>();
  page.on("response", async (r) => {
    if (r.request().resourceType() !== "script") return;
    try { seen.set(r.url(), (await r.body()).toString("utf8")); } catch { /* a cancelled request has no body */ }
  });
  return seen;
}
const withZod = (seen: Map<string, string>) => [...seen].filter(([, b]) => b.includes("invalid_type")).map(([u]) => u.replace(origin, ""));
const gzTotal = (seen: Map<string, string>) => [...seen.values()].reduce((n, b) => n + zlib.gzipSync(Buffer.from(b), { level: 9 }).length, 0);

const PAGES: { path: string; ready: string }[] = [
  { path: "/shelf", ready: ".shelf[data-ready=true]" },
  { path: "/tales/auta-dodo", ready: "h1" },
  // Review S-1 of marketing 7.1 to 7.4: every other built marketing route gets the same fetched-bytes gate (/ has home-js-fetched).
  { path: "/faq", ready: "h1" },
  { path: "/pricing", ready: "h1" },
  { path: "/sources", ready: "h1" },
  { path: "/how-its-made", ready: "h1" },
  { path: "/judges", ready: "h1" },
  { path: "/tales", ready: "h1" },
];

for (const p of PAGES) {
  for (const vp of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
    test(`${p.path} at ${vp.width}x${vp.height}: no schema code before input, and the whole load stays inside otherJsGzipBytes`, async ({ page }) => {
      await page.setViewportSize(vp);
      const seen = record(page);
      await page.goto(origin + p.path, { waitUntil: "networkidle" });
      await expect(page.locator(p.ready)).toBeAttached({ timeout: 15_000 });
      await page.waitForTimeout(800);
      const gz = gzTotal(seen);
      console.log(`${p.path} JS fetched with no input at ${vp.width}x${vp.height}: ${seen.size} files, ${gz} bytes gzipped (budget ${BUDGET})`);
      expect(withZod(seen), "the schema library was fetched with no input").toEqual([]);
      expect(gz).toBeLessThanOrEqual(BUDGET);
    });
  }
}

test("/shelf: the first setting the visitor changes loads the schema library, and the choice is saved", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  const seen = record(page);
  await page.goto(origin + "/shelf", { waitUntil: "networkidle" });
  await expect(page.locator(".shelf[data-ready=true]")).toBeAttached({ timeout: 15_000 });
  expect(withZod(seen)).toEqual([]);
  await page.getByRole("button", { name: /^Late Night/ }).click();
  await expect.poll(() => withZod(seen).length, { timeout: 10_000 }).toBeGreaterThan(0);
  await page.reload({ waitUntil: "networkidle" });
  await expect(page.getByRole("button", { name: /^Late Night/ })).toHaveAttribute("aria-pressed", "true", { timeout: 10_000 });
});
