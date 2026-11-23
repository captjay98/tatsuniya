// LIB 1.3. Requirements LIB-R1.1 to LIB-R1.4, LIB-R1.7. Properties LIB-P1 (partition), LIB-P2 (honest cards).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { badgeFor, comingEntries, freeCount, groupByTier, launchCount, type ShelfEntry } from "../../src/lib/library";

const entry = (i: number): fc.Arbitrary<ShelfEntry> => fc.record({
  slug: fc.constant(`tale-${i}`),
  night: fc.constantFrom(1, 2, 3) as fc.Arbitrary<1 | 2 | 3>,
  frightLevel: fc.constantFrom("gentle", "night", "full-dark") as fc.Arbitrary<ShelfEntry["frightLevel"]>,
  launch: fc.constantFrom("locked", "stretch") as fc.Arbitrary<ShelfEntry["launch"]>,
  order: fc.constant(i + 1),
  free: fc.boolean(),
  audioBadge: fc.constantFrom("Human narration", "Text + synthetic audio (Spitch)", "Text preview"),
  provenanceLabel: fc.constantFrom("Modern Boko draft", "Modern Boko", "Complete", "Coming"),
  packBytes: fc.nat(9_000_000),
});
const catalogue = fc.integer({ min: 0, max: 10 }).chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => entry(i))));
const FILTERS = ["All", "Dusk", "Evening", "Late Night"] as const;

describe("LIB-P1: shelf grouping is a partition", () => {
  it("every visible launch tale appears in exactly one group, the one named by its night", () => {
    fc.assert(fc.property(catalogue, fc.boolean(), (entries, family) => {
      const groups = groupByTier(entries, family, "All");
      expect(groups.map((g) => g.night)).toEqual([1, 2, 3]);
      const visible = entries.filter((e) => e.launch === "locked" && !(family && e.frightLevel === "full-dark"));
      const flat = groups.flatMap((g) => g.entries.map((e) => e.slug));
      expect([...flat].sort()).toEqual(visible.map((e) => e.slug).sort());
      expect(new Set(flat).size).toBe(flat.length);
      for (const g of groups) for (const e of g.entries) expect(e.night).toBe(g.night);
    }));
  });

  it("Family Mode removes exactly the full-dark tales", () => {
    fc.assert(fc.property(catalogue, (entries) => {
      const on = groupByTier(entries, true).flatMap((g) => g.entries);
      const off = groupByTier(entries, false).flatMap((g) => g.entries);
      expect(on.some((e) => e.frightLevel === "full-dark")).toBe(false);
      expect(off.filter((e) => e.frightLevel !== "full-dark").map((e) => e.slug)).toEqual(on.map((e) => e.slug).sort((a, b) => off.findIndex((x) => x.slug === a) - off.findIndex((x) => x.slug === b)));
    }));
  });

  it("a filter shows one tier, and All is the union of the three", () => {
    fc.assert(fc.property(catalogue, fc.boolean(), (entries, family) => {
      const all = groupByTier(entries, family, "All").flatMap((g) => g.entries.map((e) => e.slug));
      const byFilter = FILTERS.slice(1).flatMap((f) => groupByTier(entries, family, f as "Dusk").flatMap((g) => g.entries.map((e) => e.slug)));
      expect([...byFilter].sort()).toEqual([...all].sort());
      expect(groupByTier(entries, family, "Dusk").every((g) => g.night === 1)).toBe(true);
      expect(groupByTier(entries, family, "Evening").every((g) => g.night === 2)).toBe(true);
      expect(groupByTier(entries, family, "Late Night").every((g) => g.night === 3)).toBe(true);
    }));
  });

  it("each group is in build order and a stretch tale is never in a group", () => {
    fc.assert(fc.property(catalogue, (entries) => {
      for (const g of groupByTier([...entries].reverse(), false)) {
        expect(g.entries.map((e) => e.order)).toEqual([...g.entries.map((e) => e.order)].sort((a, b) => a - b));
        expect(g.entries.every((e) => e.launch === "locked")).toBe(true);
      }
    }));
  });

  it("fails closed in Family Mode on a level it does not know", () => {
    const odd = { slug: "x", night: 1, frightLevel: "nightmare", launch: "locked", order: 1, free: false, audioBadge: "Text preview", provenanceLabel: "Modern Boko draft", packBytes: 0 } as unknown as ShelfEntry;
    expect(groupByTier([odd], true).flatMap((g) => g.entries)).toEqual([]);
    expect(groupByTier([odd], false).flatMap((g) => g.entries)).toEqual([odd]);
  });
});

describe("LIB-P2: cards are honest", () => {
  it("the badge is the catalogue's own labels, and free follows the flag", () => {
    fc.assert(fc.property(catalogue, (entries) => {
      for (const e of entries.filter((x) => x.launch === "locked")) {
        const b = badgeFor(e);
        expect(b.audio).toBe(e.audioBadge);
        expect(b.status).toBe(e.provenanceLabel);
        expect(b.free).toBe(e.free);
        expect(b.readable).toBe(true);
      }
    }));
  });

  it("a stretch entry is Coming, has no Read link or download, and is never free", () => {
    fc.assert(fc.property(catalogue, (entries) => {
      for (const e of entries.filter((x) => x.launch === "stretch")) {
        const b = badgeFor(e);
        expect(b.free).toBe(false);
        expect(b.readable).toBe(false);
        expect(b.downloadable).toBe(false);
        expect(["Coming", "Coming · Text Preview", "Complete"]).toContain(b.status);
      }
    }));
  });

  it("an unbuilt stretch tale says Coming; a text-only one says Coming · Text Preview; only a finished one says Complete", () => {
    const base = { slug: "s", night: 1, frightLevel: "gentle", launch: "stretch", order: 8, free: true, packBytes: 0 } as const;
    expect(badgeFor({ ...base, audioBadge: "Text preview", provenanceLabel: "Coming" }).status).toBe("Coming");
    expect(badgeFor({ ...base, audioBadge: "Text preview", provenanceLabel: "Modern Boko draft" }).status).toBe("Coming · Text Preview");
    expect(badgeFor({ ...base, audioBadge: "Human narration", provenanceLabel: "Complete" }).status).toBe("Complete");
  });

  it("the free count is the number of flagged launch tales and the launch count excludes stretch", () => {
    fc.assert(fc.property(catalogue, (entries) => {
      expect(freeCount(entries)).toBe(entries.filter((e) => e.launch === "locked" && e.free).length);
      expect(launchCount(entries)).toBe(entries.filter((e) => e.launch === "locked").length);
      expect(comingEntries(entries).every((e) => e.launch === "stretch")).toBe(true);
      expect(comingEntries(entries)).toHaveLength(entries.filter((e) => e.launch === "stretch").length);
    }));
  });
});
