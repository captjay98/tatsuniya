// READ 8.3 and 8.6 (READ-R18.3, READ-R18.6; READ-P31; TATSU-SI-9). Run: node --test scripts/tests/bundle-budget.test.mjs
// The reader JS (the entry chunk, the reader route chunk and every chunk they import statically) is at most 200 KB
// gzipped. Chunks reached only through a dynamic import() (atlas, effects, clips) are lazy and counted as their own
// entries. The pack limits of config/pack.json are CORP 5.4 and LIB 4.1, not this task.
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { measure, measureCreature, CREATURE_LIMIT, READER_LIMIT } from "../bundle-budget.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/bundle-budget.mjs");

/** A fake dist/ with dist/client/index.html and dist/client/assets/<name> = body. */
function fakeDist(files, entry = "index-AAA.js") {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bb-"));
  const assets = path.join(dir, "client/assets");
  fs.mkdirSync(assets, { recursive: true });
  fs.writeFileSync(path.join(dir, "client/index.html"), `<html><head><script type="module" async="" src="/assets/${entry}"></script></head></html>`);
  for (const [name, body] of Object.entries(files)) fs.writeFileSync(path.join(assets, name), body);
  return dir;
}
const noise = (bytes) => crypto.randomBytes(bytes).toString("base64");
const run = (args) => spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });

test("the limit is 200 KB gzipped, fixed", () => {
  assert.equal(READER_LIMIT, 200 * 1024);
});

test("the reader bundle is the entry, the read chunk and their static imports; dynamic chunks are lazy entries", () => {
  const dist = fakeDist({
    "index-AAA.js": `import"./vendor-BBB.js";const r=()=>import("./read-CCC.js");`,
    "vendor-BBB.js": "export const v=1;",
    "read-CCC.js": `import{v}from"./index-AAA.js";import{u}from"./util-DDD.js";const a=()=>import(\`./atlas-EEE.js\`);const f=()=>import("./effects-FFF.js");`,
    "util-DDD.js": "export const u=2;",
    "atlas-EEE.js": "export const atlas=1;",
    "effects-FFF.js": "export const fx=1;",
    "shelf-GGG.js": `import"./index-AAA.js";`,
  });
  const r = measure(dist);
  assert.deepEqual(r.reader.files.sort(), ["index-AAA.js", "read-CCC.js", "util-DDD.js", "vendor-BBB.js"]);
  assert.deepEqual(r.lazy.map((l) => l.file).sort(), ["atlas-EEE.js", "effects-FFF.js"]);
  assert.ok(r.lazy.every((l) => l.gzip > 0));
  assert.ok(r.reader.gzip > 0);
  assert.equal(r.ok, true);
});

test("a lazy-named module that is also imported statically counts in the reader bundle, not as lazy", () => {
  const dist = fakeDist({
    "index-AAA.js": `const r=()=>import("./read-CCC.js");`,
    "read-CCC.js": `import{fx}from"./effects-FFF.js";const f=()=>import("./effects-FFF.js");`,
    "effects-FFF.js": "export const fx=1;",
  });
  const r = measure(dist);
  assert.ok(r.reader.files.includes("effects-FFF.js"));
  assert.deepEqual(r.lazy, []);
});

test("over 200 KB gzipped fails with exit 1 and names the size and the limit; a big lazy chunk does not", () => {
  const big = fakeDist({ "index-AAA.js": `const r=()=>import("./read-CCC.js");`, "read-CCC.js": `const s="${noise(300_000)}";` });
  const r = run(["--dist", big]);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /reader JS .* over the 204800-byte limit/);

  const lazyBig = fakeDist({ "index-AAA.js": `const r=()=>import("./read-CCC.js");`, "read-CCC.js": `const f=()=>import("./effects-FFF.js");`, "effects-FFF.js": `const s="${noise(300_000)}";` });
  const ok = run(["--dist", lazyBig]);
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
  assert.match(ok.stdout, /lazy effects-FFF\.js \d+ bytes gzipped/);
});

test("a missing dist/ or a dist with no reader chunk fails with exit 1 and says why", () => {
  const r = run(["--dist", path.join(os.tmpdir(), "no-such-dist-xyz")]);
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /npm run build/);
  const noRead = fakeDist({ "index-AAA.js": "export const a=1;" });
  const r2 = run(["--dist", noRead]);
  assert.equal(r2.status, 1);
  assert.match(r2.stdout + r2.stderr, /no reader route chunk/);
});

test("usage errors exit 2", () => {
  assert.equal(run(["--dist"]).status, 2);
  assert.equal(run(["--nope"]).status, 2);
});

// READ 8.6: the built reader, with the animation layer in, measured. Needs `npm run build` first (verify runs the
// build step right before the bundle-budget step); without dist/ this test fails rather than skips.
test("the built reader is at most 200 KB gzipped and the atlas, effects and clip modules are lazy entries", () => {
  const dist = path.join(root, "dist");
  assert.ok(fs.existsSync(path.join(dist, "client/index.html")), "dist/ is missing: run npm run build first");
  const r = measure(dist);
  assert.ok(r.reader.gzip <= READER_LIMIT, `reader JS ${r.reader.gzip} bytes gzipped`);
  const lazy = r.lazy.map((l) => l.file);
  for (const name of ["atlas", "effects", "clips"]) assert.ok(lazy.some((f) => f.startsWith(`${name}-`)), `${name} is a lazy chunk: ${lazy.join(", ")}`);
  for (const name of ["atlas", "effects", "clips"]) assert.ok(!r.reader.files.some((f) => f.startsWith(`${name}-`)), `${name} is not in the reader bundle`);
});

// FRIGHT 2.5 (FRIGHT-R6.5, FRIGHT-P15): the 2.5D cutout renderer is at most 5 KB gzipped and creates no WebGL context.
test("measureCreature reports the gzipped size and the absence of WebGL, and fails over 5 KB or on a WebGL mention", () => {
  assert.equal(CREATURE_LIMIT, 5 * 1024);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cr-"));
  const ok = path.join(dir, "ok.js");
  fs.writeFileSync(ok, "export const a = 1;");
  const r = measureCreature(ok);
  assert.ok(r.gzip > 0 && r.gzip <= CREATURE_LIMIT);
  assert.equal(r.webgl, false);
  assert.equal(r.ok, true);

  const big = path.join(dir, "big.js");
  fs.writeFileSync(big, noise(20000));
  assert.equal(measureCreature(big).ok, false);

  const gl = path.join(dir, "gl.js");
  fs.writeFileSync(gl, 'canvas.getContext("webgl2");');
  const g = measureCreature(gl);
  assert.equal(g.webgl, true);
  assert.equal(g.ok, false);
  assert.equal(measureCreature(path.join(dir, "missing.js")).ok, false);
});

test("the real renderer source is within its 5 KB and has no WebGL", () => {
  const r = measureCreature(path.join(root, "src/stage/monster-25d.js"));
  assert.equal(r.webgl, false);
  assert.ok(r.gzip > 0 && r.gzip <= CREATURE_LIMIT, `monster-25d.js is ${r.gzip} bytes gzipped`);
  const cli = run(["--creature"]);
  assert.equal(cli.status, 0, cli.stdout + cli.stderr);
  assert.match(cli.stdout, /creature renderer \d+ bytes gzipped \(limit 5120\), WebGL: absent/);
});
