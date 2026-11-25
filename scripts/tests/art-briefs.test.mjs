// CORP 8.2 (CORP-R13.1, R13.2, R13.4; property CORP-P23): the brief and provenance checks.
// Brief line formats the check reads (one per line, anywhere in art/briefs/<slug>.md):
//   Hand-made: <scene id>                 a plate drawn by hand, so aiAssisted may be false
//   Plate flag: <scene id> <kind>         kind is sacred-text, gore or drawn-act; the scene fails
//   Owner review: <scene id> <result>     result is approved or rejected; a scene is done only when approved
// Run: node --test scripts/tests/art-briefs.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { checkBriefs, briefReviewState } from "../lib/art-briefs.mjs";

const cleanup = [];
process.on("exit", () => cleanup.forEach((d) => fs.rmSync(d, { recursive: true, force: true })));

function setup({ brief = "# Plate brief: t\n", patch = () => {} } = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "briefs-"));
  cleanup.push(root);
  if (brief !== null) { fs.mkdirSync(path.join(root, "art/briefs"), { recursive: true }); fs.writeFileSync(path.join(root, "art/briefs/t.md"), brief); }
  const tale = {
    slug: "t",
    scenes: {
      s1: { id: "s1", brief: "art/briefs/t.md", aiAssisted: true },
      s2: { id: "s2", brief: "art/briefs/t.md", aiAssisted: true },
    },
  };
  patch(tale);
  return { root, tale };
}
const run = (o) => { const { root, tale } = setup(o); return checkBriefs(tale, root); };
const paths = (f) => f.map((x) => x.path);

test("scenes whose brief exists, are aiAssisted and have no flag pass", () => {
  assert.deepEqual(run(), []);
});

test("a scene brief path that does not exist is a fault", () => {
  assert.deepEqual(paths(run({ brief: null })), ["scenes.s1.brief", "scenes.s2.brief"]);
  assert.deepEqual(paths(run({ patch: (t) => { t.scenes.s2.brief = "art/briefs/other.md"; } })), ["scenes.s2.brief"]);
});

test("an empty brief file is a fault", () => {
  assert.deepEqual(paths(run({ brief: "" })), ["scenes.s1.brief", "scenes.s2.brief"]);
});

test("a brief path that is not art/briefs/<slug>.md is a fault even when the file exists", () => {
  const { root, tale } = setup({ patch: (t) => { t.scenes.s1.brief = "art/briefs/t.md"; t.scenes.s2.brief = "docs/art/t.md"; } });
  fs.mkdirSync(path.join(root, "docs/art"), { recursive: true });
  fs.writeFileSync(path.join(root, "docs/art/t.md"), "x");
  assert.deepEqual(paths(checkBriefs(tale, root)), ["scenes.s2.brief"]);
});

test("a path that climbs out of the root is a fault, not a read", () => {
  const f = run({ patch: (t) => { t.scenes.s1.brief = "../../etc/passwd"; } });
  assert.ok(paths(f).includes("scenes.s1.brief"));
});

test("aiAssisted not true is a fault unless the brief records the plate as hand-made", () => {
  assert.deepEqual(paths(run({ patch: (t) => { t.scenes.s1.aiAssisted = false; } })), ["scenes.s1.aiAssisted"]);
  assert.deepEqual(paths(run({ patch: (t) => { delete t.scenes.s1.aiAssisted; } })), ["scenes.s1.aiAssisted"]);
  assert.deepEqual(run({ brief: "Hand-made: s1\n", patch: (t) => { t.scenes.s1.aiAssisted = false; } }), []);
  // a hand-made line for s2 does not excuse s1
  assert.deepEqual(paths(run({ brief: "Hand-made: s2\n", patch: (t) => { t.scenes.s1.aiAssisted = false; } })), ["scenes.s1.aiAssisted"]);
});

test("a flagged plate fails, for each recorded kind", () => {
  for (const kind of ["sacred-text", "gore", "drawn-act"]) {
    const f = run({ brief: `Plate flag: s2 ${kind}\n` });
    assert.deepEqual(paths(f), ["scenes.s2"], kind);
    assert.match(f[0].message, new RegExp(kind));
  }
});

test("prose that merely says 'flag for the reviewer' is not a flag", () => {
  assert.deepEqual(run({ brief: "Flag for the Hausa reader: the face is dim.\nFlags for visual-reviewer:\n" }), []);
});

test("the owner's review result decides whether a scene is done", () => {
  const { root, tale } = setup({ brief: "Owner review: s1 approved\nOwner review: s2 rejected\n" });
  assert.deepEqual(briefReviewState(tale, root), { s1: "approved", s2: "rejected" });
  const none = setup();
  assert.deepEqual(briefReviewState(none.tale, none.root), { s1: "none", s2: "none" });
});

test("a flagged scene is never done, even with an approved review line", () => {
  const { root, tale } = setup({ brief: "Plate flag: s1 gore\nOwner review: s1 approved\n" });
  assert.equal(briefReviewState(tale, root).s1, "flagged");
});

test("verify-tales runs the brief check on a compiled tale", () => {
  const src = fs.readFileSync(new URL("../lib/verify-tales.mjs", import.meta.url), "utf8");
  assert.match(src, /checkBriefs/);
});
