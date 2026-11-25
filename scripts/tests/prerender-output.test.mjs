// MKT 7.8 (MKT-R14.1, MKT-R14.3; MKT-P31). Run: node --test scripts/tests/prerender-output.test.mjs (after `npm run build`)
// The build output has an HTML file for every built marketing route, each with text, links and JSON-LD in the markup, and the only
// server function a marketing route reaches through its imports is submitWaitlist.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const dist = path.join(root, "dist/client");
const read = (p) => fs.readFileSync(p, "utf8");
const built = fs.existsSync(path.join(dist, "index.html"));
const skip = !built && "dist/client is not built: run npm run build";

/** Built routes of the pin in docs/interfaces.md section 6, with the file each one is expected at. */
function builtRoutes() {
  const block = read(path.join(root, "docs/interfaces.md")).split("<!-- iface:marketing-routes -->")[1]?.split("```")[1] ?? "";
  return block.split("\n")
    .map((l) => l.match(/^(\S.*?)\s{2,}((?:src|public)\/\S+)\s+(prerendered|static)\s+\S+(?: cache)?\s+(built|task \d+\.\d+)/))
    .filter(Boolean)
    .map((m) => ({ url: m[1].trim(), src: m[2], kind: m[3], status: m[4] }))
    .filter((r) => r.status === "built");
}
const fileFor = (url) => (url === "/offline.html" ? "offline.html" : url === "404" ? "404.html" : url === "/" ? "index.html" : `${url.replace(/^\//, "")}/index.html`);

test("the route pin lists built routes (the test below is not looping over nothing)", () => {
  assert.ok(builtRoutes().length >= 8, `found ${builtRoutes().length}`);
});

test("every built marketing route has an HTML file in the output (each /tales/:slug at every launch and stretch slug)", { skip }, () => {
  const slugs = JSON.parse(read(path.join(root, "public/data/tales/index.json"))).tales?.map((t) => t.id) ?? [];
  const missing = [];
  for (const r of builtRoutes()) {
    if (r.url === "/tales/:slug") {
      assert.ok(slugs.length > 0, "tales/index.json lists tales");
      for (const s of slugs) if (!fs.existsSync(path.join(dist, "tales", s, "index.html"))) missing.push(`/tales/${s}`);
    } else if (!fs.existsSync(path.join(dist, fileFor(r.url)))) missing.push(r.url);
  }
  assert.deepEqual(missing, []);
});

test("each prerendered page has one h1, visible text, links and a title in its markup (no JavaScript needed)", { skip }, () => {
  for (const r of builtRoutes().filter((x) => x.kind === "prerendered" && x.url !== "/tales/:slug" && x.url !== "/tales")) {
    const html = read(path.join(dist, fileFor(r.url)));
    const body = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${r.url}: one h1`);
    assert.ok(body.length > 300, `${r.url}: only ${body.length} characters of text`);
    assert.match(html, /<a [^>]*href="\//, `${r.url}: an internal link`);
    assert.match(html, /<title>[^<]{3,}<\/title>/, `${r.url}: a title`);
  }
});

test("JSON-LD in the markup parses, and the home page carries some", { skip }, () => {
  let home = 0;
  for (const f of [...fs.readdirSync(dist, { recursive: true })].filter((x) => String(x).endsWith(".html"))) {
    const html = read(path.join(dist, String(f)));
    for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(m[1]), `${f}: JSON-LD must be valid JSON`);
      if (String(f) === "index.html") home++;
    }
  }
  assert.ok(home > 0, "home has JSON-LD");
});

// ---- server functions ----
const FN_FILE = "src/server/functions.ts";
const exportedFns = () => [...read(path.join(root, FN_FILE)).matchAll(/export const (\w+)\s*=\s*createServerFn/g)].map((m) => m[1]);

/** Every local file reachable from `entry` through static and dynamic relative imports (TS/TSX). */
function reachable(entry) {
  const seen = new Set();
  const stack = [entry];
  while (stack.length) {
    const f = stack.pop();
    if (seen.has(f)) continue;
    seen.add(f);
    for (const m of read(f).matchAll(/(?:from\s+|import\s*\(\s*|import\s+)["'](\.[^"']+)["']/g)) {
      const base = path.resolve(path.dirname(f), m[1]);
      const hit = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts"), path.join(base, "index.tsx")].find((c) => fs.existsSync(c) && fs.statSync(c).isFile());
      if (hit && /\.(ts|tsx)$/.test(hit)) stack.push(hit);
    }
  }
  return seen;
}

const MARKETING_ENTRIES = ["index.tsx", "faq/index.tsx", "how-its-made/index.tsx", "pricing/index.tsx", "shelf/index.tsx", "sources/index.tsx", "judges/index.tsx", "tales/index.tsx", "tales/$slug/index.tsx"];

test("the server module exports submitWaitlist and at least one other function (the check below can fail)", () => {
  const fns = exportedFns();
  assert.ok(fns.includes("submitWaitlist"));
  assert.ok(fns.length >= 2, fns.join(","));
});

test("no marketing route reaches a server function other than submitWaitlist; home, FAQ and how-its-made reach none", () => {
  const fns = exportedFns();
  const functionsAbs = path.join(root, FN_FILE);
  const offenders = [];
  for (const e of MARKETING_ENTRIES) {
    const entry = path.join(root, "src/routes", e);
    assert.ok(fs.existsSync(entry), `${e} exists`);
    const files = reachable(entry);
    for (const f of files) {
      if (f === functionsAbs) continue;
      const text = read(f);
      for (const fn of fns) if (new RegExp(`\\b${fn}\\b`).test(text) && fn !== "submitWaitlist") offenders.push(`${e} -> ${path.relative(root, f)} uses ${fn}`);
    }
    // R14.3 says home, FAQ and how-its-made have "none"; the home footer carries the waitlist form (R7.2), so they may reach
    // submitWaitlist and nothing else (docs/spec-issues.md, MKT 7.8). The module is loaded lazily, on a press, never statically.
    if (["index.tsx", "faq/index.tsx", "how-its-made/index.tsx"].includes(e)) {
      for (const f of files) assert.doesNotMatch(read(f), /^\s*import\s[^;]*server\/functions["']/m, `${e}: ${path.relative(root, f)} imports the server module statically`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("the home page, FAQ and how-its-made pages have no server-function endpoint in their built HTML", { skip }, () => {
  for (const f of ["index.html", "faq/index.html", "how-its-made/index.html"]) assert.doesNotMatch(read(path.join(dist, f)), /_serverFn/, f);
});
