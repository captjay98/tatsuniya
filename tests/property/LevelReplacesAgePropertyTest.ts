// CORP 3.1. Property CORP-P5, requirement CORP-R2.4: the provisional age tag is replaced by an adult-first
// fright.level (from corpus/launch.json, never from the age) and plain contentNotes (from the candidate's flags).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { levelReplacesAge } from "../../src/lib/cleanup.js";

const ages = ["4+", "5+", "6+", "7+", "8+", "10+"];
const levels = ["gentle", "night", "full-dark", "nightmare"] as const;
const flags = ["killing", "eating people", "beating", "death", "slavery", "marriage/wives"];

describe("CORP-P5 level replaces age", () => {
  it("takes the level from the launch entry and the notes from the flags, and carries no age", () => {
    const r = levelReplacesAge({ id: "x", age: "4+", flags: ["killing", "death"] }, { frightLevel: "full-dark" });
    expect(r).toEqual({ level: "full-dark", contentNotes: ["killing", "death"] });
    expect(JSON.stringify(r)).not.toMatch(/age|\+/);
  });

  it("the level never depends on the age, and the output never carries an age", () => {
    fc.assert(
      fc.property(fc.constantFrom(...ages), fc.constantFrom(...ages), fc.constantFrom(...levels), fc.subarray(flags), (a, b, level, fl) => {
        const x = levelReplacesAge({ id: "x", age: a, flags: fl }, { frightLevel: level });
        const y = levelReplacesAge({ id: "x", age: b, flags: fl }, { frightLevel: level });
        expect(x).toEqual(y);
        expect(x.level).toBe(level);
        expect(Object.keys(x).sort()).toEqual(["contentNotes", "level"]);
      }),
      { numRuns: 200 },
    );
  });

  it("keeps flag order and drops duplicates and blanks", () => {
    expect(levelReplacesAge({ id: "x", flags: ["death", "killing", "death", " "] }, { frightLevel: "night" }).contentNotes).toEqual(["death", "killing"]);
  });

  it("a gentle tale may have no notes", () => {
    expect(levelReplacesAge({ id: "x", age: "4+", flags: [] }, { frightLevel: "gentle" })).toEqual({ level: "gentle", contentNotes: [] });
  });

  it("fails closed: a missing or unknown level throws and an age string is never mapped to a level", () => {
    expect(() => levelReplacesAge({ id: "x", age: "10+", flags: [] }, undefined)).toThrow(/frightLevel/);
    expect(() => levelReplacesAge({ id: "x", age: "10+", flags: [] }, {})).toThrow(/frightLevel/);
    expect(() => levelReplacesAge({ id: "x", flags: [] }, { frightLevel: "scary" })).toThrow(/frightLevel/);
  });
});
