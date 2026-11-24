// IFACE 3.2 (IFACE-R3.2, IFACE-R10.3; IFACE-P8). Every DOM id that docs/ui/screens.md names in backticks as `#id` is a
// contract id or sits on a line that says "new ids" or "prototype only / outside the contract", and every id marked new
// is accounted for: an amendment `addedIds` entry when it is a contract id, or a reader-only / prototype-only id that
// exists in its file. Pins only: this test never changes contract/stage-contract.json.
// Run: node --test scripts/tests/screens-ids.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const contract = JSON.parse(read("contract/stage-contract.json"));
const contractIds = new Set(contract.ids);
const added = new Set(contract.amendments.flatMap((a) => a.addedIds ?? []));
const screens = read("docs/ui/screens.md").split("\n");
const MARK = /\bnew ids\b|prototype only|outside the contract/i;

// id -> { lines, marked } for every backticked #id in the document
function collect(lines) {
  const out = new Map();
  lines.forEach((line, i) => {
    for (const m of line.matchAll(/`#([a-z][a-z0-9-]*)`/g)) {
      const e = out.get(m[1]) ?? { lines: [], marked: false };
      e.lines.push(i + 1);
      if (MARK.test(line)) e.marked = true;
      out.set(m[1], e);
    }
  });
  return out;
}
const found = collect(screens);

// ids the document introduces as new inside the contract's own reader: after "**New ids:**" or "`#x` is new"
function newInContract() {
  const ids = new Set();
  for (const line of screens) {
    const tail = /\*\*New ids:\*\*(.*)$/.exec(line)?.[1] ?? "";
    for (const m of tail.matchAll(/`#([a-z][a-z0-9-]*)`/g)) ids.add(m[1]);
    for (const m of line.matchAll(/`#([a-z][a-z0-9-]*)` is new/g)) ids.add(m[1]);
  }
  return [...ids].sort();
}

test("the document names at least 100 ids, so the scan is not empty", () => {
  assert.ok(found.size >= 100, `found ${found.size}`);
});

test("every id in screens.md is a contract id or is marked new / outside the contract on its line", () => {
  const bad = [...found].filter(([id, e]) => !contractIds.has(id) && !e.marked).map(([id, e]) => `${id} (line ${e.lines.join(",")})`);
  assert.deepEqual(bad, []);
});

test("every contract id the document marks new is listed as an addition in an amendment", () => {
  const ids = newInContract();
  assert.deepEqual(ids, ["player-bar", "threshold-gate"]);
  for (const id of ids) assert.ok(added.has(id), `${id} is in an amendment's addedIds`);
});

test("every id an amendment adds is named in screens.md as new", () => {
  const news = new Set(newInContract());
  for (const id of added) {
    assert.ok(found.has(id), `${id} is named in screens.md`);
    assert.ok(news.has(id), `${id} is marked new in screens.md`);
  }
});

test("a new id outside the contract exists in the file the document says it lives in", () => {
  const reader = read("src/stage/stage.html");
  const compare = read("mocks/monster-compare/index.html");
  const readerOnly = ["btn-headphones-on", "btn-headphones-skip", "chk-vibration", "headphones-prompt", "lbl-vibration"];
  const protoOnly = ["btn-orbit-lamp", "btn-reduced-motion", "btn-reset-scene", "canvas-25d", "compare-grid", "sr-status", "stone-count-label"];
  const outside = [...found].filter(([id]) => !contractIds.has(id)).map(([id]) => id).sort();
  assert.deepEqual(outside, [...readerOnly, ...protoOnly].sort());
  for (const id of readerOnly) assert.ok(reader.includes(`id="${id}"`), `${id} in src/stage/stage.html`);
  for (const id of protoOnly) assert.ok(compare.includes(`id="${id}"`), `${id} in mocks/monster-compare/index.html`);
});

test("the document does not name an Option B id", () => {
  for (const id of ["chk-ajami", "sub-ajami-wrap"]) assert.equal(found.has(id), false, id);
});

test("mutation: an unmarked unknown id on a plain line is reported; a marked one is not", () => {
  const plain = collect([...screens, "A sentence with `#brand-new-thing` in it."]);
  assert.deepEqual([...plain].filter(([id, e]) => !contractIds.has(id) && !e.marked).map(([id]) => id), ["brand-new-thing"]);
  const marked = collect([...screens, "New ids: `#brand-new-thing`, new ids as stated."]);
  assert.deepEqual([...marked].filter(([id, e]) => !contractIds.has(id) && !e.marked).map(([id]) => id), []);
});
