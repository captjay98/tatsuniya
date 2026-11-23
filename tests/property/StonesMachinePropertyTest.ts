// FRIGHT 1.3. Property FRIGHT-P7. Requirements FRIGHT-R3.2 to R3.5.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { initialStones, stonesReducer, dawnFor } from "../../src/stage/stones.js";

const ev = fc.constantFrom("throw", "skip", "lampOn", "lampOff");

describe("FRIGHT-P7 Seven Stones machine", () => {
  it("thrown is in [0, 7], never decreases, dawn is 1 exactly when done", () => {
    fc.assert(
      fc.property(fc.array(ev, { maxLength: 60 }), (events) => {
        let s = initialStones();
        for (const e of events) {
          const n = stonesReducer(s, e);
          expect(n.thrown).toBeLessThanOrEqual(7);
          expect(n.thrown).toBeGreaterThanOrEqual(s.thrown);
          expect(n.done).toBe(s.done || n.thrown === 7);
          expect(dawnFor(n)).toBe(n.done ? 1 : 0);
          s = n;
        }
      }),
    );
  });
  it("a throw without the lamp on the monster leaves thrown unchanged and shows the hint", () => {
    const s = stonesReducer(initialStones(), "throw");
    expect(s.thrown).toBe(0);
    expect(s.hint).toBe(true);
  });
  it("a lamped throw counts one stone and plays the sizzle; the seventh ends it with the dawn chord", () => {
    let s = stonesReducer(initialStones(), "lampOn");
    s = stonesReducer(s, "throw");
    expect(s).toMatchObject({ thrown: 1, hint: false, cue: "sizzle" });
    for (let i = 0; i < 6; i++) s = stonesReducer(s, "throw");
    expect(s).toMatchObject({ thrown: 7, done: true, cue: "dawn" });
    expect(stonesReducer(s, "throw").thrown).toBe(7);
  });
  it("skip always reaches done with thrown 7 and no fright cue, from any state", () => {
    fc.assert(
      fc.property(fc.array(ev, { maxLength: 30 }), (events) => {
        let s = initialStones();
        for (const e of events) s = stonesReducer(s, e);
        const k = stonesReducer(s, "skip");
        expect(k).toMatchObject({ thrown: 7, done: true, cue: null, hint: false });
        expect(dawnFor(k)).toBe(1);
      }),
    );
  });
  it("accepts {type} events, restores a persisted count (R3.7), exposes text, ignores junk", () => {
    expect(stonesReducer(initialStones(), { type: "lampOn" }).lamped).toBe(true);
    expect(initialStones(3).thrown).toBe(3);
    expect(initialStones(9).done).toBe(true);
    expect(initialStones(-2).thrown).toBe(0);
    expect(initialStones(3).text).toBe("3 of 7");
    const s = initialStones();
    expect(stonesReducer(s, "nonsense")).toEqual(s);
  });
});
