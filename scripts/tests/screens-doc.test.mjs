// IFACE 10.1 (IFACE-R10.1, IFACE-R10.2; IFACE-P8). The screens check on docs/ui/screens.md: screen ids S1.. are unique and match the
// index table, every dialog, popover and drawer of mocks/theater/index.html and every panel of mocks/monster-compare/index.html has
// an entry, and each entry has data, states, reduced-motion and 360x800 lines. READ ONLY. Where an entry lacks a line the mock does
// not need (a pure container), the gap is a named DRIFT test with its docs/spec-issues.md entry; no gap is hidden.
// Run: node --test scripts/tests/screens-doc.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const doc = read("docs/ui/screens.md");

/** Split the document into screen entries: `## S<n>. Title [status]` up to the next `## ` heading. */
export function entries(markdown) {
  const out = [];
  const lines = markdown.split("\n");
  let cur = null;
  for (const line of lines) {
    const h = /^## (S\d+)\. (.+?)\s*$/.exec(line);
    if (h) { cur = { id: h[1], title: h[2], body: [] }; out.push(cur); continue; }
    if (/^## /.test(line) || /^---\s*$/.test(line)) { cur = null; continue; }
    if (cur) cur.body.push(line);
  }
  return out.map((e) => ({ ...e, text: `${e.title}\n${e.body.join("\n")}` }));
}

/** Dialogs, popovers and drawers (aside with an id) of the theater mock, by id. */
export function theaterOverlays(html) {
  const ids = new Set();
  for (const m of html.matchAll(/<dialog\b[^>]*\bid="([^"]+)"/g)) ids.add(m[1]);
  for (const m of html.matchAll(/<(\w+)\b[^>]*\spopover(?:="[^"]*")?(?=[\s>])[^>]*>/g)) {
    const id = /\bid="([^"]+)"/.exec(m[0])?.[1];
    if (id) ids.add(id);
  }
  for (const m of html.matchAll(/<aside\b[^>]*\bid="([^"]+)"/g)) ids.add(m[1]);
  return [...ids].sort();
}

/** The panels of the creature-medium prototype: each top-level `<section>` as its id or its first class. */
export function monsterPanels(html) {
  return [...html.matchAll(/<section\b([^>]*)>/g)].map((m) => {
    const id = /\bid="([^"]+)"/.exec(m[1])?.[1];
    const cls = /\bclass="([^"\s]+)/.exec(m[1])?.[1];
    return id ? { kind: "id", name: id } : { kind: "class", name: cls ?? "" };
  });
}

const screens = entries(doc);
const theater = read("mocks/theater/index.html");
const monster = read("mocks/monster-compare/index.html");

test("the document has 18 screen entries, S1 to S18, each id once, and the index table lists the same ids", () => {
  const ids = screens.map((e) => e.id);
  assert.equal(new Set(ids).size, ids.length, `duplicate screen id in ${ids.join(",")}`);
  assert.deepEqual(ids, Array.from({ length: 18 }, (_, i) => `S${i + 1}`));
  const table = [...doc.matchAll(/^\| (S\d+) \|/gm)].map((m) => m[1]);
  assert.deepEqual(table, ids, "the index table and the entries list the same screens in the same order");
});

test("the scan finds the theater overlays and the prototype panels, so the checks below are not empty", () => {
  assert.deepEqual(theaterOverlays(theater), ["hikima-card", "judge-drawer", "more-popover", "note-popover", "packet-dialog", "report-dialog", "ritual-dialog", "settings-dialog", "share-dialog", "source-dialog"]);
  assert.equal(monsterPanels(monster).length, 3);
});

test("every dialog, popover and drawer of mocks/theater/index.html is named in a screen entry", () => {
  for (const id of theaterOverlays(theater)) {
    assert.ok(screens.some((e) => e.text.includes(`\`#${id}\``) || e.title.includes(`#${id}`)), `#${id} has no screen entry`);
  }
});

test("every panel of mocks/monster-compare/index.html is named in the S17 entry", () => {
  const s17 = screens.find((e) => e.id === "S17");
  assert.ok(s17, "S17 exists");
  for (const p of monsterPanels(monster)) {
    const needle = p.kind === "id" ? `\`#${p.name}\`` : `\`.${p.name}\``;
    assert.ok(s17.text.includes(needle), `S17 does not name the panel ${needle}`);
  }
});

const LINES = [
  ["data", /\*\*Data[^*]*\*\*|\*\*Content\.\*\*|\*\*Purpose\.\*\*/],
  ["states", /\*\*States[^*]*\*\*|\*\*Content\.\*\*/],
  ["reduced motion", /\*\*Reduced motion\.\*\*/i],
  ["360x800", /\*\*360x800\.\*\*/],
];

test("each screen entry has data, states, reduced-motion and 360x800 lines (a line may be Data-less only where the entry states its Content)", () => {
  const missing = [];
  for (const e of screens) {
    for (const [name, re] of LINES) if (!re.test(e.text)) missing.push(`${e.id} lacks ${name}`);
  }
  assert.deepEqual(missing, []);
});

test("DRIFT IFACE 10.1: S16 and S18 carry their data and states in one Content line, not separate Data and States lines", () => {
  const strictData = /\*\*Data[^*]*\*\*/;
  const strictStates = /\*\*States[^*]*\*\*/;
  assert.deepEqual(screens.filter((e) => !strictData.test(e.text)).map((e) => e.id), ["S16", "S18"]);
  assert.deepEqual(screens.filter((e) => !strictStates.test(e.text)).map((e) => e.id), ["S16", "S18"]);
  assert.match(read("docs/spec-issues.md"), /IFACE 10\.1 DRIFT/);
});
