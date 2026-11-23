// FRIGHT 1.4. Property FRIGHT-P9. Requirement FRIGHT-R4.1.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import cfg from "../../config/fright.json";
import { heartbeatBpm } from "../../src/stage/audio.js";

describe("FRIGHT-P9 heartbeatBpm", () => {
  it("is 50 at 0 and 140 at 1, from config", () => {
    expect(heartbeatBpm(0, cfg)).toBe(50);
    expect(heartbeatBpm(1, cfg)).toBe(140);
    expect(heartbeatBpm(0, { heartbeat: { minBpm: 60, maxBpm: 100 } })).toBe(60);
  });
  it("is non-decreasing in dread over [0, 1] and clamps outside", () => {
    fc.assert(
      fc.property(fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: 0, max: 1, noNaN: true }), (a, b) => {
        const [lo, hi] = a <= b ? [a, b] : [b, a];
        expect(heartbeatBpm(lo, cfg)).toBeLessThanOrEqual(heartbeatBpm(hi, cfg));
      }),
    );
    expect(heartbeatBpm(-3, cfg)).toBe(50);
    expect(heartbeatBpm(7, cfg)).toBe(140);
    expect(heartbeatBpm(Number.NaN, cfg)).toBe(50);
  });
});
