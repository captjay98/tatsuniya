// CORP 5.3 (CORP-R9.2, R7.9; property CORP-P16): the configured pack numbers decide compile-tales and verify-tales.
// Fixture text is test text, not folk-tale text.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { checkPackBudget, listPackFiles } from "../lib/pack-budget.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const compile = path.join(repo, "scripts/compile-tales.mjs");
const verify = path.join(repo, "scripts/verify-tales.mjs");
const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const CFG = { maxBytes: 1200, plateTargetBytes: 300, clipMaxBytes: 400, clipsPerTaleMax: 2, clipBytesPerTaleMax: 600, scanMaxBytes: 200, audioBeatMaxBytes: 100 };
const f = (p, bytes, kind) => ({ path: p, bytes, kind });
const keys = (faults) => faults.map((x) => x.key).sort();

// ---- the pure check -------------------------------------------------------------------------------------------
test("a pack inside every limit has no fault; a size equal to its limit passes", () => {
  const files = [f("t.json", 100, "json"), f("a.avif", 300, "plate"), f("c.webm", 400, "clip"), f("c.jpg", 50, "poster"), f("s.webp", 200, "scan")];
  assert.deepEqual(checkPackBudget(files, CFG), []);
});

test("the pack sum over maxBytes fails, naming the sum and the limit", () => {
  const files = [f("a", 300, "plate"), f("b", 300, "plate"), f("c", 300, "plate"), f("d", 400, "layer")];
  const r = checkPackBudget(files, CFG);
  assert.deepEqual(keys(r), ["maxBytes"]);
  assert.equal(r[0].bytes, 1300);
  assert.equal(r[0].limit, 1200);
  assert.match(r[0].message, /1300/);
  assert.match(r[0].message, /1200/);
});

test("a plate over plateTargetBytes fails naming the file, its size and the limit", () => {
  const r = checkPackBudget([f("public/art/t/s1.avif", 301, "plate")], CFG);
  assert.deepEqual(keys(r), ["plateTargetBytes"]);
  assert.match(r[0].message, /public\/art\/t\/s1\.avif/);
  assert.match(r[0].message, /301/);
  assert.match(r[0].message, /300/);
});

test("a clip over clipMaxBytes fails; too many clips fail; clips over clipBytesPerTaleMax fail", () => {
  assert.deepEqual(keys(checkPackBudget([f("c.webm", 401, "clip")], CFG)), ["clipMaxBytes"]);
  assert.deepEqual(keys(checkPackBudget([f("1", 10, "clip"), f("2", 10, "clip"), f("3", 10, "clip")], CFG)), ["clipsPerTaleMax"]);
  const r = checkPackBudget([f("1", 350, "clip"), f("2", 300, "clip")], CFG);
  assert.deepEqual(keys(r), ["clipBytesPerTaleMax"]);
  assert.equal(r[0].bytes, 650);
});

test("a page scan over scanMaxBytes fails; a poster is not a clip", () => {
  assert.deepEqual(keys(checkPackBudget([f("s.webp", 201, "scan")], CFG)), ["scanMaxBytes"]);
  assert.deepEqual(checkPackBudget([f("p.jpg", 399, "poster"), f("p2.jpg", 399, "poster"), f("p3.jpg", 399, "poster")], CFG), []);
});

test("changing the config changes the verdict with the files unchanged", () => {
  const files = [f("a.avif", 500, "plate")];
  assert.deepEqual(keys(checkPackBudget(files, CFG)), ["plateTargetBytes"]);
  assert.deepEqual(checkPackBudget(files, { ...CFG, plateTargetBytes: 500 }), []);
  assert.deepEqual(keys(checkPackBudget(files, { ...CFG, maxBytes: 499, clipBytesPerTaleMax: 100, plateTargetBytes: 500 })), ["maxBytes"]);
});

