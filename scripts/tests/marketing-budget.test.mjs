// MKT 7.4 (MKT-R13.1, MKT-R13.2; MKT-P27). Run: node --test scripts/tests/marketing-budget.test.mjs
// Budgets come from config/marketing.json (home JS 132000 B gzipped by owner decision D39, amended 25 Nov 2026); the reader's 200 KB stays in bundle-budget.mjs.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { measureSite, loadMarketingBudgets, checkSite } from "../marketing-budget.mjs";
import { STEPS } from "../verify.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cfg = JSON.parse(fs.readFileSync(path.join(root, "config/marketing.json"), "utf8"));
const gz = (s) => zlib.gzipSync(Buffer.from(s)).length;

/** A small built site: home + faq + a reader route, one shared entry chunk, one lazy chunk, a hero plate and an og image. */
function fixture({ homeJs = "export const a=1;".repeat(50), heroBytes = 1000, imgBytes = 1000, extraHtml = "" } = {}) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "mb-"));
  const w = (rel, body) => { fs.mkdirSync(path.dirname(path.join(d, "client", rel)), { recursive: true }); fs.writeFileSync(path.join(d, "client", rel), body); };
  w("assets/entry-a.js", `import "./dep-b.js";${homeJs}\nconst l=()=>import("./lazy-c.js");`);
  w("assets/dep-b.js", "export const b=2;");
  w("assets/lazy-c.js", "export const c=3;".repeat(2000));
  w("assets/faq-d.js", "export const d=4;");
  w("art/auta-dodo/lair.webp", Buffer.alloc(heroBytes));
  w("art/other.webp", Buffer.alloc(imgBytes));
  w("og/site.jpg", Buffer.alloc(imgBytes));
  w("index.html", `<html><head><meta property="og:image" content="/og/site.jpg"/><link rel="modulepreload" href="/assets/dep-b.js"/><script type="module" src="/assets/entry-a.js"></script></head><body><picture><source srcset="/art/auta-dodo/lair.webp"/><img src="/art/auta-dodo/lair.webp"/></picture><img src="/art/other.webp"/>${extraHtml}</body></html>`);
  w("faq/index.html", `<html><head><script type="module" src="/assets/entry-a.js"></script><script type="module" src="/assets/faq-d.js"></script></head><body></body></html>`);
  w("tales/auta-dodo/read/index.html", `<html><head><script type="module" src="/assets/entry-a.js"></script></head></html>`);
  return d;
}
const budgets = { ...cfg.budgets };

test("measures JS gzip per route from the static closure; a lazy chunk is listed on its own, never added", () => {
  const d = fixture();
  const m = measureSite(d, cfg);
  const home = m.routes.find((r) => r.route === "/");
  assert.ok(home.jsGzip > 0);
  assert.deepEqual(home.jsFiles.sort(), ["dep-b.js", "entry-a.js"]);
  assert.deepEqual(home.lazy.map((l) => l.file), ["lazy-c.js"]);
  const expected = gz(fs.readFileSync(path.join(d, "client/assets/entry-a.js"))) + gz(fs.readFileSync(path.join(d, "client/assets/dep-b.js")));
  assert.equal(home.jsGzip, expected);
  assert.deepEqual(m.routes.map((r) => r.route).sort(), ["/", "/faq"], "the reader route is not a marketing route");
});

test("uses the home budget for / and the other budget for every other route (132000 and 130000 by D39 as amended)", () => {
  assert.equal(cfg.budgets.homeJsGzipBytes, 132000);
  assert.equal(cfg.budgets.otherJsGzipBytes, 130000);
  const d = fixture();
  const m = measureSite(d, cfg);
  assert.equal(m.routes.find((r) => r.route === "/").jsLimit, 132000);
  assert.equal(m.routes.find((r) => r.route === "/faq").jsLimit, cfg.budgets.otherJsGzipBytes);
  assert.deepEqual(checkSite(m, cfg), []);
});

test("fails a route over its JS budget, naming the route and the numbers", () => {
  const d = fixture({ homeJs: Array.from({ length: 4000 }, (_, i) => `export const v${i}=${Math.random()};`).join("") });
  const tight = { ...cfg, budgets: { ...budgets, homeJsGzipBytes: 1000, otherJsGzipBytes: 1000 } };
  const problems = checkSite(measureSite(d, tight), tight);
  assert.ok(problems.some((p) => /route \/ .*JS .* over .*1000/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /route \/faq/.test(p)));
});

