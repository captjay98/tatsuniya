// FRIGHT 1.2. Property FRIGHT-P5. Requirements FRIGHT-R2.1 to R2.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { stepCreep } from "../../src/stage/creep.js";

const step = fc.record({ dt: fc.double({ min: 0, max: 5, noNaN: true }), lit: fc.boolean() });

describe("FRIGHT-P5 stepCreep", () => {
  it("stays in [0, 1], rises while unlit, falls while lit", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), fc.array(step, { maxLength: 40 }), fc.double({ min: 0.001, max: 1, noNaN: true }), (start, steps, rate) => {
        let c = start;
        for (const s of steps) {
          const n = stepCreep(c, s.dt, s.lit, rate, cfg);
          expect(n).toBeGreaterThanOrEqual(0);
          expect(n).toBeLessThanOrEqual(1);
          if (s.lit) expect(n).toBeLessThanOrEqual(c);
          else expect(n).toBeGreaterThanOrEqual(c);
          c = n;
        }
      }),
    );
  });
  it("the unlit rate is 1.35 times the base rate (config creepUnlitFactor)", () => {
    expect(cfg.creepUnlitFactor).toBe(1.35);
    expect(stepCreep(0, 1, false, 0.1, cfg)).toBeCloseTo(0.135, 10);
    expect(stepCreep(0, 2, false, 0.1, { ...cfg, creepUnlitFactor: 2 })).toBeCloseTo(0.4, 10);
  });
  it("lamp over the monster pushes it back", () => {
    expect(stepCreep(0.5, 1, true, 0.1, cfg)).toBeCloseTo(0.5 - 0.1 * cfg.creepLitBackoff, 10);
    expect(stepCreep(0.1, 10, true, 0.1, cfg)).toBe(0);
  });
  it("rate 0 (Gentle, reduced motion) forces 0; bad input stays in range", () => {
    expect(stepCreep(0.7, 1, false, 0, cfg)).toBe(0);
    expect(stepCreep(Number.NaN, 1, false, 0.1, cfg)).toBe(0.135);
    expect(stepCreep(0.5, Number.NaN, false, 0.1, cfg)).toBe(0.5);
    expect(stepCreep(5, 1, false, 0.1, cfg)).toBe(1);
  });
});
