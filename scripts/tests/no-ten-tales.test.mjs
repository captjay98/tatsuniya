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

// TATSU 4.6 (TATSU-R1.8, D22): the whole of src/ and the built copy (when dist/client exists) never say ten tales.
const BAD = /\b(?:ten|10)\s+(?:launch\s+|hausa\s+|folk[-\s])?(?:tales|stories)\b|\ball\s+ten\b/i;
function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(?:ts|tsx|js|mjs|json|html|md|css|txt|xml)$/.test(e.name)) out.push(p);
  }
  return out;
}

test("the extended matcher catches 'all ten' and '10 tales'", () => {
  for (const s of ["all ten", "All ten tales", "10 tales", "ten Hausa tales"]) assert.match(s, BAD, s);
  assert.doesNotMatch("Seven tales, with more to come", BAD);
});

test("src/ never says ten tales, all ten or 10 tales", () => {
  const files = walk(path.join(root, "src"));
  assert.ok(files.length > 20, `scanned ${files.length} files in src/`);
  const hits = files.filter((f) => BAD.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(root, f));
  assert.deepEqual(hits, []);
});

test("the built copy (dist/client) never says ten tales, when it has been built", (t) => {
  const dist = path.join(root, "dist/client");
  if (!fs.existsSync(dist)) return t.skip("dist/client not built: not run");
  const hits = walk(dist).filter((f) => BAD.test(fs.readFileSync(f, "utf8"))).map((f) => path.relative(root, f));
  assert.deepEqual(hits, []);
});
