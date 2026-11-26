// TATSU 3.6 (TATSU-R2.4, property TATSU-P10): no plot text without a source.
// The beats' colonial1913 and en, read in order, equal the cleaned transcript's paragraphs read in order, for every
// compiled tale; a seeded one-character edit to a beat fails the same comparison. Run: node --test scripts/tests/plot-text-sync.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const talesDir = path.join(root, "public/data/tales");
const cleanDir = path.join(root, "corpus/clean");
const norm = (s) => String(s).normalize("NFC").replace(/\s+/g, " ").trim();

/** First index where the two texts differ, or -1. */
export function firstDiff(a, b) {
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) if (a[i] !== b[i]) return i;
  return -1;
}
const beatsText = (tale, field) => norm(tale.beats.map((b) => b[field]).join(" "));
const sourceText = (clean, field) => norm(clean.paragraphs.map((p) => p[field]).join(" "));

const slugs = fs.existsSync(talesDir)
  ? fs.readdirSync(talesDir).filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => f.replace(/\.json$/, ""))
  : [];

test("the compiled tales are found (a missing folder must not pass silently)", () => {
  assert.ok(slugs.length >= 7, `found ${slugs.length} tales in public/data/tales`);
});

for (const slug of slugs) {
  const tale = JSON.parse(fs.readFileSync(path.join(talesDir, `${slug}.json`), "utf8"));
  const cleanPath = path.join(cleanDir, `${slug}.json`);

  test(`${slug}: every beat's print and English equal the cleaned source`, () => {
    assert.ok(fs.existsSync(cleanPath), `${slug}: corpus/clean/${slug}.json must exist`);
    const clean = JSON.parse(fs.readFileSync(cleanPath, "utf8"));
    for (const field of ["colonial1913", "en"]) {
      const a = beatsText(tale, field);
      const b = sourceText(clean, field);
      assert.equal(firstDiff(a, b), -1, `${slug} ${field} differs at ${firstDiff(a, b)}: ...${a.slice(Math.max(0, firstDiff(a, b) - 20), firstDiff(a, b) + 20)}...`);
    }
  });

  test(`${slug}: a seeded one-character edit to a beat fails the sync`, () => {
    const clean = JSON.parse(fs.readFileSync(cleanPath, "utf8"));
    for (const field of ["colonial1913", "en"]) {
      const edited = structuredClone(tale);
      const i = Math.floor(edited.beats.length / 2);
      edited.beats[i][field] = `${edited.beats[i][field]}x`;
      assert.notEqual(firstDiff(beatsText(edited, field), sourceText(clean, field)), -1, `${slug} ${field} edit was not caught`);
      const dropped = structuredClone(tale);
      dropped.beats.splice(i, 1);
      assert.notEqual(firstDiff(beatsText(dropped, field), sourceText(clean, field)), -1, `${slug} ${field} dropped beat was not caught`);
    }
  });
}