// ---- listing the files of a tale ---------------------------------------------------------------------------------
test("listPackFiles sizes the tale json, plates, layers, atlas, clips, posters, scans; absent files are listed as missing, not counted", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pack-list-"));
  cleanup.push(root);
  const put = (rel, n) => { fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true }); fs.writeFileSync(path.join(root, rel), Buffer.alloc(n, 1)); };
  put("public/data/tales/t.json", 40);
  put("public/art/t/s1.avif", 70);
  put("public/art/t/l1.webp", 20);
  put("public/art/t/atlas.webp", 30);
  put("public/art/t/c.webm", 90);
  put("public/art/t/c.jpg", 10);
  put("public/scans/t/a.webp", 60);
  const tale = {
    slug: "t",
    scenes: {
      s1: { src: "art/t/s1.avif", layers: [{ role: "bg", src: "art/t/l1.webp" }, { role: "fg", id: "no-src" }], atlas: { src: "art/t/atlas.webp" }, clips: [{ src: "art/t/c.webm", poster: "art/t/c.jpg", bytes: 91 }] },
      s2: { src: "art/t/s2.avif", layers: [] },
    },
    beats: [{ n: 1, sourceSpread: { ajamiImg: "scans/t/a.webp", textImg: "scans/t/gone.webp" } }],
  };
  const r = listPackFiles(tale, root);
  const by = Object.fromEntries(r.files.map((x) => [x.kind, x.bytes]));
  assert.equal(by.json, 40);
  assert.equal(by.plate, 70);
  assert.equal(by.layer, 20);
  assert.equal(by.sprite, 30);
  assert.equal(by.clip, 90);
  assert.equal(by.poster, 10);
  assert.equal(by.scan, 60);
  assert.deepEqual(r.missing.sort(), ["art/t/s2.avif", "scans/t/gone.webp"]);
});

test("a clip whose file is absent counts at its declared bytes, so the clip limits still hold", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pack-list-"));
  cleanup.push(root);
  const tale = { slug: "t", scenes: { s1: { src: "a.avif", layers: [], clips: [{ src: "c.webm", poster: "p.jpg", bytes: 777 }] } }, beats: [] };
  const r = listPackFiles(tale, root);
  assert.equal(r.files.find((x) => x.kind === "clip")?.bytes, 777);
});

// ---- the scripts --------------------------------------------------------------------------------------------------
const proofread = { by: "Test Reader", date: "2026-11-23", against: "leaf 166" };
const TRANSCRIPT = {
  slug: "test-tale",
  paragraphs: [
    { n: 1, page: "HA p. 151 · EN p. 409", colonial1913: "Wani yaro ya che \u201cIna?\u201d Ya tafi. Ya dawo. Ya zauna.", en: "A boy said \u201cWhere?\u201d He went. He came back. He sat.", proofread },
    { n: 2, page: "HA p. 152 · EN p. 410", colonial1913: "Chikkin gari ya waye.", en: "At dawn.", proofread },
  ],
  editorialNotes: ["A variant is told elsewhere."],
};
const BOKO = "# test-tale change list: print form -> modern form\n1: che -> ce\n2: (none)\n3: Chikkin -> A cikin\n";
const CANDIDATES = [{ id: "test-tale", title: "The Test Tale", cast: "x", source: "Tremearne, Hausa Superstitions and Customs (1913), story 86 (Hausa text: Hausa Folk-Tales, 1914, story 86)", archive: "https://archive.org/details/cu31924026472278", flags: ["killing"], night: 2, age: "10+", launch: "locked" }];
const LAUNCH = { tales: { "test-tale": { frightLevel: "full-dark", isChant: false, title: { ha: "Gwajin Labari" } } } };

function makeRoot({ pack = {}, plateBytes = 0 } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "pack-budget-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  const cfgFile = path.join(root, "config/pack.json");
  fs.writeFileSync(cfgFile, JSON.stringify({ ...JSON.parse(fs.readFileSync(cfgFile, "utf8")), ...pack }, null, 2));
  fs.mkdirSync(path.join(root, "corpus/clean"), { recursive: true });
  const w = (rel, v) => fs.writeFileSync(path.join(root, rel), typeof v === "string" ? v : JSON.stringify(v, null, 2));
  w("corpus/candidates.json", CANDIDATES);
  w("corpus/launch.json", LAUNCH);
  w("corpus/clean/test-tale.json", TRANSCRIPT);
  w("corpus/clean/test-tale.boko.md", BOKO);
  fs.mkdirSync(path.join(root, "art/briefs"), { recursive: true }); // CORP 8.2: a compiled tale's scene brief must exist
  w("art/briefs/test-tale.md", "# Plate brief: test-tale\n");
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.mkdirSync(path.join(root, "public"), { recursive: true });
  fs.symlinkSync(path.join(repo, "src/styles"), path.join(root, "src/styles"));
  fs.symlinkSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"));
  if (plateBytes) {
    fs.mkdirSync(path.join(root, "public/art/test-tale"), { recursive: true });
    fs.writeFileSync(path.join(root, "public/art/test-tale/s1.avif"), Buffer.alloc(plateBytes, 1));
  }
  return root;
}
const run = (script, root, ...args) => spawnSync("node", [script, "--root", root, ...args], { encoding: "utf8" });

