// FRIGHT 1.7. Property FRIGHT-P21. Requirements FRIGHT-R11.1 to R11.4.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { vibrationFor, vibrationSwitchVisible } from "../../src/stage/haptics.js";

const modes = ["gentle", "night", "fulldark", "nightmare"];
const base = { event: { beat: 5, kind: "haptic", score: 4 }, mode: "fulldark", switchOn: true, reducedMotion: false, used: 0, replay: false, canVibrate: true, budget: cfg.ceilings };
const vf = (o: object = {}) => vibrationFor({ ...base, ...o }, cfg);

describe("vibrationFor (FRIGHT-P21)", () => {
  it("fires for a peak at fulldark with the switch on", () => {
    const p = vf();
    expect(Array.isArray(p) && p.length > 0).toBe(true);
  });
  it("fires at nightmare too", () => expect(vf({ mode: "nightmare" })).not.toBeNull());
  it("never at gentle or night", () => {
    expect(vf({ mode: "gentle" })).toBeNull();
    expect(vf({ mode: "night" })).toBeNull();
  });
  it("never under reduced motion, with the switch off, on a replay, or without navigator.vibrate", () => {
    expect(vf({ reducedMotion: true })).toBeNull();
    expect(vf({ switchOn: false })).toBeNull();
    expect(vf({ switchOn: undefined })).toBeNull();
    expect(vf({ replay: true })).toBeNull();
    expect(vf({ canVibrate: false })).toBeNull();
  });
  it("only for a peak: score at or above peakThreshold", () => {
    expect(vf({ event: { beat: 5, kind: "haptic", score: cfg.ceilings.peakThreshold - 1 } })).toBeNull();
    expect(vf({ event: { beat: 5, kind: "haptic", score: cfg.ceilings.peakThreshold } })).not.toBeNull();
  });
  it("only for a haptic event", () => {
    expect(vf({ event: { beat: 5, kind: "sound", score: 5 } })).toBeNull();
  });
  it("at most maxVibrationPulses per tale", () => {
    expect(vf({ used: cfg.ceilings.maxVibrationPulses - 1 })).not.toBeNull();
    expect(vf({ used: cfg.ceilings.maxVibrationPulses })).toBeNull();
    expect(vibrationFor({ ...base, used: 0 }, { ...cfg, ceilings: { ...cfg.ceilings, maxVibrationPulses: 0 } })).toBeNull();
    expect(vibrationFor({ ...base, used: 1, budget: { ...cfg.ceilings, maxVibrationPulses: 1 } }, cfg)).toBeNull();
  });
  it("each pulse is at most 400 ms and the pattern is finite and positive", () => {
    fc.assert(
      fc.property(fc.constantFrom(...modes), fc.integer({ min: 0, max: 5 }), fc.integer({ min: 1, max: 9 }), (mode, used, score) => {
        const p = vf({ mode, used, event: { beat: 5, kind: "haptic", score } });
        if (p) for (const ms of p) { expect(ms).toBeGreaterThan(0); expect(ms).toBeLessThanOrEqual(400); }
      }),
    );
  });
  it("fails closed on junk input and on missing config", () => {
    expect(vibrationFor(undefined as never, cfg)).toBeNull();
    expect(vibrationFor(base, undefined as never)).toBeNull();
    expect(vf({ event: undefined })).toBeNull();
    expect(vf({ used: NaN })).toBeNull();
  });
});

describe("vibrationSwitchVisible (FRIGHT-R11.3)", () => {
  it("is hidden without navigator.vibrate", () => {
    expect(vibrationSwitchVisible({})).toBe(false);
    expect(vibrationSwitchVisible(undefined)).toBe(false);
    expect(vibrationSwitchVisible({ vibrate: () => true })).toBe(true);
  });
});
