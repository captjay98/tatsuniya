// MKT 6.2 (MKT-R4.2, MKT-R4.4; MKT-P14). The home page's tale cards come from the catalogue: seven launch tales in build order, then
// three stretch tales as "Coming". A card says "Ready" only when the catalogue says the tale has text; nothing is invented.
import { describe, expect, it } from "vitest";
import { taleCards, launchCards, stretchCards } from "../../src/lib/marketing/tale-cards";
import { SHELF_ENTRIES, SOURCE_LABEL } from "../../src/lib/shelf-data";
import { isLabel } from "../../src/content/marketing/labels";
import { LAUNCH_ORDER, STRETCH_ORDER } from "../../scripts/lib/catalogue.mjs";

describe("MKT-P14: the cards are the catalogue", () => {
  const cards = taleCards();

  it("lists the seven launch tales in build order, then the three stretch tales", () => {
    expect(launchCards().map((c) => c.slug)).toEqual([...LAUNCH_ORDER]);
    expect(stretchCards().map((c) => c.slug)).toEqual([...STRETCH_ORDER]);
    expect(cards.map((c) => c.slug)).toEqual([...LAUNCH_ORDER, ...STRETCH_ORDER]);
    expect(launchCards()).toHaveLength(7);
  });

  it("every card has a title, the collector credit, a fright level, content notes, a provenance label, an audio badge and a link", () => {
    for (const c of cards) {
      const e = SHELF_ENTRIES.find((x) => x.slug === c.slug)!;
      expect(c.title).toBe(e.title.en);
      expect(c.credit).toBe(SOURCE_LABEL[e.source.collection]);
      expect(c.frightLabel).toMatch(/^(Gentle|Night|Full Dark)$/);
      expect(c.contentNotes).toEqual(e.contentNotes);
      expect(c.provenanceLabel).toBe(e.provenanceLabel);
      expect(c.audioBadge).toBe(e.audioBadge);
      expect(c.href).toBe(`/tales/${c.slug}`);
    }
  });

  it("status and badges use words from the closed label list", () => {
    for (const c of cards) {
      expect(isLabel(c.status), c.status).toBe(true);
      expect(isLabel(c.provenanceLabel), c.provenanceLabel).toBe(true);
      expect(isLabel(c.audioBadge), c.audioBadge).toBe(true);
    }
  });

  it("a stretch tale is always Coming and never counted as a launch tale", () => {
    for (const c of stretchCards()) {
      expect(c.status).toBe("Coming");
      expect(c.launch).toBe("stretch");
      expect(c.readable).toBe(false);
    }
    expect(cards.filter((c) => c.launch === "locked")).toHaveLength(7);
  });

  it("Ready comes from the file: a tale whose provenance label is Coming is Coming, a tale with text is Ready", () => {
    const ready = cards.filter((c) => c.status === "Ready").map((c) => c.slug);
    const withText = SHELF_ENTRIES.filter((e) => e.launch === "locked" && e.provenanceLabel !== "Coming").map((e) => e.slug);
    expect(ready).toEqual(withText);
    // Change the data and the card follows: nothing is hard-coded.
    const flipped = SHELF_ENTRIES.map((e) => (e.slug === "gizo-greedy-birds" ? { ...e, provenanceLabel: "Modern Boko draft" } : e));
    expect(taleCards(flipped).find((c) => c.slug === "gizo-greedy-birds")!.status).toBe("Ready");
    const emptied = SHELF_ENTRIES.map((e) => ({ ...e, provenanceLabel: "Coming" }));
    expect(taleCards(emptied).filter((c) => c.status === "Ready")).toEqual([]);
  });

  it("no tale reads as playable unless it is Ready, and only a Ready tale says Modern Boko draft", () => {
    for (const c of cards) {
      expect(c.readable).toBe(c.status === "Ready");
      if (c.status !== "Ready") expect(c.provenanceLabel).not.toBe("Modern Boko draft");
    }
  });

  it("the content notes of the darkest launch tale are listed on its card", () => {
    expect(cards.find((c) => c.slug === "baby-witch-town")!.contentNotes).toContain("killing");
  });
});
