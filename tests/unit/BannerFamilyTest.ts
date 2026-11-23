// Review SF-2: with Family Mode on, the Continue banner never offers a full-dark tale (LIB-R1.4).
import { describe, expect, it } from "vitest";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";
import { bannerCandidate } from "../../src/lib/library";
import type { Progress } from "../../src/lib/storage";

const rec = (beatIdx: number, updatedAt: string) => ({ beatIdx, frightMode: "night", completed: false, updatedAt });
const progress = {
  lastTaleId: "auta-dodo",
  tales: { "auta-dodo": rec(4, "2026-11-23T20:00:00Z"), "gizo-greedy-birds": rec(1, "2026-11-23T19:00:00Z") },
} as unknown as Progress;

describe("bannerCandidate", () => {
  const readable = ["auta-dodo", "gizo-greedy-birds"];
  it("offers the most recent tale when Family Mode is off", () => {
    expect(bannerCandidate(progress, SHELF_ENTRIES, readable, false)?.slug).toBe("auta-dodo");
  });
  it("skips a full-dark tale when Family Mode is on and falls to the next visible one", () => {
    expect(bannerCandidate(progress, SHELF_ENTRIES, readable, true)?.slug).toBe("gizo-greedy-birds");
  });
  it("offers nothing when only full-dark progress exists and Family Mode is on", () => {
    const only = { lastTaleId: "auta-dodo", tales: { "auta-dodo": rec(4, "2026-11-23T20:00:00Z") } } as unknown as Progress;
    expect(bannerCandidate(only, SHELF_ENTRIES, readable, true)).toBeNull();
  });
});
