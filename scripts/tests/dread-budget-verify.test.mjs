// FRIGHT 3.4 (FRIGHT-R8.5, R8.1, R8.2; property FRIGHT-P18): verify-tales and the compiler fail a tale that is over its own
// dread budget or looser than the site ceilings, with a fixture pair of tale JSON (tests/fixtures/dread-budget/).
// Every number comes from config/fright.json, so changing a number there changes the verdict with no code change.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import { createHash } from "node:crypto";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const verify = path.join(repo, "scripts/verify-tales.mjs");
const compile = path.join(repo, "scripts/compile-tales.mjs");
const fixture = (name) => JSON.parse(fs.readFileSync(path.join(repo, "tests/fixtures/dread-budget", `${name}.json`), "utf8"));

const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

function verifyRoot(tale, patchConfig = (c) => c) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dread-verify-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  const cfgPath = path.join(root, "config/fright.json");
  fs.writeFileSync(cfgPath, JSON.stringify(patchConfig(JSON.parse(fs.readFileSync(cfgPath, "utf8"))), null, 2));
  fs.mkdirSync(path.join(root, "public/data/tales"), { recursive: true });
  fs.writeFileSync(path.join(root, "public/data/tales/dread-fixture.json"), JSON.stringify(tale, null, 2));
  fs.mkdirSync(path.join(root, "art/briefs"), { recursive: true }); // CORP 8.2: a compiled tale's scene brief must exist
  fs.writeFileSync(path.join(root, "art/briefs/dread-fixture.md"), "# Plate brief: dread-fixture\n");
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.symlinkSync(path.join(repo, "src/styles"), path.join(root, "src/styles"));
  fs.symlinkSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"));
  return root;
}
const runVerify = (root) => spawnSync("node", [verify, "--root", root], { encoding: "utf8" });
const frightLines = (r) => r.stdout.split("\n").filter((l) => l.includes("[fright]"));

test("the within fixture passes verify-tales with no fright fault", () => {
  const r = runVerify(verifyRoot(fixture("within")));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.deepEqual(frightLines(r), []);
});

test("the over fixture fails verify-tales and names each broken rule", () => {
  const r = runVerify(verifyRoot(fixture("over")));
  assert.equal(r.status, 1, r.stdout);
  const lines = frightLines(r).join("\n");
  assert.match(lines, /peaks: 5 is above maxPeaks 2/);
  assert.match(lines, /total score: 25 is above maxTotalScore 12/);
  assert.match(lines, /quiet start: peak on beat 1/);
  assert.match(lines, /quiet close: peak on the last beat 8/);
  assert.match(lines, /recovery: .*after the peak on beat 4/);
  assert.match(r.stdout, /dread-fixture\.json/);
});

test("a declared budget looser than the site ceilings fails, key by key", () => {
  const t = fixture("within");
  t.fright.budget = { peakThreshold: 3, maxPeaks: 4, maxTotalScore: 19, minRecoverySeconds: 7, maxVibrationPulses: 3 };
  const r = runVerify(verifyRoot(t));
  assert.equal(r.status, 1);
  const lines = frightLines(r).join("\n");
  for (const k of ["maxPeaks", "maxTotalScore", "maxVibrationPulses", "peakThreshold", "minRecoverySeconds"]) assert.match(lines, new RegExp(`budget\\.${k}`), k);
});

test("a stricter budget than the ceiling is allowed (a tale may be calmer, never looser)", () => {
  const t = fixture("within");
  t.fright.budget = { peakThreshold: 5, maxPeaks: 2, maxTotalScore: 12, minRecoverySeconds: 12, maxVibrationPulses: 0 };
  t.fright.events = [{ beat: 3, kind: "sound", score: 2 }];
  const r = runVerify(verifyRoot(t));
  assert.equal(r.status, 0, r.stdout);
});

test("scores and kinds outside range are rejected, and a missing budget fails", () => {
  const t = fixture("within");
  t.fright.events = [{ beat: 3, kind: "sound", score: 9 }, { beat: 3, kind: "smell", score: 2 }, { beat: 99, kind: "lamp", score: 2 }];
  const lines = frightLines(runVerify(verifyRoot(t))).join("\n");
  assert.match(lines, /score: 9 is not an integer 1 to 5/);
  assert.match(lines, /"smell" is not a known kind/);
  assert.match(lines, /beat: 99 is outside 1\.\.8/);
  const u = fixture("within");
  delete u.fright.budget;
  assert.ok(frightLines(runVerify(verifyRoot(u))).some((l) => /tale\.fright\.budget missing/.test(l)));
});

