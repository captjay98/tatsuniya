// CORP 1.1. Property CORP-P3, requirements CORP-R2.6, CORP-R3.2.
// Join rule (steering tale-pipeline): the colonial1913 of a paragraph's beats joined with one space, paragraphs joined
// with a blank line, equals the golden transcript exactly. A one-character change makes the join fail.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { goldenDiff, joinGolden } from "../../src/lib/tale-core.js";

const sentence = fc.stringMatching(/^[A-Za-zɓɗƙƴ’'][A-Za-zɓɗƙƴ’', ]{0,30}[.?!]$/);
// paragraphs -> beats (1 to 3 sentences each; the sentences of a beat are already one string)
const paragraphs = fc.array(fc.array(sentence, { minLength: 1, maxLength: 3 }), { minLength: 1, maxLength: 5 });

describe("CORP-P3 golden join", () => {
  it("joins beats of a paragraph with a space and paragraphs with a blank line", () => {
    expect(joinGolden([["A b.", "C d."], ["E f."]])).toBe("A b. C d.\n\nE f.");
    expect(joinGolden([["Only."]])).toBe("Only.");
  });

  it("round-trips: splitting a transcript into beats and joining returns the transcript", () => {
    fc.assert(
      fc.property(paragraphs, (groups) => {
        const transcript = groups.map((g) => g.join(" ")).join("\n\n");
        expect(joinGolden(groups)).toBe(transcript);
        expect(goldenDiff(groups, transcript)).toBe(-1);
      }),
      { numRuns: 200 },
    );
  });

  it("fails on a one-character change to any beat, and reports where", () => {
    fc.assert(
      fc.property(paragraphs, fc.nat(), fc.nat(), (groups, pi, bi) => {
        const transcript = groups.map((g) => g.join(" ")).join("\n\n");
        const p = pi % groups.length;
        const b = bi % (groups[p]?.length ?? 1);
        const changed = groups.map((g, i) => (i === p ? g.map((s, j) => (j === b ? s + "x" : s)) : g));
        const at = goldenDiff(changed, transcript);
        expect(at).toBeGreaterThanOrEqual(0);
        expect(joinGolden(changed)).not.toBe(transcript);
      }),
      { numRuns: 200 },
    );
  });

  it("fails on a dropped beat and on a changed paragraph break", () => {
    const groups = [["One.", "Two."], ["Three."]];
    const transcript = "One. Two.\n\nThree.";
    expect(goldenDiff([["One."], ["Three."]], transcript)).toBeGreaterThanOrEqual(0);
    expect(goldenDiff(groups, "One. Two.\nThree.")).toBeGreaterThanOrEqual(0);
  });
});
