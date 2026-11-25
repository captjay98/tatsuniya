// CORP 6.3 (CORP-R10.5; property CORP-P18): no atlas or clip on a baby-witch-town scene, and a flagged flashing asset
// needs a recorded rate under three per second.
// Run: node --test scripts/tests/baby-witch-assets.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { checkBabyWitchAssets, checkFlashRates } from "../lib/animation-assets.mjs";

const clip = (extra = {}) => ({ src: "art/x/c.webm", poster: "art/x/c.webp", bytes: 1, durationSec: 2, loop: true, maskedByLamp: true, beat: 1, ...extra });
const atlas = { src: "art/x/a.webp", frames: 8, cols: 4, frameW: 1, frameH: 1, fps: 8, stillFrame: 0, revealInLampOnly: true };
const tale = (slug, scenes) => ({ slug, scenes });

test("baby-witch-town: an atlas on any scene is a fault", () => {
  const f = checkBabyWitchAssets(tale("baby-witch-town", { s1: { id: "s1" }, s4: { id: "s4", atlas } }));
  assert.deepEqual(f.map((x) => x.path), ["scenes.s4.atlas"]);
  assert.match(f[0].message, /FRIGHT-R6\.1/);
});

test("baby-witch-town: a clip on any scene is a fault", () => {
  const f = checkBabyWitchAssets(tale("baby-witch-town", { s2: { id: "s2", clips: [clip()] } }));
  assert.deepEqual(f.map((x) => x.path), ["scenes.s2.clips"]);
});

test("baby-witch-town: an empty clips list and plain effects (fog) pass", () => {
  assert.deepEqual(checkBabyWitchAssets(tale("baby-witch-town", { s1: { id: "s1", clips: [], effects: [{ kind: "fog", ref: "fog" }] } })), []);
});

test("another tale may carry an atlas and a clip", () => {
  assert.deepEqual(checkBabyWitchAssets(tale("auta-dodo", { s1: { id: "s1", atlas, clips: [clip()] } })), []);
});

test("an asset flagged flashes without a rate is a fault; with a rate under 3 it passes", () => {
  const t = (c) => tale("auta-dodo", { s1: { id: "s1", clips: [c] } });
  assert.deepEqual(checkFlashRates(t(clip({ flashes: true }))).map((x) => x.path), ["scenes.s1.clips.0.flashRatePerSec"]);
  assert.deepEqual(checkFlashRates(t(clip({ flashes: true, flashRatePerSec: 2.9 }))), []);
  assert.deepEqual(checkFlashRates(t(clip())), []);
});

test("a rate of 3 or more, a negative or non-numeric rate is a fault", () => {
  const t = (r) => tale("auta-dodo", { s1: { id: "s1", clips: [clip({ flashes: true, flashRatePerSec: r })] } });
  for (const r of [3, 3.1, 10, -1, "1", NaN, null]) assert.equal(checkFlashRates(t(r)).length, 1, String(r));
});

test("an atlas or an effect flagged flashes needs the same recorded rate", () => {
  const f = checkFlashRates(tale("auta-dodo", { s1: { id: "s1", atlas: { ...atlas, flashes: true }, effects: [{ kind: "flicker", ref: "flicker", flashes: true }] } }));
  assert.deepEqual(f.map((x) => x.path), ["scenes.s1.atlas.flashRatePerSec", "scenes.s1.effects.0.flashRatePerSec"]);
});

test("the limit comes from the one flash rule of the engine, not a number held here", async () => {
  const { MAX_FLASHES_PER_SEC } = await import("../../src/stage/flash.js");
  assert.equal(checkFlashRates(tale("t", { s1: { clips: [clip({ flashes: true, flashRatePerSec: MAX_FLASHES_PER_SEC })] } })).length, 1);
  assert.equal(checkFlashRates(tale("t", { s1: { clips: [clip({ flashes: true, flashRatePerSec: MAX_FLASHES_PER_SEC - 0.1 })] } })).length, 0);
});
