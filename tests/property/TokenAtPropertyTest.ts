// READ 1.3. Property READ-P10 (current token is unique and correct). Requirement READ-R5.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { tokenAt } from "../../src/stage/player.js";

type Word = { w: string; t0: number; t1: number };

// Non-decreasing words: each t0 >= previous t1 is not required, only t0 <= t1 and t0 non-decreasing.
const arbWords = fc
  .array(fc.record({ gap: fc.integer({ min: 0, max: 400 }), len: fc.integer({ min: 0, max: 800 }) }), { maxLength: 40 })
  .map((parts) => {
    let t = 0;
    const out: Word[] = [];
    parts.forEach((p, i) => {
      const t0 = t + p.gap;
      const t1 = t0 + p.len;
      out.push({ w: `w${i}`, t0: t0 / 100, t1: t1 / 100 });
      t = t1;
    });
    return out;
  });

describe("READ-P10 tokenAt", () => {
  it("returns the index whose [t0, t1) contains t, else -1", () => {
    fc.assert(
      fc.property(arbWords, fc.double({ min: -1, max: 400, noNaN: true }), (words, t) => {
        const idx = tokenAt(words, t);
        const containing = words.map((x, i) => (t >= x.t0 && t < x.t1 ? i : -1)).filter((i) => i >= 0);
        if (containing.length === 0) expect(idx).toBe(-1);
        else expect(containing).toContain(idx);
      }),
    );
  });

  it("is unique when the intervals do not overlap and is -1 outside every interval", () => {
    fc.assert(
      fc.property(arbWords, fc.integer({ min: 0, max: 40000 }), (words, tc) => {
        const t = tc / 100;
        const hits = words.filter((x) => t >= x.t0 && t < x.t1).length;
        expect(hits).toBeLessThanOrEqual(1);
        const idx = tokenAt(words, t);
        expect(hits === 0 ? idx === -1 : idx >= 0).toBe(true);
      }),
    );
  });

  it("half-open: t0 belongs to the word, t1 to the next (or nothing)", () => {
    const words = [
      { w: "a", t0: 0, t1: 1 },
      { w: "b", t0: 1, t1: 2 },
    ];
    expect([tokenAt(words, 0), tokenAt(words, 0.999), tokenAt(words, 1), tokenAt(words, 2), tokenAt(words, -0.1)]).toEqual([0, 0, 1, -1, -1]);
  });

  it("empty words, NaN and non-finite times give -1", () => {
    expect(tokenAt([], 1)).toBe(-1);
    expect(tokenAt([{ w: "a", t0: 0, t1: 1 }], Number.NaN)).toBe(-1);
    expect(tokenAt([{ w: "a", t0: 0, t1: 1 }], Number.POSITIVE_INFINITY)).toBe(-1);
  });
});