test("config drives the verdict: a lower ceiling or a wider quiet start fails the within fixture with no code change", () => {
  const ceil = runVerify(verifyRoot(fixture("within"), (c) => ({ ...c, ceilings: { ...c.ceilings, maxTotalScore: 9 } })));
  assert.equal(ceil.status, 1);
  assert.match(frightLines(ceil).join("\n"), /budget\.maxTotalScore: 12 is above the site ceiling 9/);
  const quiet = runVerify(verifyRoot(fixture("within"), (c) => ({ ...c, quietStartShare: 0.5 })));
  assert.equal(quiet.status, 1);
  assert.match(frightLines(quiet).join("\n"), /quiet start: peak on beat 4/);
  const rec = runVerify(verifyRoot(fixture("within"), (c) => ({ ...c, recoveryBeats: 3 })));
  assert.equal(rec.status, 1, "with three recovery beats the beat 7 event falls inside the window after the beat 4 peak");
  assert.match(frightLines(rec).join("\n"), /recovery: beat\(s\) 7 .*after the peak on beat 4/);
});

// ---- the compiler ----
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
const CANDIDATES = [{ id: "test-tale", title: "The Test Tale", cast: "x", source: "Tremearne, Hausa Superstitions and Customs (1913), story 86 (Hausa text: Hausa Folk-Tales, 1914, story 86)", archive: "https://archive.org/details/cu31924026472278", flags: ["killing", "death"], night: 2, age: "10+", launch: "locked" }];

function compileRoot(frightPatch, patchConfig = (c) => c) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "dread-compile-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  const cfgPath = path.join(root, "config/fright.json");
  fs.writeFileSync(cfgPath, JSON.stringify(patchConfig(JSON.parse(fs.readFileSync(cfgPath, "utf8"))), null, 2));
  fs.mkdirSync(path.join(root, "corpus/clean"), { recursive: true });
  const w = (rel, v) => fs.writeFileSync(path.join(root, rel), typeof v === "string" ? v : JSON.stringify(v, null, 2));
  w("corpus/candidates.json", CANDIDATES);
  w("corpus/launch.json", { tales: { "test-tale": { frightLevel: "full-dark", isChant: false, title: { ha: "Gwajin Labari" }, ...(frightPatch ? { fright: frightPatch } : {}) } } });
  w("corpus/clean/test-tale.json", TRANSCRIPT);
  w("corpus/clean/test-tale.boko.md", BOKO);
  return root;
}
const runCompile = (root) => spawnSync("node", [compile, "--root", root, "--tale", "test-tale"], { encoding: "utf8" });
const written = (root) => fs.existsSync(path.join(root, "public/data/tales/test-tale.json"));

test("the compiler accepts a tale within its budget and carries its events into the tale", () => {
  const root = compileRoot({ events: [{ beat: 2, kind: "sound", score: 2 }] });
  const r = runCompile(root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const tale = JSON.parse(fs.readFileSync(path.join(root, "public/data/tales/test-tale.json"), "utf8"));
  assert.deepEqual(tale.fright.events, [{ beat: 2, kind: "sound", score: 2 }]);
});

test("the compiler fails a tale over its own budget and writes nothing", () => {
  const root = compileRoot({ events: [{ beat: 1, kind: "sound", score: 5 }] });
  const r = runCompile(root);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /dread budget/);
  assert.match(r.stderr, /quiet start/);
  assert.equal(written(root), false);
});

test("the compiler fails a declared budget looser than the site ceilings", () => {
  const root = compileRoot({ budget: { maxPeaks: 9 } });
  const r = runCompile(root);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /budget\.maxPeaks: 9 is above the site ceiling 3/);
  assert.equal(written(root), false);
});

