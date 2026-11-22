// READ 6.4. Property READ-P26. Requirements READ-R13.1 to READ-R13.3 (decision D16).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { startLevel, LEVELS, goDarker } from "../../src/stage/first-run.js";

const rank = (l: string) => LEVELS.indexOf(l);
const taleLevels = fc.constantFrom("gentle", "night", "full-dark", "fulldark", "nightmare");
const norm = (l: string) => (l === "full-dark" ? "fulldark" : l);
const cfg = { firstRunLevel: "night" };
const thresholds = { nightmare: 0.9, fulldark: 0.5, night: 0.2 };
const capFor = (m: number) => (m >= 0.9 ? "nightmare" : m >= 0.5 ? "fulldark" : m >= 0.2 ? "night" : "gentle");

describe("READ-P26 startLevel", () => {
  it("the first-ever open starts at the lower of Night and the tale level", () => {
    fc.assert(
      fc.property(taleLevels, (tale) => {
        const got = startLevel(false, tale, undefined, cfg, false);
        expect(got).toBe(rank(norm(tale)) < rank("night") ? "gentle" : "night");
      }),
    );
  });
  it("reads firstRunLevel from config, not a constant", () => {
    expect(startLevel(false, "nightmare", undefined, { firstRunLevel: "fulldark" }, false)).toBe("fulldark");
    expect(startLevel(false, "gentle", undefined, { firstRunLevel: "fulldark" }, false)).toBe("gentle");
  });
  it("afterwards it is the tale's level, capped by the reader's choice and the global cap", () => {
    fc.assert(
      fc.property(taleLevels, fc.option(taleLevels, { nil: undefined }), fc.double({ min: 0, max: 1, noNaN: true }), (tale, choice, maxIntensity) => {
        const got = startLevel(true, tale, choice, { ...cfg, maxIntensity, levelThresholds: thresholds }, false);
        const cap = capFor(maxIntensity);
        expect(rank(got)).toBeLessThanOrEqual(rank(norm(tale)));
        expect(rank(got)).toBeLessThanOrEqual(rank(cap));
        if (choice) expect(rank(got)).toBeLessThanOrEqual(rank(norm(choice)));
        else expect(rank(got)).toBe(Math.min(rank(norm(tale)), rank(cap)));
      }),
    );
  });
  it("maxIntensity maps to a level through levelThresholds (interfaces 1.5): below night only Gentle remains", () => {
    const at = (maxIntensity: number) => startLevel(true, "nightmare", undefined, { levelThresholds: thresholds, maxIntensity }, false);
    expect(at(1)).toBe("nightmare");
    expect(at(0.9)).toBe("nightmare");
    expect(at(0.89)).toBe("fulldark");
    expect(at(0.5)).toBe("fulldark");
    expect(at(0.49)).toBe("night");
    expect(at(0.2)).toBe("night");
    expect(at(0.19)).toBe("gentle");
    expect(at(0)).toBe("gentle");
  });
  it("the reader's intensityCap only lowers the ceiling, never raises it", () => {
    const c = { levelThresholds: thresholds, maxIntensity: 0.5 };
    expect(startLevel(true, "nightmare", undefined, { ...c, intensityCap: 1 }, false)).toBe("fulldark");
    expect(startLevel(true, "nightmare", undefined, { ...c, intensityCap: 0.25 }, false)).toBe("night");
  });
  it("topLevelEnabled false removes nightmare", () => {
    expect(startLevel(true, "nightmare", undefined, { ...cfg, topLevelEnabled: false }, false)).toBe("fulldark");
  });
  it("Reduced Motion forces Gentle, first run or not", () => {
    fc.assert(fc.property(fc.boolean(), taleLevels, fc.option(taleLevels, { nil: undefined }), (done, tale, choice) => { expect(startLevel(done, tale, choice, cfg, true)).toBe("gentle"); }));
  });
  it("never starts above the tale's own level", () => {
    fc.assert(fc.property(fc.boolean(), taleLevels, taleLevels, (done, tale, choice) => { expect(rank(startLevel(done, tale, choice, cfg, false))).toBeLessThanOrEqual(rank(norm(tale))); }));
  });
});

describe("goDarker", () => {
  it("steps one level up and can reach nightmare from full dark", () => {
    expect(goDarker("gentle")).toBe("night");
    expect(goDarker("night")).toBe("fulldark");
    expect(goDarker("fulldark")).toBe("nightmare");
    expect(goDarker("nightmare")).toBe("nightmare");
  });
  it("stops at the cap", () => {
    expect(goDarker("night", { levelThresholds: thresholds, maxIntensity: 0.3 })).toBe("night");
    expect(goDarker("fulldark", { topLevelEnabled: false })).toBe("fulldark");
  });
  it("never goes above the tale's own level (FRIGHT-R9.3)", () => {
    expect(goDarker("night", {}, "night")).toBe("night");
    expect(goDarker("night", {}, "full-dark")).toBe("fulldark");
    expect(goDarker("fulldark", {}, "full-dark")).toBe("fulldark");
    expect(goDarker("fulldark", {}, "nightmare")).toBe("nightmare");
  });
});