test("compile-tales: a plate over plateTargetBytes fails, printing the file, its size and the limit; raising the config passes", () => {
  const root = makeRoot({ plateBytes: 5000, pack: { plateTargetBytes: 4000 } });
  const r = run(compile, root, "--tale", "test-tale");
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /art\/test-tale\/s1\.avif/);
  assert.match(r.stderr, /5000/);
  assert.match(r.stderr, /4000/);
  fs.writeFileSync(path.join(root, "config/pack.json"), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(repo, "config/pack.json"), "utf8")), plateTargetBytes: 5000 }));
  const ok = run(compile, root, "--tale", "test-tale");
  assert.equal(ok.status, 0, ok.stdout + ok.stderr);
});

test("compile-tales: the pack sum over maxBytes fails", () => {
  const root = makeRoot({ plateBytes: 3000, pack: { maxBytes: 4000, clipBytesPerTaleMax: 4000, plateTargetBytes: 5000 } });
  const r = run(compile, root, "--tale", "test-tale");
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /maxBytes/);
});

test("compile-tales: a bad config is refused naming the key", () => {
  const root = makeRoot({ pack: { clipsPerTaleMax: 1.5 } });
  const r = run(compile, root, "--tale", "test-tale");
  assert.equal(r.status, 1);
  assert.match(r.stderr, /clipsPerTaleMax/);
});

test("verify-tales: the compiled tale passes, then a plate over the limit fails with a [pack] line; config alone flips the verdict", () => {
  const root = makeRoot({ plateBytes: 5000, pack: { plateTargetBytes: 5000 } });
  assert.equal(run(compile, root, "--tale", "test-tale").status, 0);
  const good = run(verify, root);
  assert.equal(good.status, 0, good.stdout + good.stderr);
  fs.writeFileSync(path.join(root, "config/pack.json"), JSON.stringify({ ...JSON.parse(fs.readFileSync(path.join(repo, "config/pack.json"), "utf8")), plateTargetBytes: 4999 }));
  const bad = run(verify, root);
  assert.equal(bad.status, 1);
  const line = bad.stdout.split("\n").find((l) => l.includes("[pack]")) ?? "";
  assert.match(line, /test-tale\.json/);
  assert.match(line, /art\/test-tale\/s1\.avif/);
  assert.match(line, /5000/);
  assert.match(line, /4999/);
});

test("verify-tales: a bad config is refused with exit 2 naming the key", () => {
  const root = makeRoot({ pack: { scanMaxBytes: 0 } });
  const r = run(verify, root);
  assert.equal(r.status, 2);
  assert.match(r.stderr, /scanMaxBytes/);
});

test("verify-tales: the scene rule warns and does not fail (CORP-R8.2) and a fault in it fails (CORP-R8)", () => {
  const root = makeRoot();
  assert.equal(run(compile, root, "--tale", "test-tale").status, 0);
  const ok = run(verify, root);
  assert.equal(ok.status, 0, ok.stdout);
  assert.match(ok.stdout, /warning .*scenes/);
  const file = path.join(root, "public/data/tales/test-tale.json");
  const t = JSON.parse(fs.readFileSync(file, "utf8"));
  t.beats[1].sceneId = "nowhere";
  fs.writeFileSync(file, JSON.stringify(t));
  const bad = run(verify, root);
  assert.equal(bad.status, 1);
  assert.ok(bad.stdout.split("\n").some((l) => l.includes("[scene]") && l.includes("beats.1.sceneId")), bad.stdout);
});
