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
      expect(e.audioBadge).toBe(e.slug === "gizo-greedy-birds" ? "synthetic voice (Gemini)" : "Text preview");
      expect(e.packBytes).toBe(0);
    }
    expect(SHELF_ENTRIES.filter((e) => e.provenanceLabel !== "Coming").map((e) => e.slug)).toEqual(["auta-dodo", "gizo-greedy-birds"]);
  });

  it("gizo-greedy-birds has a reader (round r1): a Read link, Modern Boko draft, and the provider-named voice from its own beats", () => {
    const l = landingFor("gizo-greedy-birds")!;
    expect(l.readHref).toBe("/tales/gizo-greedy-birds/read");
    expect(l.status).toBe("Modern Boko draft");
    expect(l.audioBadge).toBe("synthetic voice (Gemini)");
    const tale = JSON.parse(fs.readFileSync("public/data/tales/gizo-greedy-birds.json", "utf8")) as { beats: { audio?: { kind: string; provider: string } }[] };
    expect(tale.beats.every((b) => b.audio?.kind === "synthetic" && b.audio.provider === "gemini")).toBe(true);
  });

  it("carries no Hausa title until a reviewed one can be shown (label guard, MKT 1.3)", () => {
    expect(SHELF_ENTRIES.filter((e) => e.title.ha !== "")).toEqual([]);
  });
});

// Review SF-3 (23 Nov 2026): the teller and the right book are named, from the credit lines in orthography-and-provenance.
import { creditLine, landingFor, SOURCE_BOOK, SOURCE_LABEL } from "../../src/lib/shelf-data";

describe("credit lines (SF-3)", () => {
  it("names Malam Shaihu on every Rattray tale and Hausa Folk-Tales (1914) on every Tremearne tale", () => {
    for (const e of SHELF_ENTRIES) {
      const line = creditLine(e);
      if (e.source.collection === "rattray-1913") {
        expect(line, e.slug).toContain("Malam Shaihu");
        expect(line, e.slug).toContain("Rattray");
        expect(line, e.slug).toContain("1913");
      } else {
        expect(line, e.slug).toContain("Tremearne");
        expect(line, e.slug).toContain("Hausa Folk-Tales");
        expect(line, e.slug).toContain("1914");
      }
      expect(line, e.slug).toContain(String(e.source.story));
    }
  });

  it("agrees with the collection and story number in candidates.json", () => {
    for (const e of SHELF_ENTRIES) {
      const c = JSON.parse(fs.readFileSync("corpus/candidates.json", "utf8")).find((x: { id: string }) => x.id === e.slug) as { source: string };
      expect(c.source.startsWith(e.source.collection === "rattray-1913" ? "Rattray" : "Tremearne"), e.slug).toBe(true);
      expect(new RegExp(`(story|no\\.) ${e.source.story}\\b`).test(c.source), e.slug).toBe(true);
    }
  });

  it("keeps SOURCE_LABEL naming the teller too", () => {
    expect(SOURCE_LABEL["rattray-1913"]).toContain("Malam Shaihu");
    expect(SOURCE_BOOK["tremearne-1913-1914"]).toContain("Hausa Folk-Tales");
  });

  it("SF-3: SOURCE_LABEL is the steering credit line, verbatim", () => {
    const steering = fs.readFileSync(".kiro/steering/orthography-and-provenance.md", "utf8");
    expect(steering).toContain(`\`${SOURCE_LABEL["rattray-1913"]}\``);
    expect(steering).toContain(`\`${SOURCE_LABEL["tremearne-1913-1914"]}\``);
    expect(SOURCE_LABEL["rattray-1913"]).toBe("Malam Shaihu (author), R. S. Rattray (translator), 1913");
  });
});

// Review SF-1: the tale landing page is not blank.
describe("landingFor (SF-1)", () => {
  it("gives a launch tale a title, credit, status and notes, and a Read link only where there is a reader", () => {
    const a = landingFor("auta-dodo");
    expect(a?.title).toBe("How Auta Killed Dodo");
    expect(a?.status).toBe("Modern Boko draft");
    expect(a?.readHref).toBe("/tales/auta-dodo/read");
    expect(a?.shelfHref).toBe("/shelf");
    expect(a?.credit).toContain("Tremearne");
    expect(a?.contentNotes).toContain("killing");
  });

  it("gives a Coming tale no Read link", () => {
    for (const s of ["water-of-ladi", "goat-hyena"]) {
      const l = landingFor(s);
      expect(l?.readHref, s).toBeNull();
      expect(l?.status, s).toMatch(/^Coming/);
      expect(l?.shelfHref, s).toBe("/shelf");
    }
  });

  it("returns null for an unknown slug", () => {
    expect(landingFor("nope")).toBeNull();
  });
});
