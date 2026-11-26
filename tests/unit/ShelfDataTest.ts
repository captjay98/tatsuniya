// LIB 2.1. The static shelf list must agree with corpus/candidates.json and the D22 catalogue pins.
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { SHELF_ENTRIES, HAS_READER } from "../../src/lib/shelf-data";
import { PROVIDER_LABELS } from "../../src/lib/tale-status.js";
import { groupByTier, comingEntries, freeCount, launchCount } from "../../src/lib/library";
// @ts-ignore plain JS module without types
import { LAUNCH_ORDER, STRETCH_ORDER, FREE_TIER } from "../../scripts/lib/catalogue.mjs";

const candidates = JSON.parse(fs.readFileSync("corpus/candidates.json", "utf8")) as { id: string; title: string; night: number; minutes: number; launch: string | null; flags: string[] }[];

type Beat = { audio?: { kind?: string; provider?: string } | null };
const PROVIDER: Record<string, string> = PROVIDER_LABELS;
/** The badge a compiled tale's own beats earn (independent re-derivation for the test). */
function expectedBadge(slug: string): string {
  const file = `public/data/tales/${slug}.json`;
  if (!fs.existsSync(file)) return "Text preview";
  const beats = (JSON.parse(fs.readFileSync(file, "utf8")) as { beats: Beat[] }).beats;
  const kinds = beats.map((b) => b.audio?.kind);
  if (kinds.length > 0 && kinds.every((k) => k === "human")) return "Human narration";
  if (kinds.length > 0 && kinds.every((k) => k === "synthetic" || k === "spitch")) {
    const providers = new Set(beats.map((b) => b.audio?.provider ?? (b.audio?.kind === "spitch" ? "spitch" : "")));
    const only = providers.size === 1 ? [...providers][0] : undefined;
    return only && PROVIDER[only] ? `synthetic voice (${PROVIDER[only]})` : "synthetic voice";
  }
  return "Text preview";
}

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

  it("claims no more than the build has: only the HAS_READER tales have a reader, and no entry is Complete or reviewed", () => {
    for (const e of SHELF_ENTRIES) {
      expect(["Modern Boko draft", "Coming"]).toContain(e.provenanceLabel);
      // Derived from the compiled tale's own beats (PR-9), never pinned to a slug. A tale with no compiled file is text.
      expect(e.audioBadge, e.slug).toBe(expectedBadge(e.slug));
      expect(e.packBytes).toBe(0);
    }
    // The derivation is not vacuous: at least one compiled tale carries synthetic Gemini audio and one carries none.
    const badges = SHELF_ENTRIES.map((e) => e.audioBadge);
    expect(badges).toContain("synthetic voice (AI)");
    expect(badges).toContain("Text preview");
    // dodo-magic-door's compiled beats carry synthetic Gemini audio, so the shelf must say so.
    expect(SHELF_ENTRIES.find((e) => e.slug === "dodo-magic-door")?.audioBadge).toBe(expectedBadge("dodo-magic-door"));
    // Derived from the explicit reader gate (option b, PR-9), in shelf order; never a hard-coded list.
    expect(SHELF_ENTRIES.filter((e) => e.provenanceLabel !== "Coming").map((e) => e.slug)).toEqual(SHELF_ENTRIES.map((e) => e.slug).filter((s) => HAS_READER.has(s)));
    // Not circular: every HAS_READER tale has a compiled JSON whose review is unsigned (a Modern Boko draft, never complete).
    for (const s of HAS_READER) {
      const t = JSON.parse(fs.readFileSync(`public/data/tales/${s}.json`, "utf8")) as { review?: { by?: string | null; date?: string | null } };
      expect(t.review?.by ?? null, `${s} review.by`).toBeNull();
    }
    // Audited (tale-auditor PASS) and gated in: dodo-magic-door and water-of-ladi on 25 Nov 2026, lion-leopard round 3 on 25 Nov 2026.
    for (const s of ["dodo-magic-door", "water-of-ladi", "lion-leopard"]) expect(HAS_READER.has(s), s).toBe(true);
  });

  it("gizo-greedy-birds has a reader (round r1): a Read link, Modern Boko draft, and the provider-named voice from its own beats", () => {
    const l = landingFor("gizo-greedy-birds")!;
    expect(l.readHref).toBe("/tales/gizo-greedy-birds/read");
    expect(l.status).toBe("Modern Boko draft");
    expect(l.audioBadge).toBe("synthetic voice (AI)");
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
    // Derived (PR-9): the first launch tale outside HAS_READER, plus a stretch tale.
    const unbuilt = SHELF_ENTRIES.find((e) => e.launch === "locked" && !HAS_READER.has(e.slug))?.slug;
    for (const s of [...(unbuilt ? [unbuilt] : []), "goat-hyena"]) {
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
