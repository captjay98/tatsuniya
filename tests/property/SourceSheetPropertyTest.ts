// READ 1.4. Property READ-P13 (source sheet is consistent). Requirements READ-R7.2, READ-R7.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { markBox, diffLine } from "../../src/stage/source-sheet.js";

const arbBox = fc.record({
  left: fc.double({ min: 0, max: 100, noNaN: true }),
  top: fc.double({ min: 0, max: 100, noNaN: true }),
  width: fc.double({ min: 0, max: 100, noNaN: true }),
  height: fc.double({ min: 0, max: 100, noNaN: true }),
});

describe("READ-P13 markBox", () => {
  it("returns the sourceSpread percentages of each leaf unchanged, as CSS strings", () => {
    fc.assert(
      fc.property(arbBox, arbBox, (ajamiBox, textBox) => {
        const r = markBox({ ajamiBox, textBox, boxMeasured: true });
        for (const [leaf, b] of [
          [r.ajami, ajamiBox],
          [r.text, textBox],
        ] as const) {
          expect(leaf).toEqual({ top: `${b.top}%`, left: `${b.left}%`, width: `${b.width}%`, height: `${b.height}%` });
        }
      }),
    );
  });

  it("a leaf with no box gets no mark (null), not a default box", () => {
    expect(markBox({})).toEqual({ ajami: null, text: null });
    expect(markBox(undefined)).toEqual({ ajami: null, text: null });
    expect(markBox({ textBox: { left: 1, top: 2, width: 3, height: 4 }, boxMeasured: true }).ajami).toBeNull();
  });
});

// Words made only of lowercase letters keep the generator simple; the real text has hooked letters.
const arbWord = fc.stringMatching(/^[a-zɓɗƙƴ]{1,6}$/);
const arbLine = fc.array(arbWord, { maxLength: 12 }).map((w) => w.join(" "));

const rebuild = (segs: { type: string; text: string }[], keep: string[]) =>
  segs
    .filter((s) => keep.includes(s.type))
    .map((s) => s.text)
    .join(" ");

describe("READ-P13 diffLine", () => {
  it("segments rebuild colonial1913 (same+del) and ha (same+ins) exactly", () => {
    fc.assert(
      fc.property(arbLine, arbLine, (colonial, modern) => {
        const segs = diffLine(colonial, modern);
        expect(rebuild(segs, ["same", "del"])).toBe(colonial);
        expect(rebuild(segs, ["same", "ins"])).toBe(modern);
      }),
    );
  });

  it("identical lines are all 'same'", () => {
    fc.assert(
      fc.property(arbLine, (line) => {
        expect(diffLine(line, line).every((s) => s.type === "same")).toBe(true);
      }),
    );
  });

  it("marks a re-spelling as del then ins and keeps the rest same", () => {
    expect(diffLine("ta che masa", "ta ce masa")).toEqual([
      { type: "same", text: "ta" },
      { type: "del", text: "che" },
      { type: "ins", text: "ce" },
      { type: "same", text: "masa" },
    ]);
  });

  it("empty input gives no segments", () => {
    expect(diffLine("", "")).toEqual([]);
  });
});
