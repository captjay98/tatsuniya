// READ 7.1 (READ-P27, READ-R14.1, READ-R14.3). Run: node --test scripts/tests/viewport-units.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { findBareDynamicUnits } from "../check-viewport-units.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const script = path.join(root, "scripts/check-viewport-units.mjs");

test("a dvh declaration with a preceding vh fallback of the same property passes", () => {
  assert.deepEqual(findBareDynamicUnits(".a { height: 100vh; height: 100dvh; }"), []);
  assert.deepEqual(findBareDynamicUnits(".a { max-height: min(88vh, 820px); max-height: min(88dvh, 820px); }"), []);
  assert.deepEqual(findBareDynamicUnits(".a { height: 100%; height: 100svh; }"), []);
});

test("a bare dvh, svh or lvh is reported with its selector and property", () => {
  const out = findBareDynamicUnits(".stage { height: 100dvh; }\n.b { min-height: 50svh; }\n.c { width: 10lvh; }");
  assert.equal(out.length, 3);
  assert.match(out[0].selector, /\.stage/);
  assert.equal(out[0].property, "height");
});

test("the fallback must come before, and be for the same property", () => {
  assert.equal(findBareDynamicUnits(".a { height: 100dvh; height: 100vh; }").length, 1);
  assert.equal(findBareDynamicUnits(".a { width: 100vh; height: 100dvh; }").length, 1);
});

test("declarations inside @media and @supports blocks are checked by their own rule", () => {
  assert.deepEqual(findBareDynamicUnits("@media (max-width: 480px) { .a { height: 100vh; height: 100dvh; } }"), []);
  assert.equal(findBareDynamicUnits("@media (max-width: 480px) { .a { height: 100dvh; } }").length, 1);
});

test("comments are ignored", () => {
  assert.deepEqual(findBareDynamicUnits("/* height: 100dvh; */ .a { height: 100vh; }"), []);
});

test("a vh inside a dvh word is not mistaken for a fallback", () => {
  assert.equal(findBareDynamicUnits(".a { height: 100dvh; margin: 0; }").length, 1);
});

function run(args) {
  return spawnSync(process.execPath, [script, ...args], { encoding: "utf8" });
}

test("CLI exits 0 on a clean file, 1 on a bare unit, 2 on a missing path", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "vu-"));
  const good = path.join(dir, "good.css");
  const bad = path.join(dir, "bad.css");
  fs.writeFileSync(good, ".a { height: 100vh; height: 100dvh; }");
  fs.writeFileSync(bad, ".a { height: 100dvh; }");
  assert.equal(run([good]).status, 0);
  const r = run([bad]);
  assert.equal(r.status, 1);
  assert.match(r.stdout + r.stderr, /bad\.css/);
  assert.equal(run([path.join(dir, "nope.css")]).status, 2);
});

test("the stylesheets under src/ pass the check", () => {
  const r = run([path.join(root, "src")]);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});
