// FRIGHT 1.1. Properties FRIGHT-P1, P2, P4, P23. Requirements FRIGHT-R1.1 to R1.4, R9.2 to R9.4.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { effectiveMode, effectsFor } from "../../src/stage/fright-policy.js";

const ORDER = ["gentle", "night", "fulldark", "nightmare"];
const norm = (l: string) => (l === "full-dark" ? "fulldark" : l);
const taleLevels = fc.constantFrom("gentle", "night", "full-dark", "nightmare");
const readerModes = fc.constantFrom("gentle", "night", "fulldark", "nightmare");
const kinds = ["sound", "lamp", "text", "creature", "clip", "haptic"];
const capFor = (m: number) => (m >= 0.9 ? "nightmare" : m >= 0.5 ? "fulldark" : m >= 0.2 ? "night" : "gentle");

const arbTale = fc
  .record({
    level: taleLevels,
    dread: fc.array(fc.double({ min: 0, max: 1, noNaN: true }), { minLength: 1, maxLength: 12 }),
    silence: fc.array(fc.integer({ min: 1, max: 12 }), { maxLength: 4 }),
    events: fc.array(
      fc.record({ beat: fc.integer({ min: 1, max: 12 }), kind: fc.constantFrom(...kinds), score: fc.integer({ min: 1, max: 5 }) }),
      { maxLength: 8 },
    ),
  })
  .map((t) => ({ fright: { level: t.level, dread: t.dread, silenceBefore: t.silence, events: t.events } }));

describe("FRIGHT-P4 effectiveMode", () => {
  it("is the lowest of tale level, reader mode and the maxIntensity level", () => {
    fc.assert(
      fc.property(taleLevels, readerModes, fc.double({ min: 0, max: 1, noNaN: true }), (tale, reader, mi) => {
        const got = effectiveMode(tale, reader, mi, cfg);
        const want = Math.min(ORDER.indexOf(norm(tale)), ORDER.indexOf(reader), ORDER.indexOf(capFor(mi)));
        expect(got).toBe(ORDER[want]);
      }),
    );
  });
  it("Reduced Motion forces gentle (D16) and topLevelEnabled false removes nightmare", () => {
    expect(effectiveMode("nightmare", "nightmare", 1, cfg, true)).toBe("gentle");
    expect(effectiveMode("nightmare", "nightmare", 1, { ...cfg, topLevelEnabled: false })).toBe("fulldark");
  });
  it("SF-1: the argument only lowers the config ceiling, never raises it", () => {
    const low = { ...cfg, maxIntensity: 0.3 };
    expect(effectiveMode("nightmare", "nightmare", 1, low)).toBe("night");
    expect(effectiveMode("nightmare", "nightmare", undefined as unknown as number, low)).toBe("night");
    expect(effectiveMode("nightmare", "nightmare", 0.1, low)).toBe("gentle");
  });
  it("reads thresholds from config", () => {
    expect(effectiveMode("nightmare", "nightmare", 0.6, { ...cfg, levelThresholds: { nightmare: 0.5, fulldark: 0.3, night: 0.1 } })).toBe("nightmare");
    expect(effectiveMode("nightmare", "nightmare", 0.6, cfg)).toBe("fulldark");
  });
});

