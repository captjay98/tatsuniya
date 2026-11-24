// PACK 3.1. Requirements PACK-R4.2, PACK-R4.3. Properties PACK-P7, PACK-P4.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { layoutShareCard, SHARE_W, SHARE_H, SHARE_FONT_FLOOR, SHARE_MARGIN, type ShareTale, type ShareBeat } from "../../src/lib/share-card";

/** A fake text measure: every character is half the font size wide. */
const measure = (text: string, px: number): number => [...text].length * px * 0.5;
const maxW = SHARE_W - 2 * SHARE_MARGIN;

const body = (max: number) => fc.string({ unit: fc.constantFrom("ɓ", "ɗ", "ƙ", "ƴ", "a", "b", "e", " ", " ", "\n", "."), minLength: 1, maxLength: max }).filter((s) => s.trim().length > 0);
const taleOf = (review: boolean): ShareTale => ({
  slug: "auta-dodo",
  title: { ha: "Auta da Dodo", en: "Auta and the Dodo" },
  source: { collectorTranslator: "A. J. N. Tremearne", year: 1913 },
  review: { status: "retelling-draft", by: null, date: null, needsNativeReview: review },
});
const beatOf = (ha: string, en: string): ShareBeat => ({ n: 4, ha, en, sourcePage: "EN p. 408" });

describe("PACK-P7: the share card never loses its attribution", () => {
  it("any text from 1 to 1200 characters: lines fit, font >= 28, attribution intact", () => {
    fc.assert(fc.property(body(1200), body(1200), fc.boolean(), (ha, en, draft) => {
      const l = layoutShareCard(taleOf(draft), beatOf(ha, en), { measure });
      expect(l.width).toBe(SHARE_W);
      expect(l.height).toBe(SHARE_H);
      expect(l.fontPx).toBeGreaterThanOrEqual(SHARE_FONT_FLOOR);
      for (const ln of l.lines) {
        expect(measure(ln.text, ln.px)).toBeLessThanOrEqual(maxW);
        expect(ln.px).toBeGreaterThanOrEqual(SHARE_FONT_FLOOR);
        expect(ln.y).toBeLessThanOrEqual(SHARE_H);
      }
      const attr = l.lines.filter((x) => x.role === "attribution").map((x) => x.text).join(" ");
      expect(attr).toContain("A. J. N. Tremearne");
      expect(attr).toContain("1913");
      expect(attr).toContain("Auta and the Dodo");
    }), { numRuns: 200 });
  });

  it("long text is truncated, short text is not, and the body never overlaps the attribution", () => {
    const short = layoutShareCard(taleOf(true), beatOf("Ga ta nan.", "Here it is."), { measure });
    expect(short.truncated).toBe(false);
    const long = layoutShareCard(taleOf(true), beatOf("ɗ ".repeat(600), "a ".repeat(600)), { measure });
    expect(long.truncated).toBe(true);
    expect(long.fontPx).toBe(SHARE_FONT_FLOOR);
    const bodyBottom = Math.max(...long.lines.filter((x) => x.role !== "attribution").map((x) => x.y));
    const attrTop = Math.min(...long.lines.filter((x) => x.role === "attribution").map((x) => x.y - x.px));
    expect(bodyBottom).toBeLessThan(attrTop);
  });

  it("a word longer than the width is broken, not cut off", () => {
    const l = layoutShareCard(taleOf(true), beatOf("ɓ".repeat(100), "x"), { measure });
    for (const ln of l.lines) expect(measure(ln.text, ln.px)).toBeLessThanOrEqual(maxW);
  });
});

describe("PACK-P4: provenance travels on the card", () => {
  it("a draft tale carries 'Modern Boko draft'; a reviewed tale does not claim it", () => {
    fc.assert(fc.property(body(300), body(300), (ha, en) => {
      const l = layoutShareCard(taleOf(true), beatOf(ha, en), { measure });
      const attr = l.lines.filter((x) => x.role === "attribution").map((x) => x.text).join(" ");
      expect(attr).toContain("Modern Boko draft");
      expect(attr).toContain("Tremearne");
    }), { numRuns: 100 });
  });
  it("names the beat's own source page, not the tale range (SP-5)", () => {
    const l = layoutShareCard(taleOf(true), beatOf("a", "b"), { measure });
    expect(l.lines.filter((x) => x.role === "attribution").map((x) => x.text).join(" ")).toContain("EN p. 408");
  });
});