test("fails an oversize hero poster, another oversize image, an oversize og image and an oversize home HTML", () => {
  const big = fixture({ heroBytes: budgets.heroPosterBytes + 1, imgBytes: budgets.imageBytes + 1, extraHtml: "x".repeat(budgets.homeHtmlBytes) });
  const problems = checkSite(measureSite(big, cfg), cfg);
  assert.ok(problems.some((p) => /hero poster/.test(p)), problems.join("\n"));
  assert.ok(problems.some((p) => /image .*other\.webp/.test(p)));
  assert.ok(problems.some((p) => /og\/site\.jpg/.test(p)));
  assert.ok(problems.some((p) => /HTML .* over .*home|home .*HTML/i.test(p)));
});

test("raising a number in the config is the only change needed (no constant in the script)", () => {
  const d = fixture({ homeJs: Array.from({ length: 4000 }, (_, i) => `export const v${i}=${Math.random()};`).join("") });
  const tight = { ...cfg, budgets: { ...budgets, homeJsGzipBytes: 1000 } };
  assert.ok(checkSite(measureSite(d, tight), tight).length > 0);
  const roomy = { ...cfg, budgets: { ...budgets, homeJsGzipBytes: 10_000_000, otherJsGzipBytes: 10_000_000 } };
  assert.deepEqual(checkSite(measureSite(d, roomy), roomy), []);
  const src = fs.readFileSync(path.join(root, "scripts/marketing-budget.mjs"), "utf8");
  assert.doesNotMatch(src, /\b13[02]000\b|\b80000\b|\b150000\b|\b40000\b|\b70000\b/, "no budget number is written into the script");
});

test("keeps the reader budget separate and unchanged", () => {
  const bb = fs.readFileSync(path.join(root, "scripts/bundle-budget.mjs"), "utf8");
  assert.match(bb, /READER_LIMIT = 200 \* 1024/);
  assert.doesNotMatch(fs.readFileSync(path.join(root, "scripts/marketing-budget.mjs"), "utf8"), /READER_LIMIT|200 \* 1024|bundle-budget/);
});

test("a bad config is a usage error (exit 2) and a missing build is exit 1", () => {
  assert.throws(() => loadMarketingBudgets({ budgets: { homeJsGzipBytes: 0 } }), /budgets/);
  const empty = fs.mkdtempSync(path.join(os.tmpdir(), "mb-empty-"));
  const r = spawnSync(process.execPath, [path.join(root, "scripts/marketing-budget.mjs"), "--dist", empty], { encoding: "utf8" });
  assert.equal(r.status, 1);
  assert.match(r.stderr + r.stdout, /run npm run build/);
  assert.equal(spawnSync(process.execPath, [path.join(root, "scripts/marketing-budget.mjs"), "--bogus"], { encoding: "utf8" }).status, 2);
});

test("npm run verify runs it, after the build and the reader budget", () => {
  const names = STEPS.map((s) => s.name);
  assert.ok(names.includes("marketing-budget"));
  assert.ok(names.indexOf("marketing-budget") > names.indexOf("stamp-sw"));
  assert.ok(names.indexOf("marketing-budget") > names.indexOf("bundle-budget"));
});

test("the real build is within every budget", { skip: !fs.existsSync(path.join(root, "dist/client/index.html")) && "no dist/ yet: run npm run build" }, () => {
  const m = measureSite(path.join(root, "dist"), cfg);
  assert.ok(m.routes.length >= 8);
  assert.deepEqual(checkSite(m, cfg), []);
});

// Review B-1 of 7.1 to 7.4: deferred chunks are counted and printed, never silently left out.
test("each route reports the gzip total of its deferred chunks, and the output says the fetched-bytes e2e is the authority", () => {
  const d = fixture();
  const m = measureSite(d, cfg);
  const home = m.routes.find((r) => r.route === "/");
  assert.equal(home.deferredGzip, home.lazy.reduce((n, l) => n + l.gzip, 0));
  assert.ok(home.deferredGzip > 0);
  const out = spawnSync(process.execPath, [path.join(root, "scripts/marketing-budget.mjs"), "--dist", d, "--root", root], { encoding: "utf8" }).stdout;
  assert.match(out, /deferred [\d]+ bytes gzipped more/);
  assert.match(out, /shelf-js-fetched|home-js-fetched/);
});
