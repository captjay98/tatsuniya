// An agent-checked transcript is never a human-proofread one (honesty rules; owner approval 23 Nov 2026 to build S4 from
// corpus/clean/auta-dodo.json with owner and Hausa-reader sign-off deferred to S10). Fixture text is test text.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { provenanceLabel, DRAFT_LABEL } from "../../src/lib/tale-status.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

const AGENT = { by: "agent-checked (agent-vision)", date: "2026-11-23", against: "scan cu31924026919518 leaf 166 (HA p. 151)" };

// ---- the real clean file --------------------------------------------------------------------------------------------
const cleanPath = path.join(repo, "corpus/clean/auta-dodo.json");
const readClean = () => JSON.parse(fs.readFileSync(cleanPath, "utf8"));
const hausa = (c) => c.paragraphs.map((p) => p.colonial1913).join("\n");
const english = (c) => c.paragraphs.map((p) => p.en).join("\n");

// Remove the three `todo` options below when the owner writes corpus/clean/auta-dodo.json (blocker auta-dodo-clean-file).
const WAITING = { todo: "waiting for owner-written corpus/clean/auta-dodo.json, blocker auta-dodo-clean-file" };

test("corpus/clean/auta-dodo.json exists, has 7 numbered paragraphs and every record says agent-checked", WAITING, () => {
  const c = readClean();
  assert.equal(c.slug, "auta-dodo");
  assert.deepEqual(c.paragraphs.map((p) => p.n), [1, 2, 3, 4, 5, 6, 7]);
  for (const p of c.paragraphs) {
    assert.match(p.proofread.by, /agent-checked/);
    assert.match(p.proofread.by, /agent-vision/);
    assert.equal(p.proofread.date, "2026-11-23");
    assert.match(p.proofread.against, /scan|leaf/);
    assert.doesNotMatch(JSON.stringify(p.proofread), /Jamal|Umar|human|reviewed/i);
    assert.match(p.page, /EN pp?\. \d+.*HA pp?\. \d+|HA pp?\. \d+.*EN pp?\. \d+/);
  }
});

test("the six certain Hausa fixes and the three likely English fixes are applied, nothing else; mai-kissa is left as OCR has it", WAITING, () => {
  const c = readClean();
  const ha = hausa(c);
  for (const bad of ["ya 20,", "Nine ka", "a ida", "tafii", "gaDodo", ". .", "Aka tafii"]) assert.ok(!ha.includes(bad), `still has ${bad}`);
  for (const good of ["ya zo, ya kwanta", "Ni ne ka", "a gida.", "Ku taffi", "ya ga Dodo ba rai", "Aka taffi"]) assert.ok(ha.includes(good), `missing ${good}`);
  assert.ok(ha.includes("maikissa"), "mai-kissa must stay as the OCR has it");
  assert.ok(!ha.includes("mai-kissa"));
  assert.ok(ha.includes("tsofuwa") && ha.includes("che ") && ha.includes("wanni"), "print spellings are kept");
  const en = english(c);
  assert.ok(en.includes("grain-binns (1)") && en.includes("Sa(r)rikin Karma") && en.includes("lifeless"));
  for (const bad of ["(i)", "Sa{r)", "rikiii", "life- ", "4IO", "HAUSA SUPERSTITIONS"]) assert.ok(!en.includes(bad), `English still has ${bad}`);
  assert.ok(en.includes("[But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]"));
  assert.ok(!/Barra|Kuhum/.test(en), "the variant belongs to notes, not the telling");
  // the print's paragraph 5 and 6 are two paragraphs (OCR ran them together)
  assert.ok(c.paragraphs[4].colonial1913.endsWith("a gida."));
  assert.ok(c.paragraphs[5].colonial1913.startsWith("Sarikin gari da safi"));
});

test("the change list names all nine fixes and the open question; the paragraph 7 page is HA p. 152", WAITING, () => {
  const c = readClean();
  assert.equal(c.changes.length, 9);
  assert.equal(c.changes.filter((x) => x.lang === "ha").length, 6);
  assert.equal(c.changes.filter((x) => x.lang === "en").length, 3);
  assert.ok(c.changes.every((x) => x.from && x.to && x.page && x.confidence));
  assert.equal(c.changes.filter((x) => x.confidence === "certain").length, 6);
  assert.equal(c.changes.filter((x) => x.confidence === "likely").length, 3);
  assert.ok(c.openQuestions.some((q) => /mai-kissa/.test(q) && /Hausa reader/i.test(q)));
  assert.match(c.paragraphs[6].page, /HA p\. 152/);
  assert.equal(c.status, "agent-checked");
});

