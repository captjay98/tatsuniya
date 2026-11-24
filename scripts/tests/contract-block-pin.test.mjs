// IFACE 3.1 (IFACE-R3.1, IFACE-R3.3; IFACE-P7). The `iface:stage-contract` block of docs/interfaces.md against
// contract/stage-contract.json and the reader markup. Pins only: this test never changes the contract.
// Where the block and the file differ today the difference is pinned as a named drift with its docs/spec-issues.md entry.
// Run: node --test scripts/tests/contract-block-pin.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "../lib/interfaces-doc.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const contract = JSON.parse(read("contract/stage-contract.json"));
const markup = read("src/stage/stage.html");
const issues = read("docs/spec-issues.md");
const block = parse(read("docs/interfaces.md")).blocks.get("stage-contract") ?? "";
const list = (label) => (new RegExp(`^${label}: (.+)$`, "m").exec(block)?.[1] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
const domIds = new Set([...markup.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));

test("the block exists and names the file", () => {
  assert.ok(block.length > 0, "block iface:stage-contract is missing");
  assert.match(block, /contract\/stage-contract\.json/);
});

test("the block's top-level keys are the file's top-level keys", () => {
  const keys = ["version", "readerDir", "lockedAt", "rule", "tokens", "ids", "amendments"];
  assert.deepEqual(Object.keys(contract), keys);
  for (const k of keys) assert.match(block, new RegExp(`\\b${k}\\b`), `block names ${k}`);
  assert.equal(contract.version, 1);
  assert.match(block, /version: 1/);
  assert.match(block, new RegExp(`readerDir: "${contract.readerDir}"`));
});

test("the six tokens in the block equal the file's tokens, in order", () => {
  const fromBlock = [...(/tokens: \[([^\]]*)\]/.exec(block)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(fromBlock, contract.tokens);
  assert.equal(contract.tokens.length, 6);
});

test("the ids list is sorted and has no duplicate", () => {
  assert.deepEqual([...contract.ids].sort(), contract.ids);
  assert.equal(new Set(contract.ids).size, contract.ids.length);
});

test("the Amendment shape in the block covers every key an amendment carries", () => {
  const shape = /Amendment \{([^}]*)\}/.exec(block)?.[1] ?? "";
  const named = shape.replace(/\?/g, "").split(",").map((s) => s.trim()).filter(Boolean);
  const used = new Set(contract.amendments.flatMap((a) => Object.keys(a)));
  for (const k of used) {
    // addedIds is DRIFT 1 below
    if (k === "addedIds") continue;
    assert.ok(named.includes(k), `amendment key ${k} is in the block`);
  }
});

test("restored and kept ids in the block are present in the contract, the markup and the amendments", () => {
  const restored = list("Required restored ids");
  const kept = list("Required kept ids");
  assert.deepEqual(restored, ["sub-boko", "sub-boko-wrap", "src-colonial-line", "src-modern-line", "src-corpus-note", "note-pop-diff"]);
  assert.deepEqual(kept, ["src-ajami-box", "src-ajami-img"]);
  for (const id of [...restored, ...kept]) {
    assert.ok(contract.ids.includes(id), `${id} is in the contract`);
    assert.ok(domIds.has(id), `${id} is in the reader DOM`);
  }
  assert.deepEqual(contract.amendments.find((a) => a.id === 2)?.restoredIds, restored);
  assert.deepEqual(contract.amendments.find((a) => a.id === 1)?.keptIds, kept);
});

test("Option B prohibition: the forbidden ids are in the block, and in neither the contract nor the reader DOM", () => {
  const forbidden = list("Forbidden in the reader stage");
  assert.deepEqual(forbidden.map((s) => s.replace(/\s*\(.*$/, "")), ["chk-ajami", "sub-ajami-wrap"]);
  assert.match(block, /Option B/);
  for (const id of ["chk-ajami", "sub-ajami-wrap"]) {
    assert.ok(!contract.ids.includes(id), `${id} is not a contract id`);
    assert.ok(!domIds.has(id), `${id} is not in the reader markup`);
    assert.ok(!markup.includes(`"${id}"`), `${id} appears nowhere in the markup`);
  }
});

test("mutation: a one-word change to the token line is seen", () => {
  const mutated = block.replace('"--soot"', '"--sooty"');
  const fromBlock = [...(/tokens: \[([^\]]*)\]/.exec(mutated)?.[1] ?? "").matchAll(/"([^"]+)"/g)].map((m) => m[1]);
  assert.notDeepEqual(fromBlock, contract.tokens);
});

test("DRIFT 1 (pinned, docs/spec-issues.md IFACE 3.1): the block says 102 ids and lists no `addedIds`; the file has 104 and amendment 3 adds two", () => {
  assert.match(block, /ids: string\[\],\s+\/\/ 102 today/);
  assert.equal(contract.ids.length, 104);
  assert.deepEqual(contract.amendments.find((a) => a.id === 3)?.addedIds, ["threshold-gate", "player-bar"]);
  assert.doesNotMatch(block, /addedIds/);
  assert.match(issues, /IFACE 3\.1[^\n]*102[^\n]*104/);
});

test("DRIFT 2 (pinned, same entry): the block still says threshold-gate and player-bar are 'not yet in the contract or the mock'; both are in the contract and the markup", () => {
  assert.match(block, /Additions required by the specs \(not yet in the contract or the mock\): threshold-gate, player-bar/);
  for (const id of ["threshold-gate", "player-bar"]) {
    assert.ok(contract.ids.includes(id));
    assert.ok(domIds.has(id));
  }
  assert.match(issues, /IFACE 3\.1[^\n]*threshold-gate[^\n]*player-bar/);
});

test("DRIFT 3 (pinned, same entry): the block says 'amendment 1 retired six ids; amendment 2 restored them', which matches the file", () => {
  assert.equal(contract.amendments.find((a) => a.id === 1)?.retiredIds.length, 6);
  assert.equal(contract.amendments.find((a) => a.id === 2)?.supersedes, 1);
  assert.match(block, /Current state: amendment 1 retired six ids; amendment 2 \(2026-11-15\) restored them/);
});
