// s9-corpus-editorial step 4: a straight closing quote set after a space (print spacing, `can? " So`) stays with the
// sentence it closes. Straight quotes carry no direction, so the rule counts them: the `"` after the break closes a
// quotation when an odd number of straight quotes come before it. The split stays lossless (pieces joined by a space).
import { describe, expect, it } from "vitest";
import { sentences } from "../../src/lib/compile-tale.js";

describe("sentences(): spaced straight closing quote", () => {
  it("keeps a spaced closing quote with the sentence it closes", () => {
    const s = 'Then he replied " Oh ! no, catch me if you can? " So the Rago followed him.';
    expect(sentences(s)).toEqual(['Then he replied " Oh ! no, catch me if you can? "', "So the Rago followed him."]);
  });
  it("a spaced opening quote still starts the next sentence", () => {
    const s = 'He ran away. " Stop," he called.';
    expect(sentences(s)).toEqual(["He ran away.", '" Stop," he called.']);
  });
  it("is lossless", () => {
    const s = 'A said " Go? " So B went. " Yes," said C.';
    expect(sentences(s).join(" ")).toBe(s);
  });
  it("a lone closing quote that ends the text stays with it", () => {
    expect(sentences('He said " Come. "')).toEqual(['He said " Come. "']);
  });
});
