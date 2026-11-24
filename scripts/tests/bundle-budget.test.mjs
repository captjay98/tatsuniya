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

// CORP 5.4 (CORP-R9.1, R9.5; property CORP-P16): the pack, plate, clip, scan and beat-audio limits come from
// config/pack.json; lazy shader, atlas and clip modules are their own entries beside the 200 KB reader bundle.
import { measurePacks } from "../bundle-budget.mjs";

const PACK_CFG = { maxBytes: 1200, plateTargetBytes: 300, clipMaxBytes: 400, clipsPerTaleMax: 2, clipBytesPerTaleMax: 600, scanMaxBytes: 200, audioBeatMaxBytes: 100 };
const pf = (url, bytes, kind, lazy = false) => ({ url, bytes, kind, lazy });

function fakeRoot(cfg, packs) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bb-root-"));
  fs.mkdirSync(path.join(dir, "config"), { recursive: true });
  fs.writeFileSync(path.join(dir, "config/pack.json"), JSON.stringify(cfg));
  if (packs) {
    fs.mkdirSync(path.join(dir, "public/data"), { recursive: true });
    fs.writeFileSync(path.join(dir, "public/data/packs.json"), JSON.stringify({ packs }));
  }
  return dir;
}
const okDist = () => fakeDist({ "index-AAA.js": `const r=()=>import("./read-CCC.js");`, "read-CCC.js": "export const a=1;" });

test("measurePacks applies every configured limit, naming the file, its size and the limit", () => {
  const packs = { t: { bytes: 0, files: [pf("/data/tales/t.json", 100, "json"), pf("/art/t/s1.avif", 301, "plate"), pf("/scans/t/a.webp", 201, "scan"), pf("/audio/t/01.opus", 101, "audio")] } };
  const r = measurePacks(packs, PACK_CFG);
  assert.equal(r.ok, false);
  const text = r.problems.join("\n");
  assert.match(text, /\/art\/t\/s1\.avif.*301.*300/);
  assert.match(text, /\/scans\/t\/a\.webp.*201.*200/);
  assert.match(text, /\/audio\/t\/01\.opus.*101.*100/);
});

test("measurePacks: a pack inside the limits is ok, and raising or lowering the config changes the verdict", () => {
  const packs = { t: { bytes: 0, files: [pf("/art/t/s1.avif", 300, "plate")] } };
  assert.equal(measurePacks(packs, PACK_CFG).ok, true);
  assert.equal(measurePacks(packs, { ...PACK_CFG, plateTargetBytes: 299 }).ok, false);
  assert.equal(measurePacks(packs, { ...PACK_CFG, maxBytes: 299, clipBytesPerTaleMax: 100 }).ok, false);
});

test("measurePacks lists lazy sprite, shader and clip files as their own entries with their kind and bytes", () => {
  const packs = { t: { bytes: 0, files: [pf("/art/t/s1.avif", 10, "plate"), pf("/art/t/a.webp", 20, "sprite", true), pf("/fx/fog.js", 30, "shader", true), pf("/art/t/c.webm", 40, "clip", true)] } };
  const r = measurePacks(packs, PACK_CFG);
  assert.deepEqual(r.lazy.map((l) => [l.slug, l.kind, l.bytes]).sort(), [["t", "clip", 40], ["t", "shader", 30], ["t", "sprite", 20]]);
});

test("CLI: reads config/pack.json and public/data/packs.json under --root; over the plate target exits 1, a changed config passes with no code change", () => {
  const packs = { t: { bytes: 0, files: [pf("/art/t/s1.avif", 500, "plate")] } };
  const rootDir = fakeRoot(PACK_CFG, packs);
  const bad = run(["--dist", okDist(), "--root", rootDir]);
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  assert.match(bad.stdout, /\/art\/t\/s1\.avif.*500.*300/);
  fs.writeFileSync(path.join(rootDir, "config/pack.json"), JSON.stringify({ ...PACK_CFG, plateTargetBytes: 500 }));
  const ok = run(["--dist", okDist(), "--root", rootDir]);
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});

