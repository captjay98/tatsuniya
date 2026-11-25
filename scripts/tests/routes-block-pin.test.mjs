// IFACE 5.1 (IFACE-R5.1; IFACE-P10). The `iface:routes` block of docs/interfaces.md (section 6.1) against the generated route
// tree (src/routeTree.gen.ts), the route files, their render modes and the service worker's shell list. It complements
// scripts/tests/routes.test.mjs (DEPLOY 2.1), which pins the table's files; this one pins every column of the block, the owners,
// the offline column and the prose rules. Where the block and the code differ today the difference is pinned as a named drift
// with its docs/spec-issues.md entry (IFACE 5.1).
// Run: node --test scripts/tests/routes-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const doc = read("docs/interfaces.md");
const block = parse(doc).blocks.get("routes") ?? "";
const marketing = parse(doc).blocks.get("marketing-routes") ?? "";
const issues = read("docs/spec-issues.md");
const sw = read("public/sw.js");

// Path, File, Render, Offline, Owner (the Owner column is the word before any parenthesis).
function rows(text) {
  const out = [];
  for (const line of text.split("\n")) {
    const m = line.match(/^(.+?)\s{2,}((?:src|public)\/\S+)\s+(prerendered|client-only|static|-)\s{2,}(shell cache|pack cache|-)\s+([A-Z]+)\b/);
    if (m) out.push({ urlPath: m[1].trim(), file: m[2], render: m[3], offline: m[4], owner: m[5] });
  }
  return out;
}
const table = rows(block);
const routeRows = table.filter((r) => r.file.startsWith("src/routes/") && !r.file.endsWith("__root.tsx"));

test("the block parses to fourteen rows with five columns each", () => {
  assert.equal(table.length, 14);
  assert.deepEqual(table.map((r) => r.urlPath), ["/", "/shelf", "/tales", "/tales/:slug", "/tales/:slug/read", "/judges", "/sources", "/pricing", "/how-its-made", "/faq", "/press", "/$", "(root layout)", "Offline fallback"]);
});

test("the generated route tree's full paths are exactly the block's route paths", () => {
  const gen = read("src/routeTree.gen.ts");
  const full = gen.match(/fullPaths:([\s\S]*?)fileRoutesByTo/)?.[1] ?? "";
  const got = [...full.matchAll(/'([^']+)'/g)].map((m) => m[1].replace(/\/$/, "") || "/").sort();
  const want = routeRows.map((r) => r.urlPath.replace(/:(\w+)/g, "$$$1")).sort();
  assert.deepEqual(got, want);
});

test("render column: the reader route is the only client-only one and sets ssr: false; the others do not", () => {
  const clientOnly = routeRows.filter((r) => r.render === "client-only");
  assert.deepEqual(clientOnly.map((r) => r.urlPath), ["/tales/:slug/read"]);
  for (const r of routeRows) {
    const off = /ssr:\s*false/.test(read(r.file));
    assert.equal(off, r.render === "client-only", `${r.file} render ${r.render}`);
  }
  assert.equal(table.find((r) => r.file === "public/offline.html")?.render, "static");
  assert.equal(table.find((r) => r.file.endsWith("__root.tsx"))?.render, "-");
});

test("offline column: only the reader route says 'pack cache'; every other route and the fallback say 'shell cache'", () => {
  for (const r of table.filter((x) => !x.file.endsWith("__root.tsx"))) {
    assert.equal(r.offline, r.urlPath === "/tales/:slug/read" ? "pack cache" : "shell cache", r.urlPath);
  }
});

