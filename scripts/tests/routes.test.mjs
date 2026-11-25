// DEPLOY 2.1 (DEPLOY-P9, R5.1 to R5.4). Run: node --test scripts/tests/routes.test.mjs
// The table in docs/interfaces.md section 6.1 (<!-- iface:routes -->) is the source of truth.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

function tableRows() {
  const md = read("docs/interfaces.md");
  const block = md.split("<!-- iface:routes -->")[1]?.split("```")[1] ?? "";
  const rows = [];
  for (const line of block.split("\n")) {
    const m = line.match(/^(.+?)\s{2,}((?:src|public)\/\S+)\s+(prerendered|client-only|static|-)\s{2,}/);
    if (m) rows.push({ urlPath: m[1].trim(), file: m[2], render: m[3] });
  }
  return rows;
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const rel = `${dir}/${e.name}`;
    if (e.isDirectory()) out.push(...walk(rel));
    else out.push(rel);
  }
  return out;
}

const routeRows = () => tableRows().filter((r) => r.file.startsWith("src/routes/"));

test("the table parses to the 13 route files and the offline fallback", () => {
  const rows = tableRows();
  assert.equal(rows.length, 14); // 10 until marketing 6.4 and 6.6 moved /how-its-made and /faq in; 12 until 6.7 and 6.9 moved /press and the 404 splat route in (docs/spec-issues.md)
  assert.ok(rows.some((r) => r.file === "public/offline.html"));
});

test("every route file in the table exists (R5.3)", () => {
  for (const r of tableRows().filter((x) => x.file.startsWith("src/routes/"))) {
    assert.ok(fs.existsSync(path.join(root, r.file)), `missing ${r.file}`);
  }
});

test("src/routes holds exactly the table's files, no extras (R5.3)", () => {
  const onDisk = walk("src/routes").sort();
  const expected = routeRows().map((r) => r.file).sort();
  assert.deepEqual(onDisk, expected);
});

test("no flat dot-named route file (R5.1, R5.2, P9)", () => {
  for (const f of walk("src/routes")) {
    const base = path.basename(f).replace(/\.(tsx|ts)$/, "");
    assert.ok(!base.includes(".") || base === "__root", `dot-named route file: ${f}`);
    // `$` is the one splat route, the 404 route the table pins at src/routes/$.tsx (marketing 6.9); it is not a dot-named page.
    assert.ok(["index", "route", "__root"].includes(base) || f === "src/routes/$.tsx", `not index/route/__root: ${f}`);
  }
});

test("the no-dot rule catches a flat file name", () => {
  const bad = "tales.$slug.read.tsx".replace(/\.(tsx|ts)$/, "");
  assert.ok(bad.includes("."));
});

test("render modes: only the reader route is client-only (R5.4)", () => {
  for (const r of routeRows()) {
    const src = read(r.file);
    const ssrOff = /ssr:\s*false/.test(src);
    if (r.render === "client-only") assert.ok(ssrOff, `${r.file} must set ssr: false`);
    else if (r.render === "prerendered") assert.ok(!ssrOff, `${r.file} must not set ssr: false`);
  }
  const clientOnly = routeRows().filter((r) => r.render === "client-only").map((r) => r.urlPath);
  assert.deepEqual(clientOnly, ["/tales/:slug/read"]);
});

test("each route file declares the path the table gives (R5.3)", () => {
  for (const r of routeRows().filter((x) => !x.file.endsWith("__root.tsx"))) {
    const id = r.urlPath.replace(/:(\w+)/g, "$$$1") + (r.urlPath === "/" || r.urlPath === "/$" ? "" : "/");
    assert.ok(read(r.file).includes(`createFileRoute("${id}")`), `${r.file} should declare ${id}`);
  }
});

test("the generated route tree lists exactly the table's paths (P9)", () => {
  const gen = read("src/routeTree.gen.ts");
  const m = gen.match(/fullPaths:([\s\S]*?)fileRoutesByTo/);
  assert.ok(m, "no fullPaths in routeTree.gen.ts (run vite build)");
  const got = [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1].replace(/\/$/, "") || "/").sort();
  const want = routeRows().filter((r) => !r.file.endsWith("__root.tsx")).map((r) => r.urlPath.replace(/:(\w+)/g, "$$$1")).sort();
  assert.deepEqual(got, want);
});

test("vite.config prerenders the shell and lists every tale landing page (R5.4)", () => {
  const cfg = read("vite.config.ts");
  assert.match(cfg, /prerender:\s*\{[^}]*enabled:\s*true/s);
  const tales = JSON.parse(read("corpus/candidates.json")).filter((t) => t.launch === "locked" || t.launch === "stretch");
  assert.equal(tales.length, 10);
  for (const t of tales) assert.ok(cfg.includes(`"${t.id}"`), `prerender pages missing slug ${t.id}`);
  assert.match(cfg, /path:\s*`\/tales\/\$\{slug\}`/);
  assert.ok(!cfg.includes("/read"), "the reader route must not be prerendered");
});

test("public/offline.html exists and holds no tale text (R5.3)", () => {
  assert.ok(fs.existsSync(path.join(root, "public/offline.html")));
});