test("CLI: lazy modules of the build and lazy pack files are printed as their own entries, not added to the reader", () => {
  const dist = fakeDist({ "index-AAA.js": `const r=()=>import("./read-CCC.js");`, "read-CCC.js": `const a=()=>import("./atlas-EEE.js");const f=()=>import("./effects-FFF.js");const c=()=>import("./clips-GGG.js");`, "atlas-EEE.js": "export const a=1;", "effects-FFF.js": "export const f=1;", "clips-GGG.js": "export const c=1;" });
  const rootDir = fakeRoot(PACK_CFG, { t: { bytes: 0, files: [pf("/art/t/a.webp", 20, "sprite", true)] } });
  const r = run(["--dist", dist, "--root", rootDir]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /lazy atlas-EEE\.js \d+ bytes gzipped.*atlas/);
  assert.match(r.stdout, /lazy effects-FFF\.js \d+ bytes gzipped.*shader/);
  assert.match(r.stdout, /lazy clips-GGG\.js \d+ bytes gzipped.*clip/);
  assert.match(r.stdout, /pack t lazy sprite \/art\/t\/a\.webp 20 bytes/);
  assert.match(r.stdout, /reader JS \d+ bytes gzipped \(limit 204800\)/);
});

test("CLI: with no packs.json the pack check says so and does not fail", () => {
  const r = run(["--dist", okDist(), "--root", fakeRoot(PACK_CFG, null)]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /no public\/data\/packs\.json/);
});

test("CLI: a bad config/pack.json exits 2 naming the key", () => {
  const r = run(["--dist", okDist(), "--root", fakeRoot({ ...PACK_CFG, scanMaxBytes: -1 }, null)]);
  assert.equal(r.status, 2);
  assert.match(r.stdout + r.stderr, /scanMaxBytes/);
});

// LIB 4.1 (LIB-R6.4, LIB-R8.1; LIB-P17): public/data/packs.json is generated per tale from the tale JSON and the files on
// disk, with `bytes`, `kind` and `lazy` per file; bundle-budget then judges it against config/pack.json.
import { buildPacks, writePacks } from "../lib/make-packs.mjs";

function packRoot(files, tales) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "mp-root-"));
  fs.mkdirSync(path.join(dir, "config"), { recursive: true });
  fs.writeFileSync(path.join(dir, "config/pack.json"), JSON.stringify(PACK_CFG));
  for (const [rel, n] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, "public", rel)), { recursive: true });
    fs.writeFileSync(path.join(dir, "public", rel), Buffer.alloc(n, 1));
  }
  fs.mkdirSync(path.join(dir, "public/data/tales"), { recursive: true });
  for (const t of tales) fs.writeFileSync(path.join(dir, `public/data/tales/${t.slug}.json`), JSON.stringify(t));
  return dir;
}
const taleOf = (slug) => ({
  slug,
  scenes: {
    a: { src: "art/t/a.avif", layers: [{ src: "art/t/a-fig.avif" }], atlas: { src: "art/t/atlas.webp" }, clips: [{ src: "art/t/c.webm", poster: "art/t/c.avif", bytes: 40 }] },
  },
  beats: [{ sourceSpread: { ajamiImg: "scans/t/h.webp", textImg: "scans/t/e.webp" }, audio: { src: "audio/t/01.opus" } }, { audio: null }],
});
const T_FILES = { "art/t/a.avif": 50, "art/t/a-fig.avif": 20, "art/t/atlas.webp": 30, "art/t/c.webm": 40, "art/t/c.avif": 10, "scans/t/h.webp": 60, "scans/t/e.webp": 60, "audio/t/01.opus": 70 };

