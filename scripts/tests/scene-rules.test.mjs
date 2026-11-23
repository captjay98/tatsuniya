// CORP 5.1 (CORP-R8.1 to R8.5; property CORP-P15): the scene rule, one mutation per rule.
// Run: node --test scripts/tests/scene-rules.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { checkScenes, GUIDELINE } from "../lib/scene-rules.mjs";

/** n scenes s1..sn, each named by `per` consecutive beats; every scene carries a reason. */
function makeTale(n, per = 2) {
  const scenes = {};
  const beats = [];
  for (let i = 1; i <= n; i++) {
    scenes[`s${i}`] = { id: `s${i}`, label: `Scene ${i}`, src: `art/t/s${i}.avif`, artSize: { w: 1376, h: 768 }, reason: i === 1 ? "location" : "dread-shift", layers: [], alt: "a" };
    for (let k = 0; k < per; k++) beats.push({ n: beats.length + 1, sceneId: `s${i}` });
  }
  return { slug: "test-tale", scenes, beats };
}
const paths = (r) => r.faults.map((f) => f.path);

test("a tale of 6 scenes passes with no fault and no warning", () => {
  const r = checkScenes(makeTale(6), { paragraphCount: 4 });
  assert.deepEqual(r, { faults: [], warnings: [] });
});

test("no cap: a 12-scene monster tale passes with no fault and no warning", () => {
  const r = checkScenes(makeTale(12), { paragraphCount: 5, monster: true });
  assert.deepEqual(r, { faults: [], warnings: [] });
});

test("a 12-scene tale that is not a monster tale passes, with a warning only", () => {
  const r = checkScenes(makeTale(12), { paragraphCount: 5 });
  assert.deepEqual(r.faults, []);
  assert.equal(r.warnings.length, 1);
  assert.match(r.warnings[0].message, new RegExp(`${GUIDELINE.min} to ${GUIDELINE.max}`));
});

test("fewer than the guideline minimum warns, even for a monster tale, and never fails", () => {
  for (const monster of [false, true]) {
    const r = checkScenes(makeTale(3), { paragraphCount: 9, monster });
    assert.deepEqual(r.faults, []);
    assert.equal(r.warnings.length, 1);
  }
});

test("a beat naming a scene that does not exist fails and names the beat's key", () => {
  const t = makeTale(6);
  t.beats[3].sceneId = "nowhere";
  assert.ok(paths(checkScenes(t, {})).includes("beats.3.sceneId"));
});

test("a scene named by no beat fails and names the scene's key", () => {
  const t = makeTale(6);
  t.scenes.extra = { ...t.scenes.s1, id: "extra" };
  assert.ok(paths(checkScenes(t, {})).includes("scenes.extra"));
});

test("a scene change with no reason fails; the same scene without a reason is fine where it does not change", () => {
  const t = makeTale(6);
  delete t.scenes.s3.reason;
  assert.ok(paths(checkScenes(t, {})).includes("scenes.s3.reason"));
});

test("a scene change with a reason outside the four fails", () => {
  const t = makeTale(6);
  t.scenes.s2.reason = "because";
  assert.ok(paths(checkScenes(t, {})).includes("scenes.s2.reason"));
});

test("a return to an earlier scene is a change too and needs its reason", () => {
  const t = makeTale(6);
  t.beats[4].sceneId = "s1"; // s1 -> s3 -> ... back to s1 at beat 5: s1 has a reason, so no fault
  assert.ok(!paths(checkScenes(t, {})).includes("scenes.s1.reason"));
  delete t.scenes.s1.reason;
  assert.ok(paths(checkScenes(t, {})).includes("scenes.s1.reason"));
});

test("a scene per paragraph fails when the count equals the paragraph count and there are more than two paragraphs", () => {
  const t = makeTale(6);
  const r = checkScenes(t, { paragraphCount: 6 });
  assert.ok(paths(r).includes("scenes"), JSON.stringify(r));
});

test("a scene per paragraph is not flagged for two paragraphs or fewer", () => {
  const r = checkScenes(makeTale(2), { paragraphCount: 2 });
  assert.deepEqual(r.faults, []);
});

test("an unknown paragraph count skips the scene-per-paragraph check", () => {
  assert.deepEqual(checkScenes(makeTale(6), {}).faults, []);
});

test("artSize other than 1376x768 fails and names the scene", () => {
  const t = makeTale(6);
  t.scenes.s4.artSize = { w: 1280, h: 720 };
  assert.ok(paths(checkScenes(t, {})).includes("scenes.s4.artSize"));
});

test("a tale with no scenes object or no beats does not throw", () => {
  assert.doesNotThrow(() => checkScenes({}, {}));
  assert.doesNotThrow(() => checkScenes({ scenes: { a: {} }, beats: [] }, {}));
});