test("the compiler reads the ceilings from config, not a constant", () => {
  const root = compileRoot({ events: [{ beat: 2, kind: "sound", score: 2 }] }, (c) => ({ ...c, quietStartShare: 0.9, ceilings: { ...c.ceilings, maxTotalScore: 1 } }));
  const r = runCompile(root);
  // the default budget is min(8, ceiling): a lower ceiling lowers it, and a 2 point event is then over it
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stderr, /total score: 2 is above maxTotalScore 1/);
});

// ---- review round (F1, F2, F3, F10): the stricter reading of FRIGHT-R8 ----
// F1: recovery is measured in reading seconds (config `fastReadingWps`, a fast reader, so the cautious side), not only in beats.
// F10: the end of the tale is not recovery: a peak needs `recoveryBeats` beats after it. F2: the last beat (the hikima) carries no event scoring 2 or more.
function setHa(t, i, text) {
  const toks = text.split(/\s+/);
  Object.assign(t.beats[i], { ha: text, colonial1913: text, words: toks.map((w, k) => ({ w, t0: k * 0.3, t1: k * 0.3 + 0.25 })) });
  t.review.haSha256 = createHash("sha256").update(t.beats.map((b) => b.ha.trim()).join("\n"), "utf8").digest("hex");
}

test("F1: a peak followed by too few words before the next loud event fails on reading seconds, naming the seconds", () => {
  const t = fixture("within");
  setHa(t, 4, "Sai shiru ya yi.");
  setHa(t, 5, "Ya kunna fitila.");
  // beats 5 and 6 now hold 7 words: under 8 seconds at 4 words a second
  const r = runVerify(verifyRoot(t));
  assert.equal(r.status, 1, r.stdout);
  assert.match(frightLines(r).join("\n"), /recovery: about [\d.]+ s of reading after the peak on beat 4, below minRecoverySeconds 8/);
});

test("F1: the within fixture passes because the beats between hold 34 words, over 8 seconds at 4 words a second", () => {
  const r = runVerify(verifyRoot(fixture("within")));
  assert.equal(r.status, 0, r.stdout);
});

test("F1: the reading rate comes from config, so a slower assumed reader passes short beats with no code change", () => {
  const t = fixture("within");
  setHa(t, 4, "Sai shiru ya yi.");
  setHa(t, 5, "Ya kunna fitila.");
  const r = runVerify(verifyRoot(t, (c) => ({ ...c, fastReadingWps: 0.5 })));
  assert.equal(r.status, 0, r.stdout);
});

test("F10: a peak on the second-to-last beat fails because the end of the tale is not recovery", () => {
  const t = fixture("within");
  t.fright.events = [{ beat: 7, kind: "clip", score: 4 }];
  const r = runVerify(verifyRoot(t));
  assert.equal(r.status, 1, r.stdout);
  assert.match(frightLines(r).join("\n"), /quiet close: peak on beat 7 leaves fewer than 2 beats of recovery/);
});

// F2 (a score 2+ event on the closing beat) is not enforced: the ticked 1.5 test `DreadBudgetPropertyTest.ts:56` allows a
// score 3 event on the last beat, so the stricter reading is logged in docs/spec-issues.md for the owner instead.

test("F3: the four monster tales compile with the D19 budget 3 and 18; every other tale with 1 and 8", async () => {
  const { compileTale, parseBoko } = await import(path.join(repo, "src/lib/compile-tale.js"));
  const fright = JSON.parse(fs.readFileSync(path.join(repo, "config/fright.json"), "utf8"));
  const build = (slug) =>
    compileTale({
      candidate: { ...CANDIDATES[0], id: slug, kind: "why-story" },
      launchEntry: { frightLevel: "full-dark", isChant: false, title: { ha: "Gwaji" } },
      transcript: { ...TRANSCRIPT, slug },
      changes: parseBoko(BOKO),
      fright,
    }).tale.fright.budget;
  for (const slug of ["auta-dodo", "baby-witch-town", "dodo-magic-door", "cheated-death"]) {
    const b = build(slug);
    assert.equal(b.maxPeaks, 3, slug);
    assert.equal(b.maxTotalScore, 18, slug);
  }
  for (const slug of ["gizo-greedy-birds", "lion-leopard", "water-of-ladi"]) {
    const b = build(slug);
    assert.equal(b.maxPeaks, 1, slug);
    assert.equal(b.maxTotalScore, 8, slug);
  }
});