test("buildPacks lists every file of a tale with an absolute url, its real bytes, its kind and the lazy flag (sprite, shader, clip only)", () => {
  const rootDir = packRoot(T_FILES, [taleOf("t")]);
  const { schemaVersion, packs } = buildPacks(rootDir);
  assert.equal(schemaVersion, 1);
  const byUrl = Object.fromEntries(packs.t.files.map((f) => [f.url, f]));
  assert.equal(byUrl["/art/t/a.avif"].kind, "plate");
  assert.equal(byUrl["/art/t/a-fig.avif"].kind, "layer");
  assert.deepEqual([byUrl["/art/t/atlas.webp"].kind, byUrl["/art/t/atlas.webp"].lazy, byUrl["/art/t/atlas.webp"].bytes], ["sprite", true, 30]);
  assert.deepEqual([byUrl["/art/t/c.webm"].kind, byUrl["/art/t/c.webm"].lazy], ["clip", true]);
  assert.deepEqual([byUrl["/art/t/c.avif"].kind, byUrl["/art/t/c.avif"].lazy], ["poster", false]);
  assert.equal(byUrl["/audio/t/01.opus"].kind, "audio");
  assert.equal(byUrl["/scans/t/h.webp"].kind, "scan");
  assert.equal(byUrl["/data/tales/t.json"].kind, "json");
  assert.ok(packs.t.files.every((f) => f.url.startsWith("/") && Number.isInteger(f.bytes) && typeof f.lazy === "boolean"));
  assert.equal(packs.t.bytes, packs.t.files.reduce((n, f) => n + f.bytes, 0));
  for (const f of packs.t.files) assert.equal(f.lazy, ["sprite", "shader", "clip"].includes(f.kind));
});

test("buildPacks fails loudly when a tale names a file that is not on disk (never a silent short pack)", () => {
  const files = { ...T_FILES };
  delete files["scans/t/e.webp"];
  const rootDir = packRoot(files, [taleOf("t")]);
  assert.throws(() => buildPacks(rootDir), /scans\/t\/e\.webp/);
});

test("buildPacks fails when a clip is declared but its file is not on disk (F-5: no pack that always ends partial)", () => {
  const files = { ...T_FILES };
  delete files["art/t/c.webm"];
  const rootDir = packRoot(files, [taleOf("t")]);
  assert.throws(() => buildPacks(rootDir), /art\/t\/c\.webm/);
});

test("buildPacks skips data/tales/index.json, is sorted by slug and writePacks writes a stable file that bundle-budget reads", () => {
  const rootDir = packRoot(T_FILES, [taleOf("t")]);
  fs.writeFileSync(path.join(rootDir, "public/data/tales/index.json"), JSON.stringify({ tales: [] }));
  assert.deepEqual(Object.keys(buildPacks(rootDir).packs), ["t"]);
  const file = writePacks(rootDir);
  assert.equal(file, path.join(rootDir, "public/data/packs.json"));
  const first = fs.readFileSync(file, "utf8");
  writePacks(rootDir);
  assert.equal(fs.readFileSync(file, "utf8"), first);
  const r = run(["--dist", okDist(), "--root", rootDir]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /pack t \d+ bytes \(limit 1200\)/);
});

test("the generated pack is judged by config/pack.json: raising maxBytes changes the verdict with no code change", () => {
  const rootDir = packRoot(T_FILES, [taleOf("t")]);
  fs.writeFileSync(path.join(rootDir, "config/pack.json"), JSON.stringify({ ...PACK_CFG, maxBytes: 300, clipBytesPerTaleMax: 300 }));
  writePacks(rootDir);
  const bad = run(["--dist", okDist(), "--root", rootDir]);
  assert.equal(bad.status, 1, bad.stdout + bad.stderr);
  assert.match(bad.stdout, /pack of \d+ file\(s\).*over the limit 300 \(maxBytes/);
  fs.writeFileSync(path.join(rootDir, "config/pack.json"), JSON.stringify({ ...PACK_CFG, maxBytes: 5000 }));
  assert.equal(run(["--dist", okDist(), "--root", rootDir]).status, 0);
});

test("the real repo: public/data/packs.json is what the generator makes from the shipped tales, and fits config/pack.json", () => {
  const onDisk = JSON.parse(fs.readFileSync(path.join(root, "public/data/packs.json"), "utf8"));
  assert.deepEqual(onDisk, buildPacks(root));
  assert.equal(measurePacks(onDisk.packs, JSON.parse(fs.readFileSync(path.join(root, "config/pack.json"), "utf8"))).ok, true);
});