describe("effectsFor", () => {
  it("P1: narrow iff fulldark+/not reduced/dread >= 0.7", () => {
    fc.assert(
      fc.property(arbTale, readerModes, fc.boolean(), fc.nat(11), (tale, mode, rm, i) => {
        const idx = i % tale.fright.dread.length;
        const eff = effectiveMode(tale.fright.level, mode, 1, cfg, rm);
        const fx = effectsFor({ tale, beatIdx: idx, mode, reducedMotion: rm, played: [], maxIntensity: 1, cfg });
        expect(fx.narrow).toBe((eff === "fulldark" || eff === "nightmare") && !rm && (tale.fright.dread[idx] ?? 0) >= 0.7);
      }),
    );
  });
  it("P2: silenceMs is config silenceMs for listed beats when not gentle, else 0", () => {
    fc.assert(
      fc.property(arbTale, readerModes, fc.boolean(), fc.nat(11), (tale, mode, rm, i) => {
        const idx = i % tale.fright.dread.length;
        const eff = effectiveMode(tale.fright.level, mode, 1, cfg, rm);
        const fx = effectsFor({ tale, beatIdx: idx, mode, reducedMotion: rm, played: [], maxIntensity: 1, cfg });
        const listed = tale.fright.silenceBefore.includes(idx + 1);
        expect(fx.silenceMs).toBe(listed && eff !== "gentle" ? 900 : 0);
      }),
    );
  });
  it("P4: a gentle result has no narrowing, creep, events, lamp-out, word drop or vibration", () => {
    fc.assert(
      fc.property(arbTale, readerModes, fc.nat(11), fc.double({ min: 0, max: 1, noNaN: true }), (tale, mode, i, mi) => {
        const idx = i % tale.fright.dread.length;
        const rmOn = true;
        for (const rm of [rmOn, false]) {
          if (effectiveMode(tale.fright.level, mode, mi, cfg, rm) !== "gentle") continue;
          const fx = effectsFor({ tale, beatIdx: idx, mode, reducedMotion: rm, played: [], maxIntensity: mi, cfg });
          expect(fx).toMatchObject({ narrow: false, creepRate: 0, events: [], vibrate: false, lampOut: 0, wordDrop: 0, silenceMs: 0 });
        }
      }),
    );
  });
  it("creep runs only at fulldark+ with dread >= 0.5 and no reduced motion", () => {
    const tale = { fright: { level: "nightmare", dread: [0.4, 0.5], silenceBefore: [], events: [] } };
    const a = (beatIdx: number, mode: string, rm = false) => effectsFor({ tale, beatIdx, mode, reducedMotion: rm, played: [], maxIntensity: 1, cfg });
    expect(a(0, "nightmare").creepRate).toBe(0);
    expect(a(1, "nightmare").creepRate).toBe(cfg.creepBaseRate);
    expect(a(1, "night").creepRate).toBe(0);
    expect(a(1, "nightmare", true).creepRate).toBe(0);
  });
  it("P23: night plays nothing above score 3, no vibration", () => {
    fc.assert(
      fc.property(arbTale, fc.nat(11), (tale, i) => {
        const idx = i % tale.fright.dread.length;
        const fx = effectsFor({ tale, beatIdx: idx, mode: "night", reducedMotion: false, played: [], maxIntensity: 1, cfg });
        for (const e of fx.events as { score: number }[]) expect(e.score).toBeLessThanOrEqual(3);
        expect(fx.vibrate).toBe(false);
      }),
    );
  });
  it("level score caps (R9.2) and events already played are not offered again", () => {
    const events = [
      { beat: 1, kind: "sound", score: 4 },
      { beat: 1, kind: "lamp", score: 5 },
    ];
    const tale = { fright: { level: "nightmare", dread: [0.9], silenceBefore: [], events } };
    const at = (mode: string, played: object[] = []) =>
      (effectsFor({ tale, beatIdx: 0, mode, reducedMotion: false, played, maxIntensity: 1, cfg }).events as { score: number }[]).map((e) => e.score);
    expect(at("night")).toEqual([]);
    expect(at("fulldark")).toEqual([4]);
    expect(at("nightmare")).toEqual([4, 5]);
    expect(at("nightmare", [events[0]!])).toEqual([5]);
  });
  it("is pure: does not mutate its input", () => {
    const tale = { fright: { level: "nightmare", dread: [0.9], silenceBefore: [1], events: [{ beat: 1, kind: "sound", score: 4 }] } };
    const before = JSON.stringify(tale);
    effectsFor({ tale, beatIdx: 0, mode: "nightmare", reducedMotion: false, played: [], maxIntensity: 1, cfg });
    expect(JSON.stringify(tale)).toBe(before);
  });
});