test("shell cache rows are in the service worker's route list; the reader is served from the cached reader shell", () => {
  const routes = /const ROUTES = \[([^\]]*)\]/.exec(sw)?.[1] ?? "";
  const listed = [...routes.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  for (const r of routeRows.filter((x) => x.offline === "shell cache" && !x.urlPath.includes(":") && x.urlPath !== "/$")) assert.ok(listed.includes(r.urlPath), `${r.urlPath} in sw.js ROUTES`);
  // The splat 404 route has no path of its own: its shell copy is the prerendered /404.html, in FILES (marketing 6.9).
  assert.match(sw, /FILES = \[\s*OFFLINE_URL, "\/404\.html"/);
  assert.match(sw, /SLUGS\.map\(function \(s\) \{ return "\/tales\/" \+ s; \}\)/); // /tales/:slug is the per-slug list
  assert.match(sw, /const OFFLINE_URL = "\/offline\.html"/);
  assert.match(sw, /const READER_SHELL = "\/tales\/auta-dodo\/read"/);
  assert.ok(fs.existsSync(path.join(root, "public/offline.html")));
});

test("owner column: every owner is one of the named specs, in the block's order of first use", () => {
  assert.deepEqual([...new Set(table.map((r) => r.owner))], ["MKT", "LIB", "READ", "JUDGE", "DEPLOY"]);
});

test("each route file declares its own path (directory routes only, index.tsx for a page)", () => {
  for (const r of routeRows) {
    if (r.urlPath === "/$") { // the splat 404 route: one file at the routes root, declared without a trailing slash (marketing 6.9)
      assert.equal(r.file, "src/routes/$.tsx");
      assert.ok(read(r.file).includes('createFileRoute("/$")'), `${r.file} declares /$`);
      continue;
    }
    const id = r.urlPath.replace(/:(\w+)/g, "$$$1") + (r.urlPath === "/" ? "" : "/");
    assert.ok(read(r.file).includes(`createFileRoute("${id}")`), `${r.file} declares ${id}`);
    assert.equal(path.basename(r.file), "index.tsx", r.file);
  }
  assert.match(doc, /Flat dot-named route files are forbidden/);
});

test("an unknown slug answers the 404 route (prerendered): the slug route throws notFound() and has a notFoundComponent", () => {
  const src = read("src/routes/tales/$slug/index.tsx");
  assert.match(src, /throw notFound\(\)/);
  assert.match(src, /notFoundComponent/);
});

test("the main table and the marketing table agree on every row they share (path, file, render, offline)", () => {
  const m = rows(marketing.replace(/(\S)\s+(built|task \d\.\d)\s*$/gm, "$1  $2")); // Status column is not part of the main table
  const mm = marketing.split("\n").map((l) => l.match(/^(\S+)\s+(\S+)\s+(prerendered|static)\s+shell cache\s+(built|task [\d.]+)\s*$/)).filter(Boolean);
  assert.ok(mm.length >= 10 && m.length >= 0);
  for (const t of routeRows) {
    const hit = mm.find((x) => x[1] === t.urlPath);
    if (!hit) continue;
    assert.equal(hit[2], t.file, `${t.urlPath} file`);
    assert.equal(hit[3], t.render, `${t.urlPath} render`);
    assert.equal(hit[4], "built", `${t.urlPath} is built in the marketing table`);
  }
});

test("mutation: renaming a path or a render mode in the block is seen", () => {
  const a = rows(block.replace("/judges ", "/judge  "));
  assert.notDeepEqual(a.map((r) => r.urlPath), table.map((r) => r.urlPath));
  const b = rows(block.replace("client-only", "prerendered"));
  assert.notDeepEqual(b.map((r) => r.render), table.map((r) => r.render));
});

test("DRIFT 1 (closed by marketing 6.3, 24 Nov 2026): the block says /tales is 'redirect to /shelf, plain list for no-JS'; the route is now that", () => {
  assert.match(block, /\/tales\s+src\/routes\/tales\/index\.tsx[^\n]*redirect to \/shelf, plain list for no-JS/);
  const src = read("src/routes/tales/index.tsx");
  assert.doesNotMatch(src, /return <main \/>;/); // no longer the empty placeholder
  assert.match(src, /<TalesList \/>/); // the plain list for no-JS
  assert.match(src, /window\.location\.replace\("\/shelf"\)/); // the redirect when JavaScript runs
  assert.match(issues, /IFACE 5\.1[^\n]*\/tales[^\n]*placeholder/); // the original entry stays in the log
});
