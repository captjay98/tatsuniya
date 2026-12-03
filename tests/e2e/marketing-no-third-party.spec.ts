// MKT 7.3 (MKT-R12.5, MKT-R15.5; MKT-P26). On the BUILT site, no marketing route requests another origin or loads a tracker,
// an analytics tag, a script or a font from outside. Serves dist/client itself (the other specs use `vite dev`, which is not the
// built output); a missing build fails loudly (TE-5). Every non-local request is aborted and counted, so a leak cannot reach the network.
// A control page that does embed a third-party script proves the detector can fail.
import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AddressInfo } from "node:net";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const DIST = process.env.TATSU_DIST_SNAPSHOT ?? path.join(ROOT, "dist/client"); // TE-7: the pre-run copy (tests/e2e/global-setup.ts)
const TYPES: Record<string, string> = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".webp": "image/webp", ".avif": "image/avif", ".jpg": "image/jpeg", ".woff2": "font/woff2", ".svg": "image/svg+xml", ".webmanifest": "application/manifest+json" };
const CONTROL = "/__control.html";
const TRACKERS = /google-analytics|googletagmanager|gtag\(|plausible|fathom|segment\.|mixpanel|hotjar|sentry|facebook\.net|doubleclick|fonts\.googleapis|fonts\.gstatic|cdn\.|unpkg|jsdelivr|cloudflareinsights|clarity\.ms/i;

let server: http.Server;
let origin = "";

/** Every built page that is a marketing route (not the client-only reader), as URL paths. */
function builtRoutes(): string[] {
  const out: string[] = [];
  const walk = (rel: string) => {
    for (const d of fs.readdirSync(path.join(DIST, rel), { withFileTypes: true })) {
      if (d.isDirectory()) walk(`${rel}/${d.name}`);
      else if (d.name === "index.html") out.push(rel || "/");
    }
  };
  walk("");
  return [...out.filter((r) => !/\/read$/.test(r)), "/offline.html"].sort();
}

test.beforeAll(async () => {
  if (!fs.existsSync(path.join(DIST, "index.html"))) throw new Error("dist/client/index.html is missing: run `npm run build` first");
  server = http.createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? "/").split("?")[0]!);
    if (url === CONTROL) { res.setHeader("content-type", "text/html"); res.end('<!doctype html><title>c</title><script src="https://tracker.example.invalid/t.js"></script><h1>c</h1>'); return; }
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

/** Opens a path, scrolls, waits for idle and gives a first input; returns every request that left the origin. */
async function leaks(page: Page, p: string): Promise<{ foreign: string[]; total: number }> {
  const foreign: string[] = [];
  let total = 0;
  await page.route("**/*", (route) => {
    const u = route.request().url();
    total++;
    if (u.startsWith(origin) || u.startsWith("data:") || u.startsWith("blob:")) return route.continue();
    foreign.push(u);
    return route.abort();
  });
  await page.goto(`${origin}${p}`, { waitUntil: "load" });
  await page.waitForTimeout(600); // the hero and trailer chunks load on idle or near view
  await page.mouse.move(40, 40);
  await page.keyboard.press("Tab");
  await page.mouse.wheel(0, 2400);
  await page.waitForTimeout(400);
  return { foreign, total };
}

test("the detector fails on a page that loads a third-party script (control)", async ({ page }) => {
  const r = await leaks(page, CONTROL);
  expect(r.foreign).toEqual(["https://tracker.example.invalid/t.js"]);
});

test("the built site has marketing routes to check", () => {
  const routes = builtRoutes();
  for (const must of ["/", "/faq", "/pricing", "/how-its-made", "/sources", "/shelf", "/judges", "/offline.html"]) expect(routes).toContain(must);
  expect(routes.some((r) => r.startsWith("/tales/"))).toBe(true);
});

for (const viewport of [{ width: 360, height: 800 }, { width: 1440, height: 900 }]) {
  test.describe(`at ${viewport.width}x${viewport.height}`, () => {
    test.use({ viewport });
    for (const route of fs.existsSync(path.join(DIST, "index.html")) ? builtRoutes() : []) {
      test(`${route} makes no request to another origin`, async ({ page }) => {
        const r = await leaks(page, route);
        expect(r.foreign, `foreign requests from ${route}`).toEqual([]);
        expect(r.total).toBeGreaterThan(0);
      });
    }
  });
}

test("no built marketing page names a tracker, analytics tag or outside script, stylesheet or font", () => {
  for (const r of builtRoutes()) {
    const f = path.join(DIST, r === "/" ? "" : r, r.endsWith(".html") ? "" : "index.html");
    const html = fs.readFileSync(f, "utf8");
    const origin = (JSON.parse(fs.readFileSync(path.join(ROOT, "config/marketing.json"), "utf8")) as { origin: string }).origin;
    // A rel=canonical link to the page's own configured origin is metadata, not a fetched resource. Nothing else is exempt.
    const own = new RegExp(`<link\\b[^>]*\\brel="canonical"[^>]*\\bhref="${origin.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}[^"]*"`, "g");
    const refs = [...html.replace(own, "").matchAll(/<(?:script|link|img|source|iframe)\b[^>]*?\b(?:src|href|srcset)="(https?:)?\/\/([^"]+)"/g)].map((m) => m[2]);
    const external = refs.filter((u) => !/^(?:127\.0\.0\.1|localhost)/.test(u!));
    expect(external, `${r}: external script, style, image or font references`).toEqual([]);
    expect(TRACKERS.test(html), `${r} names a tracker`).toBe(false);
  }
});
