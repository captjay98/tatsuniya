// READ 5.1. Properties READ-P21, READ-P22. Requirements READ-R11.1 to READ-R11.4, READ-R11.7.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { densityFor, revealedCount } from "../../src/stage/density.js";

type Word = { w: string; t0: number; t1: number };
const arbWords = fc
  .array(fc.record({ gap: fc.integer({ min: 0, max: 300 }), len: fc.integer({ min: 0, max: 600 }) }), { maxLength: 40 })
  .map((parts) => {
    let t = 0;
    return parts.map((p, i): Word => {
      const t0 = t + p.gap;
      t = t0 + p.len;
      return { w: `w${i}`, t0: t0 / 100, t1: t / 100 };
    });
  });
const levels = ["gentle", "night", "full-dark", "fulldark", "nightmare"];

describe("READ-P21 densityFor", () => {
  it("gentle tale reads, night or above listens by default", () => {
    expect(densityFor("gentle", undefined)).toBe("reading");
    for (const l of ["night", "full-dark", "fulldark", "nightmare"]) expect(densityFor(l, undefined)).toBe("listening");
  });
  it("honours any reader choice except under Gentle or reduced motion", () => {
    fc.assert(
      fc.property(fc.constantFrom(...levels), fc.constantFrom("reading", "listening", "immersive"), (level, choice) => {
        const d = densityFor(level, choice);
        if (level === "gentle") expect(d).toBe("reading");
        else expect(d).toBe(choice);
        expect(densityFor(level, choice, { reducedMotion: true })).toBe("reading");
        expect(densityFor(level, choice, { frightSetting: "gentle" })).toBe("reading");
      }),
    );
  });
  it("ignores an unknown setting", () => {
    expect(densityFor("night", "weird")).toBe("listening");
  });
});

describe("READ-P22 revealedCount", () => {
  it("equals the words with t0 <= t, is non-decreasing, and reaches the full line", () => {
    fc.assert(
      fc.property(arbWords, fc.double({ min: -1, max: 400, noNaN: true }), fc.double({ min: 0, max: 5, noNaN: true }), fc.boolean(), (words, t, dt, soundOn) => {
        const n = revealedCount(words, t, "listening", soundOn);
        expect(n).toBe(words.filter((x) => x.t0 <= t).length);
        expect(revealedCount(words, t + dt, "listening", soundOn)).toBeGreaterThanOrEqual(n);
        const end = words.length ? words[words.length - 1]!.t1 : 0;
        expect(revealedCount(words, end + 0.001, "listening", soundOn)).toBe(words.length);
        expect(revealedCount(words, end + 100, "listening", soundOn)).toBe(words.length);
      }),
    );
  });
  it("reading shows every word; immersive hides until asked", () => {
    const w: Word[] = [{ w: "a", t0: 0, t1: 1 }, { w: "b", t0: 1, t1: 2 }];
    expect(revealedCount(w, 0, "reading", true)).toBe(2);
    expect(revealedCount(w, 0, "immersive", true)).toBe(0);
    expect(revealedCount(w, 5, "immersive", true)).toBe(0);
  });
  it("a non-finite time reveals nothing in listening", () => {
    expect(revealedCount([{ w: "a", t0: 0, t1: 1 }], Number.NaN, "listening", true)).toBe(0);
  });
});
