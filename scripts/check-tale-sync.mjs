#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const jsonPath = path.join(rootDir, "mocks/theater/data/tales/86-auta-da-dodo.json");
const inlinePath = path.join(rootDir, "mocks/theater/data/tales/86-auta-da-dodo-inline.js");
const sourceMdPath = path.join(rootDir, "corpus/candidates/auta-dodo.md");

const tale = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
const inlineRaw = fs.readFileSync(inlinePath, "utf8").trim();
const prefix = "window.TATSUNIYA_INITIAL_TALE = ";
assert.ok(inlineRaw.startsWith(prefix) && inlineRaw.endsWith(";"), "Inline JS must wrap window.TATSUNIYA_INITIAL_TALE = ...;");
const inlineObj = JSON.parse(inlineRaw.slice(prefix.length, -1));

// 1. Verify inline JS equals JSON
assert.deepStrictEqual(inlineObj, tale, "86-auta-da-dodo-inline.js must equal 86-auta-da-dodo.json");

// 2. Verify real SHA-256 of beat Hausa strings
const expectedSha = crypto
  .createHash("sha256")
  .update(tale.beats.map((b) => b.ha).join("\n"), "utf8")
  .digest("hex");
assert.match(tale.review?.haSha256 || "", /^[0-9a-f]{64}$/, "haSha256 must be a 64-char hex SHA-256 digest");
assert.strictEqual(tale.review.haSha256, expectedSha, "haSha256 must match SHA-256 of beat.ha strings");

// 3. Verify no cross-tale audio clip on auta-dodo
for (const beat of tale.beats) {
  assert.ok(!String(beat.audio || "").includes("29/02.wav"), `Beat ${beat.n} must not reference audio/29/02.wav`);
  assert.ok(!beat.ha.includes("..."), `Beat ${beat.n} ha must not contain '...' omissions`);
  assert.ok(!beat.colonial1913.includes("..."), `Beat ${beat.n} colonial1913 must not contain '...' omissions`);
  assert.ok(!beat.en.includes("..."), `Beat ${beat.n} en must not contain '...' omissions`);
  const haTokens = beat.ha.split(/\s+/).filter(Boolean);
  const wordTokens = beat.words.map((w) => w.w);
  assert.deepStrictEqual(wordTokens, haTokens, `Beat ${beat.n} words[] must cover 100% of beat.ha tokens`);
}

// 4. Verify 100% token coverage of the 1914 Hausa main telling in corpus/candidates/auta-dodo.md
const md = fs.readFileSync(sourceMdPath, "utf8");
const haSection = md.split("## Hausa (original 1914 spelling, OCR)")[1].trim();
const srcParas = haSection.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
const tokenize = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9ɓɗƙƴ’'-]+/gi, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

assert.strictEqual(tale.beats.length, srcParas.length, "Beat count must match the 6 main-telling paragraphs");
let matched = 0;
let total = 0;
srcParas.forEach((p, idx) => {
  const srcTokens = tokenize(p);
  const beatTokens = tokenize(tale.beats[idx].colonial1913);
  total += srcTokens.length;
  assert.deepStrictEqual(beatTokens, srcTokens, `Beat ${idx + 1} colonial1913 must match 100% of source paragraph ${idx + 1}`);
  matched += beatTokens.length;
});

// 5. Verify English main-telling completeness & bracketed tail sentence placement
assert.ok(
  tale.beats[3].en.includes("[But Auta went out during the night and cut off Dodo's tail, and hid it in the house.]"),
  "Bracketed tail sentence must sit in Beat 4 (matching 1913 English source)"
);
for (let i = 0; i < tale.beats.length; i++) {
  if (i !== 3) {
    assert.ok(!tale.beats[i].en.includes("[But Auta went out"), `Bracketed tail sentence must not be duplicated in Beat ${i + 1}`);
  }
}
assert.ok(
  tale.beats[4].en.includes("Go to where Dodo is, and see if he be alive or not, to him who has killed him I will give ten Slaves."),
  "Beat 5 English must include the King's order to his Soldiers"
);
assert.ok(
  tale.beats[5].ha.includes("To, ka tafi gidan, ka duba, idan yaro na nan, a zo da shi."),
  "Beat 6 Hausa must include 'To, ka tafi gidan, ka duba...'"
);

console.log(`PASS check-tale-sync: inline===JSON, haSha256=${expectedSha.slice(0, 12)}..., Hausa coverage=${matched}/${total} (100.0%)`);