// ---- the pipeline treats an agent record as agent-checked ------------------------------------------------------------
const CANDIDATES = [{ id: "test-tale", title: "The Test Tale", cast: "x", source: "Tremearne, Hausa Superstitions and Customs (1913), story 86 (Hausa text: Hausa Folk-Tales, 1914, story 86)", archive: "https://archive.org/details/cu31924026472278", flags: ["killing"], night: 2, age: "10+", launch: "locked" }];
const LAUNCH = { tales: { "test-tale": { frightLevel: "full-dark", isChant: false, title: { ha: "Gwajin Labari" } } } };
const TRANSCRIPT = (proofread) => ({
  slug: "test-tale",
  paragraphs: [{ n: 1, page: "HA p. 151 · EN p. 409", colonial1913: "Wani yaro ya che \u201cIna?\u201d Ya tafi.", en: "A boy said \u201cWhere?\u201d He went.", proofread }],
  editorialNotes: [],
});

function compileWith(proofread) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "agent-checked-"));
  cleanup.push(root);
  fs.cpSync(path.join(repo, "config"), path.join(root, "config"), { recursive: true });
  fs.mkdirSync(path.join(root, "corpus/clean"), { recursive: true });
  fs.writeFileSync(path.join(root, "corpus/candidates.json"), JSON.stringify(CANDIDATES));
  fs.writeFileSync(path.join(root, "corpus/launch.json"), JSON.stringify(LAUNCH));
  fs.writeFileSync(path.join(root, "corpus/clean/test-tale.json"), JSON.stringify(TRANSCRIPT(proofread)));
  fs.writeFileSync(path.join(root, "corpus/clean/test-tale.boko.md"), "1: che -> ce\n");
  const r = spawnSync("node", [path.join(repo, "scripts/compile-tales.mjs"), "--root", root, "--tale", "test-tale"], { encoding: "utf8" });
  return { root, r };
}

test("compile-tales: an agent-checked record stays Modern Boko draft, says agent-checked, never human-proofread", () => {
  const { root, r } = compileWith(AGENT);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const t = JSON.parse(fs.readFileSync(path.join(root, "public/data/tales/test-tale.json"), "utf8"));
  assert.equal(t.status, "retelling-draft");
  assert.equal(t.review.status, "retelling-draft");
  assert.equal(t.review.needsNativeReview, true);
  assert.equal(t.review.by, null);
  assert.equal(t.review.date, null);
  assert.equal(provenanceLabel(t), DRAFT_LABEL);
  assert.match(t.review.note, /agent-checked/);
  assert.match(t.review.note, /not human-proofread/i);
});

test("compile-tales: a named human record is not described as agent-checked", () => {
  const { root, r } = compileWith({ by: "Test Reader", date: "2026-11-23", against: "leaf 166" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const t = JSON.parse(fs.readFileSync(path.join(root, "public/data/tales/test-tale.json"), "utf8"));
  assert.doesNotMatch(t.review.note, /agent-checked|not human-proofread/i);
  assert.equal(t.review.needsNativeReview, true);
});

test("verify-tales passes the compiled agent-checked tale as a draft", () => {
  const { root, r } = compileWith(AGENT);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  fs.mkdirSync(path.join(root, "src"), { recursive: true });
  fs.symlinkSync(path.join(repo, "src/styles"), path.join(root, "src/styles"));
  fs.symlinkSync(path.join(repo, "public/fonts"), path.join(root, "public/fonts"));
  const v = spawnSync("node", [path.join(repo, "scripts/verify-tales.mjs"), "--root", root], { encoding: "utf8" });
  assert.doesNotMatch(v.stdout, /review|proofread|complete/i, v.stdout);
});

test("provenanceLabel: an agent name can never lift Modern Boko draft, even with a date and needsNativeReview false", () => {
  for (const by of ["agent-vision", "agent-checked (agent-vision)", "Agent", "agent"]) {
    for (const status of ["proofread", "reviewed", "complete"]) {
      assert.equal(provenanceLabel({ review: { status, by, date: "2026-11-23", needsNativeReview: false } }), DRAFT_LABEL, `${status} by ${by}`);
    }
  }
  assert.equal(provenanceLabel({ review: { status: "reviewed", by: "Jamal Ibrahim Umar", date: "2026-11-23", needsNativeReview: false } }), "Modern Boko");
});
