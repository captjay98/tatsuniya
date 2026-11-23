// CORP 3.2 (CORP-R2.6, R2.7, R3.2, R3.7; properties CORP-P2, P3, P10): scripts/compile-tales.mjs for one tale.
// Fixture text below is test text, not folk-tale text. Each case builds a temp repo root and passes --root.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { validateTale } from "../../src/lib/tale-schema.js";
import { checkNumbering, checkWordParity, checkNfc } from "../../src/lib/tale-checks.js";
import { haHash, tokenise } from "../../src/lib/tale-core.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(repo, "scripts/compile-tales.mjs");
const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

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
const CANDIDATES = [
  { id: "test-tale", title: "The Test Tale", cast: "x", source: "Tremearne, Hausa Superstitions and Customs (1913), story 86 (Hausa text: Hausa Folk-Tales, 1914, story 86)", archive: "https://archive.org/details/cu31924026472278", flags: ["killing", "death"], night: 2, age: "10+", launch: "locked" },
  { id: "other-tale", title: "Other", source: "Tremearne, Hausa Superstitions and Customs (1913), story 1", archive: "https://archive.org/details/cu31924026472278", flags: [], night: 1, age: "4+", launch: null },
];
const LAUNCH = { tales: { "test-tale": { frightLevel: "full-dark", isChant: false, title: { ha: "Gwajin Labari" } } } };

function makeRoot(over = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "compile-tales-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  fs.mkdirSync(path.join(root, "corpus/clean"), { recursive: true });
  const w = (rel, v) => fs.writeFileSync(path.join(root, rel), typeof v === "string" ? v : JSON.stringify(v, null, 2));
  w("corpus/candidates.json", over.candidates ?? CANDIDATES);
  w("corpus/launch.json", over.launch ?? LAUNCH);
  if (over.transcript !== null) w("corpus/clean/test-tale.json", over.transcript ?? TRANSCRIPT);
  if (over.boko !== null) w("corpus/clean/test-tale.boko.md", over.boko ?? BOKO);
  return root;
}
const run = (root, ...args) => spawnSync("node", [script, "--root", root, ...args], { encoding: "utf8" });
const out = (root) => path.join(root, "public/data/tales/test-tale.json");

test("compiles one tale: beats of 1 to 3 sentences, golden join, hash, fright block, valid schema v2", () => {
  const root = makeRoot();
  const r = run(root, "--tale", "test-tale");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const t = JSON.parse(fs.readFileSync(out(root), "utf8"));
  assert.deepEqual(validateTale(t), { ok: true, errors: [] });
  assert.deepEqual([checkNumbering(t), checkWordParity(t), checkNfc(t)].flat(), []);
  assert.equal(t.beats.length, 3); // 4 sentences -> 3 + 1, then the one-sentence paragraph
  // golden join: colonial1913 of a paragraph's beats joined with a space is the transcript paragraph
  assert.equal(t.beats[0].colonial1913 + " " + t.beats[1].colonial1913, TRANSCRIPT.paragraphs[0].colonial1913);
  assert.equal(t.beats[2].colonial1913, TRANSCRIPT.paragraphs[1].colonial1913);
  assert.equal(t.beats[0].en, "A boy said \u201cWhere?\u201d He went. He came back.");
  assert.deepEqual(t.beats.map((b) => b.sourcePage), ["HA p. 151 · EN p. 409", "HA p. 151 · EN p. 409", "HA p. 152 · EN p. 410"]);
  // Modern Boko from the change list: same words in order, a listed word-division fix adds one token
  assert.equal(t.beats[0].ha, "Wani yaro ya ce \u201cIna?\u201d Ya tafi. Ya dawo.");
  assert.equal(t.beats[2].ha, "A cikin gari ya waye.");
  assert.equal(tokenise(t.beats[2].ha).length, tokenise(t.beats[2].colonial1913).length + 1);
  assert.equal(t.review.haSha256, haHash(t.beats));
  assert.equal(t.review.status, "retelling-draft");
  assert.equal(t.review.needsNativeReview, true);
  assert.equal(t.fright.level, "full-dark");
  assert.deepEqual(t.contentNotes, ["killing", "death"]);
  assert.equal(t.fright.dread.length, 3);
  assert.equal("age" in t, false);
  assert.equal("shock" in t.fright, false);
  assert.equal(t.source.collection, "tremearne-1913-1914");
  assert.equal(t.source.pages, "EN pp. 409-410 · HA pp. 151-152");
  assert.deepEqual(t.source.editorialNotes, TRANSCRIPT.editorialNotes);
  assert.deepEqual([t.title, t.number, t.roman, t.night], [{ ha: "Gwajin Labari", en: "The Test Tale" }, 86, "LXXXVI", 2]);
  assert.match(r.stdout, /placeholder/i);
});

