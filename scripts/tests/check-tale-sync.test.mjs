// CORP 1.7 (CORP-R7.8, CORP-R3.2; property CORP-P14): scripts/check-tale-sync.mjs hashes the trimmed-join of CORP-R3.2,
// covers every tale file (public/data/tales and the mock), and fails on one changed byte of a JSON or an inline fallback.
// Each case builds a tiny repo root in a temp dir (--root), so the real tales are never touched.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { haHash } from "../../src/lib/tale-core.js";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(repo, "scripts/check-tale-sync.mjs");
const PREFIX = "window.TATSUNIYA_INITIAL_TALE = ";

function tale(slug, ha = ["Wani ɗan sarki.", "Ya ga dodo."]) {
  const beats = ha.map((h, i) => ({ n: i + 1, ha: h, colonial1913: h, en: "E.", words: h.split(/\s+/).map((w) => ({ w, t0: 0, t1: 0.1 })) }));
  return { schemaVersion: 2, id: slug, slug, beats, review: { haSha256: haHash(beats) } };
}
const inline = (t) => `${PREFIX}${JSON.stringify(t, null, 2)};\n`;

function makeRoot(files) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "tale-sync-"));
  for (const [rel, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  }
  return root;
}
const run = (root) => spawnSync(process.execPath, [script, "--root", root], { encoding: "utf8" });
const clean = () => {
  const a = tale("alpha");
  const b = tale("beta", ["Ya tafi.", "Ya dawo."]);
  return {
    "public/data/tales/alpha.json": JSON.stringify(a, null, 2),
    "public/data/tales/index.json": "[]",
    "public/data/tales/beta.json": JSON.stringify(b, null, 2),
    "public/data/tales/beta-inline.js": inline(b),
  };
};

test("a clean root passes and names every tale file it checked", () => {
  const r = run(makeRoot(clean()));
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /alpha\.json/);
  assert.match(r.stdout, /beta\.json/);
  assert.doesNotMatch(r.stdout, /index\.json/);
});

test("the hash is the trimmed join: a stored hash of the untrimmed join fails (TATSU-SI-3)", () => {
  const t = tale("alpha", ["  Wani ɗan sarki.  ", "Ya ga dodo."]);
  // haHash trims; the old script did not. Store the trimmed hash: passes. Store the untrimmed one: fails.
  const files = { "public/data/tales/alpha.json": JSON.stringify(t, null, 2) };
  assert.equal(run(makeRoot(files)).status, 0);
  const bad = structuredClone(t);
  bad.review.haSha256 = "0".repeat(64);
  const r = run(makeRoot({ "public/data/tales/alpha.json": JSON.stringify(bad, null, 2) }));
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /alpha\.json.*haSha256/s);
});

test("one changed byte of any tale's ha fails, in every tale file", () => {
  for (const name of ["alpha", "beta"]) {
    const files = clean();
    const key = `public/data/tales/${name}.json`;
    files[key] = files[key].replace("Ya ", "Yâ ");
    delete files["public/data/tales/beta-inline.js"];
    const r = run(makeRoot(files));
    assert.equal(r.status, 1, `${name}: ${r.stdout}`);
    assert.match(r.stdout + r.stderr, new RegExp(`${name}\\.json`));
  }
});

test("one changed byte of an inline fallback fails, including a whitespace byte", () => {
  for (const edit of [(s) => s.replace("Ya dawo.", "Ya dawo!"), (s) => s.replace('"id"', ' "id"'), (s) => s.trimEnd()]) {
    const files = clean();
    files["public/data/tales/beta-inline.js"] = edit(files["public/data/tales/beta-inline.js"]);
    const r = run(makeRoot(files));
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout + r.stderr, /beta-inline\.js/);
  }
});

test("a changed JSON with an untouched inline fallback fails", () => {
  const files = clean();
  const b = JSON.parse(files["public/data/tales/beta.json"]);
  b.beats[0].en = "Changed.";
  files["public/data/tales/beta.json"] = JSON.stringify(b, null, 2);
  assert.equal(run(makeRoot(files)).status, 1);
});

test("a malformed JSON or a missing --root exits 2", () => {
  const files = clean();
  files["public/data/tales/alpha.json"] = "{ not json";
  assert.equal(run(makeRoot(files)).status, 2);
  assert.equal(run(path.join(os.tmpdir(), "no-such-root-xyz")).status, 2);
});

test("the real repo passes", () => {
  const r = spawnSync(process.execPath, [script], { encoding: "utf8", cwd: repo });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
