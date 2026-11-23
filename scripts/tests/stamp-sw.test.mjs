// LIB 3.2, review B-1 and SF-2 (docs/interfaces.md 7.1). Run: node --test scripts/tests/stamp-sw.test.mjs
// The built worker carries a content hash of the built shell files, so a deploy always changes the cache name,
// and a list of the hashed /assets/*.js and *.css files so the first visit precaches them.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { stampSw } from "../lib/stamp-sw.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const template = path.join(root, "public/sw.js");

function fakeDist() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "stamp-sw-"));
  const w = (p, body) => { fs.mkdirSync(path.dirname(path.join(d, p)), { recursive: true }); fs.writeFileSync(path.join(d, p), body); };
  w("index.html", "<html>home</html>");
  w("shelf/index.html", "<html>shelf</html>");
  w("assets/index-Ab12.js", "console.log(1)");
  w("assets/index-Ab12.css", "body{}");
  w("assets/logo-Zz99.svg", "<svg/>");
  w("data/tales/index.json", "[]");
  w("sw.js", "old");
  return { d, w };
}
const stamp = (d) => stampSw({ template, distClient: d });
const versionOf = (d) => /const SHELL_VERSION = "([0-9a-f]{12})";/.exec(fs.readFileSync(path.join(d, "sw.js"), "utf8"))?.[1];

test("the public worker is a template: a dev placeholder version and an empty asset list", () => {
  const src = fs.readFileSync(template, "utf8");
  assert.match(src, /const SHELL_VERSION = "dev";/);
  assert.match(src, /const BUILD_ASSETS = \[\];/);
});

test("stamping writes a 12 hex version and the hashed js and css assets, sorted, and nothing else from assets/", () => {
  const { d } = fakeDist();
  const r = stamp(d);
  const out = fs.readFileSync(path.join(d, "sw.js"), "utf8");
  assert.match(r.version, /^[0-9a-f]{12}$/);
  assert.equal(versionOf(d), r.version);
  assert.deepEqual(r.assets, ["/assets/index-Ab12.css", "/assets/index-Ab12.js"]);
  assert.ok(out.includes(`const BUILD_ASSETS = ${JSON.stringify(r.assets)};`));
  assert.ok(!out.includes("logo-Zz99"));
});

test("the version is the same for the same build and stamping twice is a no-op (idempotent)", () => {
  const { d } = fakeDist();
  const a = stamp(d).version;
  const b = stamp(d).version;
  assert.equal(a, b);
  const other = fakeDist();
  assert.equal(stamp(other.d).version, a);
});

test("the version changes when any shell file changes: a hashed asset, a prerendered page, a data file, or the worker itself", () => {
  const base = (() => { const f = fakeDist(); return stamp(f.d).version; })();
  const cases = {
    asset: (f) => f.w("assets/index-Ab12.js", "console.log(2)"),
    "new asset": (f) => f.w("assets/chunk-Q.js", "x"),
    page: (f) => f.w("shelf/index.html", "<html>shelf, new credit</html>"),
    data: (f) => f.w("data/tales/index.json", '[{"id":"x"}]'),
    "removed asset": (f) => fs.rmSync(path.join(f.d, "assets/index-Ab12.css")),
  };
  for (const [name, change] of Object.entries(cases)) {
    const f = fakeDist();
    change(f);
    assert.notEqual(stamp(f.d).version, base, `${name} must change the version`);
  }
  const tmpl = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "tmpl-")), "sw.js");
  fs.writeFileSync(tmpl, fs.readFileSync(template, "utf8") + "\n// changed\n");
  const f = fakeDist();
  assert.notEqual(stampSw({ template: tmpl, distClient: f.d }).version, base, "a worker change must change the version");
});

test("a template without both placeholders, or a missing dist, fails loudly", () => {
  const { d } = fakeDist();
  const bad = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "bad-")), "sw.js");
  fs.writeFileSync(bad, 'const SHELL_VERSION = 1;');
  assert.throws(() => stampSw({ template: bad, distClient: d }), /placeholder/);
  assert.throws(() => stamp(path.join(d, "nope")), /dist/);
});

test("the build and the gate both stamp: package.json build and a stamp-sw step after build", async () => {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  assert.match(pkg.scripts.build, /vite build && node scripts\/stamp-sw\.mjs/);
  const { STEPS } = await import("../verify.mjs");
  const names = STEPS.map((s) => s.name);
  assert.ok(names.indexOf("stamp-sw") === names.indexOf("build") + 1, "stamp-sw runs right after build");
  assert.ok(names.indexOf("stamp-sw") < names.indexOf("bundle-budget"));
});