test("is deterministic: a second run is byte-identical and --check passes; a changed file fails --check", () => {
  const root = makeRoot();
  assert.equal(run(root, "--tale", "test-tale").status, 0);
  const first = fs.readFileSync(out(root), "utf8");
  assert.equal(run(root, "--tale", "test-tale").status, 0);
  assert.equal(fs.readFileSync(out(root), "utf8"), first);
  assert.equal(run(root, "--tale", "test-tale", "--check").status, 0);
  fs.writeFileSync(out(root), first.replace("Wani", "Wanni"));
  const bad = run(root, "--tale", "test-tale", "--check");
  assert.equal(bad.status, 1);
  assert.match(bad.stdout + bad.stderr, /differs/);
  assert.equal(fs.readFileSync(out(root), "utf8"), first.replace("Wani", "Wanni"), "--check never writes");
});

test("a missing clean transcript exits 1 and names the file; nothing is compiled from raw candidates", () => {
  const root = makeRoot({ transcript: null });
  const r = run(root, "--tale", "test-tale");
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /corpus\/clean\/test-tale\.json/);
  assert.equal(fs.existsSync(out(root)), false);
});

test("a paragraph without a proofread record exits 1 and names the paragraph", () => {
  const t = structuredClone(TRANSCRIPT);
  delete t.paragraphs[1].proofread;
  const r = run(makeRoot({ transcript: t }), "--tale", "test-tale");
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /paragraph 2.*proofread/);
});

test("a paragraph the golden join cannot represent exits 1 (blank line or edge whitespace inside it)", () => {
  for (const bad of ["One.\n\nTwo.", " One.", "One. "]) {
    const t = structuredClone(TRANSCRIPT);
    t.paragraphs[1].colonial1913 = bad;
    const r = run(makeRoot({ transcript: t }), "--tale", "test-tale");
    assert.equal(r.status, 1, JSON.stringify(bad));
    assert.match(r.stdout + r.stderr, /golden/i);
  }
});

test("a long paragraph whose English cannot be aligned sentence for sentence exits 1", () => {
  const t = structuredClone(TRANSCRIPT);
  t.paragraphs[0].en = "A boy said \u201cWhere?\u201d He went and came back and sat.";
  const r = run(makeRoot({ transcript: t }), "--tale", "test-tale");
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /paragraph 1.*sentence/);
});

test("the change list is checked: a missing list, an unused change and a multi-word print form exit 1", () => {
  assert.equal(run(makeRoot({ boko: null }), "--tale", "test-tale").status, 1);
  const unused = run(makeRoot({ boko: "1: nowhere -> anywhere\n2: (none)\n3: Chikkin -> A cikin\n" }), "--tale", "test-tale");
  assert.equal(unused.status, 1);
  assert.match(unused.stdout + unused.stderr, /beat 1.*nowhere/);
  const multi = run(makeRoot({ boko: "1: che ya -> ce ya\n2: (none)\n3: (none)\n" }), "--tale", "test-tale");
  assert.equal(multi.status, 1);
  const short = run(makeRoot({ boko: "1: che -> ce\n2: (none)\n" }), "--tale", "test-tale");
  assert.equal(short.status, 1);
  assert.match(short.stdout + short.stderr, /beat 3/);
});

test("a tale that is not in the launch set is refused (reserve or null launch), and a missing level fails closed", () => {
  const r = run(makeRoot(), "--tale", "other-tale");
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /other-tale/);
  const noLevel = run(makeRoot({ launch: { tales: { "test-tale": { title: { ha: "x" } } } } }), "--tale", "test-tale");
  assert.equal(noLevel.status, 1);
  assert.match(noLevel.stdout + noLevel.stderr, /frightLevel/);
});

test("usage errors exit 2: no --tale yet, an unknown flag, a missing root", () => {
  assert.equal(run(makeRoot()).status, 2);
  assert.equal(run(makeRoot(), "--tale", "test-tale", "--nope").status, 2);
  assert.equal(run(path.join(os.tmpdir(), "no-such-root-compile-tales"), "--tale", "test-tale").status, 2);
});
