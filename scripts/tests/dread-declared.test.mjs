// CORP 6.4 (CORP-R10.6, R10.7, R3.3; property CORP-P19): fright.events and fright.budget are required on every compiled
// tale, the legacy fright.shock is rejected, and packs.json lists clips, atlas and effect modules with kinds
// clip, sprite and shader.
// Run: node --test scripts/tests/dread-declared.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { validateTale } from "../../src/lib/tale-schema.js";
import { listPackFiles } from "../lib/pack-budget.mjs";
import { buildPacks } from "../lib/make-packs.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const fixture = () => JSON.parse(fs.readFileSync(path.join(repo, "tests/fixtures/dread-budget/within.json"), "utf8"));
const paths = (r) => r.errors.map((e) => e.path);

test("the fixture tale validates in strict mode", () => {
  assert.deepEqual(validateTale(fixture(), { mock: false }).errors, []);
});

test("a compiled tale with no fright.events is rejected", () => {
  const t = fixture(); delete t.fright.events;
  assert.ok(paths(validateTale(t, { mock: false })).some((p) => p.startsWith("fright.events")));
});

test("a compiled tale with no fright.budget is rejected", () => {
  const t = fixture(); delete t.fright.budget;
  assert.ok(paths(validateTale(t, { mock: false })).some((p) => p.startsWith("fright.budget")));
});

test("the legacy fright.shock is rejected in strict mode, accepted only in mock mode", () => {
  const t = fixture(); t.fright.shock = { beat: 4, once: true };
  assert.ok(paths(validateTale(t, { mock: false })).some((p) => p.startsWith("fright")));
  const m = fixture(); delete m.fright.events; delete m.fright.budget; m.fright.shock = { beat: 4, once: true };
  assert.deepEqual(paths(validateTale(m, { mock: true })).filter((p) => p.startsWith("fright")), []);
});

test("every compiled tale under public/data/tales declares events and a budget and carries no shock", () => {
  const dir = path.join(repo, "public/data/tales");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json");
  assert.ok(files.length >= 7, `only ${files.length} compiled tale(s) found`);
  for (const f of files) {
    const t = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    assert.ok(Array.isArray(t.fright?.events), `${f}: fright.events`);
    assert.ok(t.fright?.budget && typeof t.fright.budget === "object", `${f}: fright.budget`);
    assert.ok(!("shock" in t.fright), `${f}: legacy fright.shock`);
  }
});

/** A root with the files an animated tale names, so listPackFiles can size them. */
function animatedRoot() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "packs-kinds-"));
  process.on("exit", () => fs.rmSync(root, { recursive: true, force: true }));
  const put = (rel, n = 5) => { fs.mkdirSync(path.dirname(path.join(root, "public", rel)), { recursive: true }); fs.writeFileSync(path.join(root, "public", rel), "x".repeat(n)); };
  put("art/t/s1.avif"); put("art/t/a.webp", 7); put("art/t/c.webm", 9); put("art/t/c.webp", 3); put("shaders/mist.js", 11);
  const tale = {
    slug: "t",
    scenes: { s1: { id: "s1", src: "art/t/s1.avif", layers: [],
      atlas: { src: "art/t/a.webp" },
      clips: [{ src: "art/t/c.webm", poster: "art/t/c.webp", bytes: 9 }],
      effects: [{ kind: "fog", ref: "fog" }, { kind: "embers", ref: "shaders/mist.js" }] } },
    beats: [],
  };
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/data/tales/t.json"), JSON.stringify(tale));
  return { root, tale };
}

test("listPackFiles names a clip, an atlas and an effect module with kinds clip, sprite and shader", () => {
  const { root, tale } = animatedRoot();
  const kinds = Object.fromEntries(listPackFiles(tale, root).files.map((f) => [f.path, f.kind]));
  assert.equal(kinds["public/art/t/c.webm"], "clip");
  assert.equal(kinds["public/art/t/a.webp"], "sprite");
  assert.equal(kinds["public/shaders/mist.js"], "shader");
});

test("a built-in effect ref (fog) names no file and so adds no pack entry", () => {
  const { root, tale } = animatedRoot();
  assert.equal(listPackFiles(tale, root).files.filter((f) => f.kind === "shader").length, 1);
});

test("packs.json lists them as lazy files with the same kinds", () => {
  const { root } = animatedRoot();
  const files = buildPacks(root, { warn() {} }).packs.t.files;
  const byKind = (k) => files.filter((f) => f.kind === k);
  assert.equal(byKind("clip").length, 1);
  assert.equal(byKind("sprite").length, 1);
  assert.equal(byKind("shader").length, 1);
  for (const f of [...byKind("clip"), ...byKind("sprite"), ...byKind("shader")]) assert.equal(f.lazy, true, f.url);
});
