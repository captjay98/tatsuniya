// FRIGHT 1.8. Property FRIGHT-P22. Requirement FRIGHT-R12.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { dropPlan } from "../../src/stage/words.js";

const words = (n: number) => Array.from({ length: n }, (_, i) => `w${i}`);

describe("dropPlan (FRIGHT-P22)", () => {
  it("returns nothing below dread 0.7", () => {
    expect(dropPlan(words(10), 0.69, cfg)).toEqual([]);
    expect(dropPlan(words(10), 0, cfg)).toEqual([]);
  });
  it("returns indices at dread 0.7 and above", () => {
    expect(dropPlan(words(10), 0.7, cfg).length).toBeGreaterThan(0);
  });
  it("at most maxDroppedWords, distinct, in range, ascending", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 40 }), fc.double({ min: 0, max: 1, noNaN: true }), (n, dread) => {
        const plan = dropPlan(words(n), dread, cfg);
        expect(plan.length).toBeLessThanOrEqual(cfg.maxDroppedWords);
        expect(plan.length).toBeLessThanOrEqual(n);
        expect(new Set(plan).size).toBe(plan.length);
        for (const i of plan) { expect(Number.isInteger(i)).toBe(true); expect(i).toBeGreaterThanOrEqual(0); expect(i).toBeLessThan(n); }
        expect([...plan].sort((a, b) => a - b)).toEqual(plan);
        if (dread < 0.7) expect(plan).toEqual([]);
      }),
    );
  });
  it("reads maxDroppedWords from config", () => {
    expect(dropPlan(words(10), 1, { ...cfg, maxDroppedWords: 1 })).toHaveLength(1);
    expect(dropPlan(words(10), 1, { ...cfg, maxDroppedWords: 0 })).toEqual([]);
    expect(dropPlan(words(10), 1, { ...cfg, maxDroppedWords: 5 })).toHaveLength(5);
  });
  it("is deterministic (same line, same plan)", () => {
    expect(dropPlan(words(12), 0.9, cfg)).toEqual(dropPlan(words(12), 0.9, cfg));
  });
  it("never removes a node: the input is not mutated and a plan is only indices", () => {
    const w = words(8);
    const copy = [...w];
    const plan = dropPlan(w, 1, cfg);
    expect(w).toEqual(copy);
    expect(plan.every((i) => typeof i === "number")).toBe(true);
  });
  it("fails closed on junk input", () => {
    expect(dropPlan(undefined as never, 1, cfg)).toEqual([]);
    expect(dropPlan(words(5), NaN, cfg)).toEqual([]);
    expect(dropPlan(words(5), 1, undefined as never)).toEqual([]);
    expect(dropPlan(words(5), 1, { ...cfg, maxDroppedWords: -2 })).toEqual([]);
  });
});
