// TATSU-R2.3, TATSU-P3 (task 1.4): every non-null beat.audio path starts with audio/<slug>/ and its kind
// matches the file name and the narrator label. One tale's audio is never another tale's.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkAudioOwnership, checkAudioOwnershipDir } from "./../lib/audio-ownership.mjs";

const beat = (n, audio) => ({ n, audio });
const syn = (slug, n) => ({ src: `audio/${slug}/${String(n).padStart(2, "0")}.synthetic.opus`, kind: "synthetic", durationSec: 3 });
const hum = (slug, n) => ({ src: `audio/${slug}/${String(n).padStart(2, "0")}.opus`, kind: "human", durationSec: 3 });
const tale = (slug, beats, narrator = { name: "No narration yet", dialect: null, year: 1914 }) => ({ slug, id: slug, narrator, beats });
const paths = (r) => r.faults.map((f) => f.path);

test("a tale with no audio, or only null audio, is clean", () => {
  assert.deepEqual(checkAudioOwnership(tale("auta-dodo", [beat(1, null), beat(2, null)])), { ok: true, faults: [] });
});

test("synthetic audio under its own slug passes", () => {
  const r = checkAudioOwnership(tale("auta-dodo", [beat(1, syn("auta-dodo", 1)), beat(2, syn("auta-dodo", 2))]));
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});

test("legacy spitch kind with a .spitch.opus name passes", () => {
  const a = { src: "audio/auta-dodo/01.spitch.opus", kind: "spitch", durationSec: 2 };
  assert.equal(checkAudioOwnership(tale("auta-dodo", [beat(1, a)])).ok, true);
});

test("human audio needs a named narrator, not the placeholder", () => {
  const bad = checkAudioOwnership(tale("auta-dodo", [beat(1, hum("auta-dodo", 1))]));
  assert.equal(bad.ok, false);
  assert.match(bad.faults[0].message, /narrator/i);
  const good = checkAudioOwnership(tale("auta-dodo", [beat(1, hum("auta-dodo", 1))], { name: "A. Narrator", dialect: "Kano", year: 2026 }));
  assert.equal(good.ok, true, JSON.stringify(good.faults));
});

test("another tale's path is refused and named as such", () => {
  const r = checkAudioOwnership(tale("auta-dodo", [beat(1, syn("gizo-greedy-birds", 1))]));
  assert.equal(r.ok, false);
  assert.deepEqual(paths(r), ["beats.0.audio.src"]);
  assert.match(r.faults[0].message, /another tale/);
});

test("a path that only starts like the slug is refused (prefix trap)", () => {
  const a = { src: "audio/auta-dodo-2/01.synthetic.opus", kind: "synthetic", durationSec: 1 };
  assert.equal(checkAudioOwnership(tale("auta-dodo", [beat(1, a)])).ok, false);
});

test("a traversal or absolute path is refused", () => {
  for (const src of ["audio/auta-dodo/../gizo-greedy-birds/01.synthetic.opus", "/audio/auta-dodo/01.synthetic.opus", "audio\\auta-dodo\\01.synthetic.opus"]) {
    const a = { src, kind: "synthetic", durationSec: 1 };
    assert.equal(checkAudioOwnership(tale("auta-dodo", [beat(1, a)])).ok, false, src);
  }
});

test("kind must match the file name", () => {
  const a = { src: "audio/auta-dodo/01.opus", kind: "synthetic", durationSec: 1 };
  const b = { src: "audio/auta-dodo/02.synthetic.opus", kind: "human", durationSec: 1 };
  const r = checkAudioOwnership(tale("auta-dodo", [beat(1, a), beat(2, b)], { name: "A. Narrator", dialect: null, year: 2026 }));
  assert.equal(r.ok, false);
  assert.ok(paths(r).includes("beats.0.audio.kind") && paths(r).includes("beats.1.audio.kind"), JSON.stringify(paths(r)));
});

test("an unknown kind is refused", () => {
  const a = { src: "audio/auta-dodo/01.opus", kind: "robot", durationSec: 1 };
  assert.equal(checkAudioOwnership(tale("auta-dodo", [beat(1, a)])).ok, false);
});

test("the file number must be the beat number", () => {
  const r = checkAudioOwnership(tale("auta-dodo", [beat(1, syn("auta-dodo", 2))]));
  assert.equal(r.ok, false);
  assert.ok(paths(r).includes("beats.0.audio.src"));
});

test("two kinds in one tale are refused (never mixed without saying so)", () => {
  const r = checkAudioOwnership(tale("auta-dodo", [beat(1, syn("auta-dodo", 1)), beat(2, hum("auta-dodo", 2))], { name: "A. Narrator", dialect: null, year: 2026 }));
  assert.equal(r.ok, false);
  assert.ok(r.faults.some((f) => /mix/i.test(f.message)));
});

test("a missing slug or beats list fails closed", () => {
  assert.equal(checkAudioOwnership({ beats: [beat(1, syn("a", 1))] }).ok, false);
  assert.equal(checkAudioOwnership(null).ok, false);
});

test("the directory check reads every tale file and reports the file name", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "own-"));
  fs.writeFileSync(path.join(dir, "auta-dodo.json"), JSON.stringify(tale("auta-dodo", [beat(1, syn("auta-dodo", 1))])));
  fs.writeFileSync(path.join(dir, "gizo-greedy-birds.json"), JSON.stringify(tale("gizo-greedy-birds", [beat(1, syn("auta-dodo", 1))])));
  const r = checkAudioOwnershipDir(dir);
  assert.equal(r.ok, false);
  assert.equal(r.faults.length, 1);
  assert.equal(r.faults[0].file, "gizo-greedy-birds.json");
});

test("the shipped tales pass", () => {
  const dir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..", "..", "public", "data", "tales");
  const r = checkAudioOwnershipDir(dir);
  assert.equal(r.ok, true, JSON.stringify(r.faults));
});
