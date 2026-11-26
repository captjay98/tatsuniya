// TATSU 4.1 (TATSU-R3.1, TATSU-R3.5): the build plan and the architecture plan are retired as sources of truth, and a
// reversed decision leaves no old statement in steering. Run: node --test scripts/tests/source-of-truth.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
const head = (rel, n = 12) => read(rel).split("\n").slice(0, n).join("\n");

test("both plans open with a banner saying the specs and decisions win", () => {
  for (const rel of ["docs/build-plan.md", "docs/product-and-architecture-plan.md"]) {
    const h = head(rel);
    assert.match(h, /docs\/decisions\.md/, `${rel} banner names docs/decisions.md`);
    assert.match(h, /D22/, `${rel} banner records D22`);
    assert.match(h, /supersede|override|specs? win|source of truth/i, `${rel} banner says it is not the source`);
  }
  assert.match(head("docs/build-plan.md"), /\.kiro\/specs/, "build plan banner points at the specs");
});

test("the staleness matcher catches the old statements it must", () => {
  for (const s of ["ten launch tales ship", "Exactly one shock per tale", "the shock.once check", "Spitch is the default provider", "a licence status is reported"]) {
    assert.ok(STALE.some((r) => r.re.test(s)), s);
  }
});

// Reversed decisions: D22 (ten tales -> seven), D5 (one shock -> dread budget), D10 (licence gate removed), 19 Nov bench (Spitch -> Gemini).
const STALE = [
  { id: "D22 ten launch tales", re: /\b(?:ten|10)\s+(?:launch\s+)?(?:tales|stories)\s+(?:ship|launch|are launch)/i },
  { id: "D5 one shock", re: /(?:exactly\s+)?one\s+shock\s+per\s+tale(?!\s+cap\s+is\s+replaced)|shock\.once/i },
  { id: "D10 licence gate", re: /licen[cs]e\s+(?:status\s+is\s+reported|gate\s+(?:blocks|is\s+required|stays))/i },
  { id: "bench: Spitch default", re: /spitch\s+is\s+the\s+default/i },
];

test("no steering file states a reversed decision as current", () => {
  const dir = path.join(root, ".kiro/steering");
  const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md"));
  assert.ok(files.length > 0, "steering files found");
  const hits = [];
  for (const f of files) {
    const lines = read(`.kiro/steering/${f}`).split("\n");
    lines.forEach((line, i) => {
      for (const r of STALE) if (r.re.test(line)) hits.push(`${f}:${i + 1} ${r.id}: ${line.trim().slice(0, 100)}`);
    });
  }
  assert.deepEqual(hits, []);
});

test("steering says the reversal itself (so a reader finds the new rule)", () => {
  assert.match(read(".kiro/steering/product-and-scope.md"), /Seven launch tales \(D22\)/);
  assert.match(read(".kiro/steering/fright-and-safety.md"), /dread budget/);
  assert.match(read(".kiro/steering/narration-pipeline.md"), /Gemini/);
});
