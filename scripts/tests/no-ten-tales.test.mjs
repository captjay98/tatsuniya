// JUDGE 1.3 (JUDGE-R1.7, D22). Run: node --test scripts/tests/no-ten-tales.test.mjs
// Public wording is "seven tales, with more to come", never "ten tales". Scans the tour module and the public judge data.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const TEN = /\b(?:ten|10)\s+(?:launch\s+|folk[-\s])?(?:hausa\s+)?(?:folk[-\s])?(?:tales|stories)\b/i;

test("the matcher catches the phrasings it must", () => {
  for (const s of ["ten tales", "Ten Tales", "10 tales", "ten launch tales", "ten Hausa tales", "ten folk-tales", "ten folk tales", "ten stories"]) assert.match(s, TEN, s);
  assert.doesNotMatch("Seven tales, with more to come", TEN);
});

test("the tour module and the judge facts never say ten tales", () => {
  for (const rel of ["src/lib/tour.ts", "public/data/judge-facts.json"]) {
    const p = path.join(root, rel);
    assert.ok(fs.existsSync(p), `${rel} must exist`);
    assert.doesNotMatch(fs.readFileSync(p, "utf8"), TEN, rel);
  }
});

test("the tour module carries the honest end sentence", () => {
  assert.match(fs.readFileSync(path.join(root, "src/lib/tour.ts"), "utf8"), /Seven tales, with more to come/);
});
