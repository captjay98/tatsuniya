// LIB 2.1. The static shelf list must agree with corpus/candidates.json and the D22 catalogue pins.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { groupByTier, comingEntries, freeCount, launchCount } from "../../src/lib/library";
// @ts-ignore plain JS module without types
import { LAUNCH_ORDER, STRETCH_ORDER, FREE_TIER } from "../../scripts/lib/catalogue.mjs";

const candidates = JSON.parse(fs.readFileSync("corpus/candidates.json", "utf8")) as { id: string; title: string; night: number; minutes: number; launch: string | null; flags: string[] }[];

describe("SHELF_ENTRIES", () => {
  it("is the seven launch tales in build order, then the three stretch tales (D22)", () => {
    expect(SHELF_ENTRIES.map((e) => e.slug)).toEqual([...LAUNCH_ORDER, ...STRETCH_ORDER]);
    expect(SHELF_ENTRIES.map((e) => e.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(launchCount(SHELF_ENTRIES)).toBe(7);
    expect(comingEntries(SHELF_ENTRIES)).toHaveLength(3);
  });

  it("takes title, night, minutes and notes from candidates.json, never from memory", () => {
    for (const e of SHELF_ENTRIES) {
      const c = candidates.find((x) => x.id === e.slug);
      expect(c, e.slug).toBeDefined();
      expect(e.title.en).toBe(c?.title);
      expect(e.night).toBe(c?.night);
      expect(e.minutes).toBe(c?.minutes);
      expect(e.contentNotes).toEqual(c?.flags);
      expect(e.launch).toBe(c?.launch);
    }
  });

  it("marks exactly the free tier and counts three free launch tales", () => {
    expect(SHELF_ENTRIES.filter((e) => e.free).map((e) => e.slug).sort()).toEqual([...FREE_TIER].sort());
    expect(freeCount(SHELF_ENTRIES)).toBe(3);
  });

  it("Family Mode hides exactly the four full-dark launch tales", () => {
    const shown = groupByTier(SHELF_ENTRIES, true).flatMap((g) => g.entries.map((e) => e.slug));
    const hidden = LAUNCH_ORDER.filter((s: string) => !shown.includes(s)).sort();
    expect(hidden).toEqual(["auta-dodo", "baby-witch-town", "cheated-death", "dodo-magic-door"]);
  });

  it("claims no more than the build has: only auta-dodo has a reader, and no entry is Complete or reviewed", () => {
    for (const e of SHELF_ENTRIES) {
      expect(["Modern Boko draft", "Coming"]).toContain(e.provenanceLabel);
      expect(e.audioBadge).toBe("Text preview");
      expect(e.packBytes).toBe(0);
    }
    expect(SHELF_ENTRIES.filter((e) => e.provenanceLabel !== "Coming").map((e) => e.slug)).toEqual(["auta-dodo"]);
  });

  it("carries no Hausa title until a reviewed one can be shown (label guard, MKT 1.3)", () => {
    expect(SHELF_ENTRIES.filter((e) => e.title.ha !== "")).toEqual([]);
  });
});
