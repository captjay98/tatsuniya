// LIB 1.4. Requirement LIB-R3.4. Property LIB-P9 (the CSV round-trips).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { ANKI_HEADER, toAnkiCsv } from "../../src/lib/workbench";
import type { SavedWord } from "../../src/lib/storage";

/** A small RFC 4180 parser: every field quoted, `""` is a quote, newlines allowed inside quotes. */
function parse(csv: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], field = "", inQ = false;
  for (let i = 0; i < csv.length; i++) {
    const c = csv[i]!;
    if (inQ) {
      if (c === '"') { if (csv[i + 1] === '"') { field += '"'; i++; } else inQ = false; } else field += c;
    } else if (c === '"') inQ = true;
    else if (c === ",") { row.push(field); field = ""; }
    else if (c === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else field += c;
  }
  if (field !== "" || row.length) { row.push(field); rows.push(row); }
  return rows;
}

const text = fc.string({ unit: fc.oneof(fc.constantFrom("ɓ", "ɗ", "ƙ", "ƴ", "Ɓ", "Ɗ", "Ƙ", "'", '"', ",", "\n", "\r", "a", " "), fc.string({ minLength: 1, maxLength: 1 })) });
const word: fc.Arbitrary<SavedWord> = fc.record({
  w: text, pos: text, gloss: text, diff1913: text, taleId: fc.string({ minLength: 1, maxLength: 12 }).filter((s) => !/[\n\r"]/.test(s)), beat: fc.nat(99), sourcePage: text,
});

describe("LIB-P9: Anki CSV", () => {
  it("begins with the BOM and the exact header", () => {
    fc.assert(fc.property(fc.array(word), (words) => {
      const csv = toAnkiCsv(words);
      expect(csv.startsWith("\ufeff" + ANKI_HEADER + "\n")).toBe(true);
    }));
    expect(ANKI_HEADER).toBe("Hausa,POS,English Gloss,1913 Spelling,Story & Beat");
  });

  it("parses back to the original fields, hooked letters, commas, quotes and newlines intact", () => {
    fc.assert(fc.property(fc.array(word), (words) => {
      const rows = parse(toAnkiCsv(words).slice(1));
      expect(rows[0]!.join(",")).toBe(ANKI_HEADER);
      expect(rows.slice(1)).toEqual(words.map((x) => [x.w, x.pos, x.gloss, x.diff1913, `${x.taleId}#${x.beat}`]));
    }));
  });

  it("quotes every data field and doubles each quote", () => {
    const csv = toAnkiCsv([{ w: 'a"b', pos: "n", gloss: "x,y", diff1913: "", taleId: "t", beat: 2, sourcePage: "p" }]);
    expect(csv).toBe('\ufeff' + ANKI_HEADER + '\n"a""b","n","x,y","","t#2"\n');
  });

  it("keeps hooked letters as they are", () => {
    const csv = toAnkiCsv([{ w: "ɓuya ƙofa ɗaki ƴa", pos: "", gloss: "", diff1913: "", taleId: "t", beat: 1, sourcePage: "" }]);
    expect(csv).toContain("ɓuya ƙofa ɗaki ƴa");
  });
});
