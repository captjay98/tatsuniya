// MKT 7.4 (MKT-R13.1, MKT-R13.2; MKT-P27). Per built marketing route: JS gzipped, images, HTML, against config/marketing.json.
// Usage: node scripts/marketing-budget.mjs [--dist <dir>] [--root <dir>]     Exit: 0 within budget, 1 over budget or no build, 2 usage or a bad config.
// Every number comes from config/marketing.json (owner-tunable; the home JS figure is owner decision D39). The reader's own budget
// lives in its own script and is not read here. A chunk reached only through a dynamic import() is lazy: it is printed on its own and
// not added (the hero and trailer load on idle or on a visitor's action).
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const STATIC_RE = /(?:\bfrom\s*|\bimport\s*)["'`]\.\/([\w.-]+\.js)["'`]/g;
const DYNAMIC_RE = /\bimport\s*\(\s*["'`]\.\/([\w.-]+\.js)["'`]\s*\)/g;
const KEYS = ["homeJsGzipBytes", "otherJsGzipBytes", "heroPosterBytes", "imageBytes", "homeHtmlBytes"];

/** @returns the budgets of a parsed config/marketing.json; throws on a missing or non-positive number. */
export function loadMarketingBudgets(cfg) {
  const b = cfg?.budgets;
  for (const k of KEYS) if (!b || !Number.isInteger(b[k]) || b[k] <= 0) throw new Error(`config/marketing.json budgets.${k} must be a positive integer`);
  return b;
}

function routeFiles(client, rel = "") {
  const out = [];
  for (const d of fs.readdirSync(path.join(client, rel), { withFileTypes: true })) {
    const r = `${rel}/${d.name}`;
    if (d.isDirectory()) out.push(...routeFiles(client, r));
    else if (d.name === "index.html") out.push(rel || "/");
  }
  return out;
}

const localPath = (u) => {
  const s = u.trim().replace(/^https?:\/\/[^/]+/, "");
  return s.startsWith("/") && !s.startsWith("//") ? s.split(/[?#]/)[0] : null;
};

function imageRefs(html) {
  const refs = new Set();
  for (const m of html.matchAll(/<img\b[^>]*?\bsrc="([^"]+)"/g)) refs.add(m[1]);
  for (const m of html.matchAll(/\bsrcset="([^"]+)"/g)) for (const part of m[1].split(",")) refs.add(part.trim().split(/\s+/)[0]);
  for (const m of html.matchAll(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/g)) refs.add(m[1]);
  return [...refs].map(localPath).filter(Boolean);
}

/** @returns {{ routes: object[], missing: string[] }} one entry per built marketing route (the reader routes `/read` are not marketing). */
export function measureSite(dist, cfg) {
  const client = path.join(dist, "client");
  const assets = path.join(client, "assets");
  const gz = (f) => zlib.gzipSync(fs.readFileSync(path.join(assets, f))).length;
  const names = new Set(fs.existsSync(assets) ? fs.readdirSync(assets).filter((f) => f.endsWith(".js")) : []);
  const src = (f) => fs.readFileSync(path.join(assets, f), "utf8");
  const routes = [];
  for (const route of routeFiles(client).filter((r) => !/\/read$/.test(r)).sort()) {
    const htmlFile = path.join(client, route === "/" ? "" : route, "index.html");
    const html = fs.readFileSync(htmlFile, "utf8");
    const entries = [
      ...[...html.matchAll(/<script[^>]*\bsrc="\/assets\/([\w.-]+\.js)"/g)].map((m) => m[1]),
      ...[...html.matchAll(/<link[^>]*rel="modulepreload"[^>]*href="\/assets\/([\w.-]+\.js)"/g)].map((m) => m[1]),
    ].filter((f) => names.has(f));
    const set = new Set();
    const stack = [...entries];
    while (stack.length) {
      const f = stack.pop();
      if (set.has(f) || !names.has(f)) continue;
      set.add(f);
      for (const m of src(f).replace(DYNAMIC_RE, "").matchAll(STATIC_RE)) stack.push(m[1]);
    }
    const lazySet = new Set();
    const lazyStack = [...set].flatMap((f) => [...src(f).matchAll(DYNAMIC_RE)].map((m) => m[1]));
    while (lazyStack.length) {
      const f = lazyStack.pop();
      if (set.has(f) || lazySet.has(f) || !names.has(f)) continue;
      lazySet.add(f);
      for (const m of src(f).matchAll(STATIC_RE)) lazyStack.push(m[1]);
      for (const m of src(f).matchAll(DYNAMIC_RE)) lazyStack.push(m[1]);
    }
    const jsFiles = [...set].sort();
    const images = imageRefs(html).map((p) => {
      const f = path.join(client, p);
      return { path: p, bytes: fs.existsSync(f) ? fs.statSync(f).size : null, poster: route === "/" && p.startsWith(`/art/${cfg.heroTale}/lair.`) };
    });
    routes.push({
      route,
      jsFiles,
      jsGzip: jsFiles.reduce((n, f) => n + gz(f), 0),
      jsLimit: route === "/" ? cfg.budgets.homeJsGzipBytes : cfg.budgets.otherJsGzipBytes,
      lazy: [...lazySet].sort().map((file) => ({ file, gzip: gz(file) })),
      deferredGzip: [...lazySet].reduce((n, file) => n + gz(file), 0),
      htmlBytes: Buffer.byteLength(html),
      images,
    });
  }
  return { routes };
}

/** @returns {string[]} one line per budget exceeded. */
export function checkSite(m, cfg) {
  const b = cfg.budgets;
  const problems = [];
  for (const r of m.routes) {
    if (r.jsGzip > r.jsLimit) problems.push(`route ${r.route} JS ${r.jsGzip} bytes gzipped, over the limit ${r.jsLimit} (${r.route === "/" ? "homeJsGzipBytes" : "otherJsGzipBytes"})`);
    if (r.route === "/" && r.htmlBytes > b.homeHtmlBytes) problems.push(`home HTML is ${r.htmlBytes} bytes, over the limit ${b.homeHtmlBytes} (homeHtmlBytes)`);
    for (const i of r.images) {
      if (i.bytes === null) { problems.push(`route ${r.route}: image ${i.path} is referenced but not in the build`); continue; }
      if (i.poster && i.bytes > b.heroPosterBytes) problems.push(`route ${r.route}: hero poster ${i.path} is ${i.bytes} bytes, over the limit ${b.heroPosterBytes} (heroPosterBytes)`);
      else if (!i.poster && i.bytes > b.imageBytes) problems.push(`route ${r.route}: image ${i.path} is ${i.bytes} bytes, over the limit ${b.imageBytes} (imageBytes)`);
    }
  }
  return [...new Set(problems)];
}

function main(argv) {
  let root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  let dist = null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--dist" && argv[i + 1]) dist = path.resolve(argv[++i]);
    else if (argv[i] === "--root" && argv[i + 1]) root = path.resolve(argv[++i]);
    else { console.error("usage: node scripts/marketing-budget.mjs [--dist <dir>] [--root <dir>]"); return 2; }
  }
  let cfg;
  try {
    cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
    loadMarketingBudgets(cfg);
  } catch (e) { console.error(`marketing-budget: ${e instanceof Error ? e.message : e}`); return 2; }
  dist ??= path.join(root, "dist");
  if (!fs.existsSync(path.join(dist, "client/index.html"))) { console.error(`marketing-budget: ${dist}/client/index.html not found: run npm run build first`); return 1; }
  const m = measureSite(dist, cfg);
  for (const r of m.routes) {
    console.log(`route ${r.route}: JS ${r.jsGzip} bytes gzipped (limit ${r.jsLimit}), HTML ${r.htmlBytes} bytes, ${r.images.length} images` + (r.deferredGzip ? `; deferred ${r.deferredGzip} bytes gzipped more (not in the first figure)` : ""));
    for (const l of r.lazy) console.log(`  lazy ${l.file} ${l.gzip} bytes gzipped (counted on its own)`);
  }
  console.log("note: the figure above is the static import graph. What a browser fetches with no input (idle and on-mount chunks) is measured by tests/e2e/home-js-fetched.spec.ts and tests/e2e/shelf-js-fetched.spec.ts, which are the authority for MKT-R13.2.");
  const problems = checkSite(m, cfg);
  for (const p of problems) console.log(`FAIL ${p}`);
  console.log(`marketing-budget: ${problems.length ? "failed" : "within budget"} (${m.routes.length} routes)`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
