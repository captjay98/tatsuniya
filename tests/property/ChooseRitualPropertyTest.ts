// READ 1.2. Property READ-P7 (gate choice is a function of the hour). Requirements READ-R4.2, READ-R4.5.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { chooseRitual, ritualForClock } from "../../src/stage/gate.js";

describe("READ-P7 chooseRitual", () => {
  it("is tsinke+call exactly when 6 <= hour < 18, for every hour 0..23", () => {
    for (let h = 0; h < 24; h++) {
      expect(chooseRitual(h)).toBe(h >= 6 && h < 18 ? "tsinke+call" : "call");
    }
  });

  it("depends on the hour only (same hour, same answer)", () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 23 }), (h) => chooseRitual(h) === chooseRitual(h)));
  });

  it("boundaries: 05 is call, 06 is tsinke+call, 17 is tsinke+call, 18 is call", () => {
    expect([5, 6, 17, 18].map(chooseRitual)).toEqual(["call", "tsinke+call", "tsinke+call", "call"]);
  });

  it("READ-R4.5: the hour comes from an injectable clock", () => {
    expect(ritualForClock(() => new Date(2026, 10, 22, 7, 0, 0))).toBe("tsinke+call");
    expect(ritualForClock(() => new Date(2026, 10, 22, 23, 59, 0))).toBe("call");
    expect(ritualForClock(() => new Date(2026, 10, 22, 0, 0, 0))).toBe("call");
  });

  it("rejects an hour outside 0..23 or a non-integer (never guesses)", () => {
    for (const bad of [-1, 24, 6.5, Number.NaN]) expect(() => chooseRitual(bad)).toThrow(RangeError);
  });
});
