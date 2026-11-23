// FRIGHT 1.6 to 1.8 review round: tale budget in haptics, schema enum, fail-closed limits, replay guard, words default.
import { describe, expect, it, vi } from "vitest";
import cfg from "../../config/fright.json";
import { vibrationFor, createHaptics } from "../../src/stage/haptics.js";
import { firstInvalidKey } from "../../src/stage/stage.js";
import { frightLimitsFrom } from "../../src/stage/fright-config.js";
import { levelCeiling } from "../../src/stage/first-run.js";
import { dropPlan } from "../../src/stage/words.js";

const ev = { beat: 5, kind: "haptic", score: 4 };
const budget = { ...cfg.ceilings };
const ctx = { event: ev, mode: "fulldark", switchOn: true, reducedMotion: false, used: 0, replay: false, canVibrate: true, budget };

describe("haptics use the tale budget (FRIGHT-R11.1, R11.2, R8.2)", () => {
  it("a tale with maxVibrationPulses 0 never vibrates", () => {
    expect(vibrationFor({ ...ctx, budget: { ...budget, maxVibrationPulses: 0 } }, cfg)).toBeNull();
  });
  it("a tale with peakThreshold 5 does not vibrate on a score 4 event", () => {
    expect(vibrationFor({ ...ctx, budget: { ...budget, peakThreshold: 5 } }, cfg)).toBeNull();
  });
  it("a tale cannot loosen the site ceiling", () => {
    expect(vibrationFor({ ...ctx, used: 2, budget: { ...budget, maxVibrationPulses: 9 } }, cfg)).toBeNull();
    expect(vibrationFor({ ...ctx, budget: { ...budget, peakThreshold: 1 } , event: { ...ev, score: 3 } }, cfg)).toBeNull();
  });
  it("no tale budget means no vibration", () => {
    expect(vibrationFor({ ...ctx, budget: undefined }, cfg)).toBeNull();
  });
  it("createHaptics honours the tale budget", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, { ...budget, maxVibrationPulses: 1 });
    h.setSwitch(true);
    expect(h.fire(ev, "fulldark", false)).toBe(true);
    expect(h.fire({ ...ev, beat: 8 }, "fulldark", false)).toBe(false);
    expect(createHaptics({ vibrate: spy }, cfg, undefined).fire(ev, "fulldark", false)).toBe(false);
  });
  it("an event that played with the switch off is not vibrated later (FRIGHT-R11.4)", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, budget);
    expect(h.fire(ev, "fulldark", false)).toBe(false);
    h.setSwitch(true);
    expect(h.fire(ev, "fulldark", false)).toBe(false);
    expect(spy).not.toHaveBeenCalled();
  });
  it("the spy is really consulted: switch on, a fresh event calls navigator.vibrate once", () => {
    const spy = vi.fn(() => true);
    const h = createHaptics({ vibrate: spy }, cfg, budget);
    h.setSwitch(true);
    h.fire(ev, "fulldark", false);
    expect(spy).toHaveBeenCalledTimes(1);
    expect(spy.mock.calls[0]).toEqual([[300]]);
  });
});

describe("tale schema fright.level is an enum (interfaces 1.1)", () => {
  const beat = {
    n: 1, sceneId: "s", ha: "a", colonial1913: "a", en: "a", sourcePage: "p. 1", audio: null,
    words: [{ w: "a", t0: 0, t1: 1 }], notes: [], hotspots: [],
  };
  const tale = (level: unknown) => ({
    id: "t", title: { ha: "a", en: "a" }, source: {}, review: { needsNativeReview: true },
    fright: { level }, scenes: { s: { src: "x" } }, beats: [beat],
  });
  it("accepts the four ids, including full-dark", () => {
    for (const l of ["gentle", "night", "full-dark", "nightmare"]) expect(firstInvalidKey(tale(l))).toBeNull();
  });
  it("rejects an unknown or missing level at fright.level", () => {
    expect(firstInvalidKey(tale("scary"))).toBe("fright.level");
    expect(firstInvalidKey(tale(undefined))).toBe("fright.level");
  });
});

describe("limits fail closed at the config boundary", () => {
  it("levelCeiling of the loaded empty config is gentle", () => {
    expect(levelCeiling(frightLimitsFrom({}))).toBe("gentle");
  });
  it("a missing topLevelEnabled turns the top level off", () => {
    expect(frightLimitsFrom({ maxIntensity: 1 }).topLevelEnabled).toBe(false);
  });
  it("the real config passes through", () => {
    const l = frightLimitsFrom(cfg);
    expect(l.maxIntensity).toBe(1);
    expect(l.topLevelEnabled).toBe(true);
    expect(l.firstRunLevel).toBe("night");
  });
});

describe("dropPlan reads config", () => {
  const w = Array.from({ length: 10 }, (_, i) => `w${i}`);
  it("a missing maxDroppedWords defaults to 3 (FRIGHT-R12.3)", () => {
    expect(dropPlan(w, 1, {})).toHaveLength(3);
  });
  it("uses narrowDread as the dread floor", () => {
    expect(dropPlan(w, 0.8, { narrowDread: 0.9, maxDroppedWords: 3 })).toEqual([]);
    expect(dropPlan(w, 0.9, { narrowDread: 0.9, maxDroppedWords: 3 })).toHaveLength(3);
  });
});
