// CORP 5.2 (CORP-R9.1): no pack limit is a constant in the compiler, the verifier or the budget script.
// The numbers live in config/pack.json. The limit literals are searched as whole numbers, with or without
// separators, so 8000000 and 8_000_000 are both caught. The fixed 200 KB reader limit is not a pack limit.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const FILES = [
  "scripts/compile-tales.mjs",
  "scripts/verify-tales.mjs",
  "scripts/bundle-budget.mjs",
  "scripts/lib/verify-tales.mjs",
  "scripts/lib/pack-config.mjs",
  "scripts/lib/pack-budget.mjs",
  "src/lib/compile-tale.js",
];
const LITERALS = ["8000000", "250000", "1000000", "2000000", "140000", "100000"];

test("every script that reads the pack limits exists", () => {
  for (const f of FILES) assert.ok(fs.existsSync(path.join(repo, f)), `${f} is missing`);
});

test("none of the pack-limit literals appears in the compiler, the verifier, the budget script or the config reader", () => {
  for (const f of FILES) {
    const text = fs.readFileSync(path.join(repo, f), "utf8").replace(/_/g, "");
    for (const lit of LITERALS) {
      assert.ok(!new RegExp(`(?<![\\d.])${lit}(?![\\d])`).test(text), `${f} holds the literal ${lit}`);
    }
  }
});
