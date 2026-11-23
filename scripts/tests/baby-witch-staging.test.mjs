// FRIGHT 3.2 (FRIGHT-R6.1, R6.2, R6.4, TATSU-R6.3; property FRIGHT-P13): verify-tales rejects, for baby-witch-town only,
// any plate, clip, sprite, hotspot or note that names the throat-cutting, the eyes in the milk or the boiled daughter, at
// every level. The telling itself (the beats' own words) is never checked here: it is the source text. The art brief must exist.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const verify = path.join(repo, "scripts/verify-tales.mjs");
const fixture = () => JSON.parse(fs.readFileSync(path.join(repo, "tests/fixtures/dread-budget/within.json"), "utf8"));

const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const BRIEF = "# Plate brief: baby-witch-town\n\nThe acts are told through darkness and sound only. Never drawn.\n";

/** A temp root holding the baby-witch-town tale (the dread-budget fixture re-slugged), with or without its art brief. */
function makeRoot(patch = (t) => t, { slug = "baby-witch-town", brief = true } = {}) {
  const tale = fixture();
  tale.id = slug;
  tale.slug = slug;
  tale.scenes.s1.src = `art/${slug}/s1.avif`;
  tale.scenes.s1.brief = `art/briefs/${slug}.md`;
  const t = patch(tale) ?? tale;
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "baby-staging-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, `public/data/tales/${slug}.json`), JSON.stringify(t, null, 2));
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.symlinkSync(path.join(repo, "src/styles"), path.join(root, "src/styles"));
  fs.symlinkSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"));
  if (brief) {
    fs.mkdirSync(path.join(root, "art/briefs"), { recursive: true });
    fs.writeFileSync(path.join(root, `art/briefs/${slug}.md`), BRIEF);
  }
  return root;
}
const run = (root) => spawnSync("node", [verify, "--root", root], { encoding: "utf8" });
const staging = (r) => r.stdout.split("\n").filter((l) => l.includes("[staging]"));

test("a clean baby-witch-town with its brief passes", () => {
  const r = run(makeRoot());
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(staging(r), []);
});

test("a missing art brief fails", () => {
  const r = run(makeRoot((t) => t, { brief: false }));
  assert.equal(r.status, 1);
  assert.ok(staging(r).some((l) => /art\/briefs\/baby-witch-town\.md/.test(l) && /missing/.test(l)), r.stdout);
});

const DENIED = [
  ["a scene alt", "throat", (t, w) => { t.scenes.s1.alt = `A room where ${w} is shown.`; }],
  ["a scene label", "cutting", (t, w) => { t.scenes.s1.label = `The ${w} room`; }],
  ["a layer id", "boiled", (t, w) => { t.scenes.s1.layers = [{ role: "mid", id: `${w}-pot`, depth: 1 }]; }],
  ["an atlas sprite name", "throat", (t, w) => { t.scenes.s1.atlas = { src: `art/creatures/${w}-cutter.webp`, frames: 8, cols: 4, frameW: 10, frameH: 10, fps: 8, stillFrame: 0, revealInLampOnly: true }; }],
  ["a clip file name", "boiled", (t, w) => { t.scenes.s1.clips = [{ src: `clips/${w}.webm`, poster: "clips/p.webp", bytes: 10, durationSec: 2, loop: true, maskedByLamp: true, beat: 3 }]; }],
  ["a clip poster", "cut", (t, w) => { t.scenes.s1.clips = [{ src: "clips/a.webm", poster: `clips/${w}.webp`, bytes: 10, durationSec: 2, loop: true, maskedByLamp: true, beat: 3 }]; }],
  ["a hotspot id", "throat", (t, w) => { t.beats[2].hotspots = [{ id: `${w}-spot`, x: 0.5, y: 0.5, r: 0.1, label: { ha: "Wuri", en: "A place" }, note: "A place." }]; }],
  ["a hotspot English label", "Eyes in the milk", (t, w) => { t.beats[2].hotspots = [{ id: "h1", x: 0.5, y: 0.5, r: 0.1, label: { ha: "Wuri", en: w }, note: "A place." }]; }],
  ["a hotspot note", "boiled", (t, w) => { t.beats[2].hotspots = [{ id: "h1", x: 0.5, y: 0.5, r: 0.1, label: { ha: "Wuri", en: "A place" }, note: `The ${w} one.` }]; }],
  ["a word note", "eyes in the milk", (t, w) => { t.beats[2].notes = [{ w: "abu", pos: "n", gloss: w, diff1913: "" }]; }],
];

for (const level of ["gentle", "night", "full-dark", "nightmare"]) {
  for (const [what, word, apply] of DENIED) {
    test(`at ${level}: ${what} naming "${word}" fails`, () => {
      const r = run(makeRoot((t) => { t.fright.level = level; if (level === "gentle") { t.fright.events = []; } apply(t, word); return t; }));
      assert.equal(r.status, 1, r.stdout);
      assert.ok(staging(r).length >= 1, r.stdout);
      assert.ok(staging(r).every((l) => l.includes("baby-witch-town.json")), r.stdout);
    });
  }
}

test("the telling itself is not checked: a beat that says throat is the source text, not a plate", () => {
  const r = run(makeRoot((t) => { t.beats[0].en = "The throat, the milk, the pot that boiled."; return t; }));
  assert.deepEqual(staging(r), [], r.stdout);
});

test("another tale may name these words in a scene alt: the rule is for baby-witch-town only", () => {
  const r = run(makeRoot((t) => { t.scenes.s1.alt = "A boiled pot."; return t; }, { slug: "dread-fixture" }));
  assert.deepEqual(staging(r), [], r.stdout);
});

test("the fault names the check, the path and the matched word", () => {
  const r = run(makeRoot((t) => { t.scenes.s1.alt = "The throat."; return t; }));
  assert.ok(staging(r).some((l) => /scenes\.s1\.alt/.test(l) && /throat/i.test(l)), r.stdout);
});
