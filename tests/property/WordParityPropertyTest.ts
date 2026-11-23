// CORP 1.4. Property CORP-P6 (parity half), requirement CORP-R3.4.
// words has one {w, t0, t1} per token of beat.ha, in order, with t0 <= t1 and t0 not less than the previous t1.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { checkWordParity } from "../../src/lib/tale-checks.js";
import { tokenise } from "../../src/lib/tale-core.js";

const mock = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));
const codes = (t: any) => checkWordParity(t).map((e: any) => e.code);

const tokenArb = fc.stringMatching(/^[A-Za-zɓɗƙƴ’'][A-Za-zɓɗƙƴ’'.,;:?!]{0,7}$/);
const beatArb = fc.array(fc.tuple(tokenArb, fc.double({ min: 0, max: 1, noNaN: true }), fc.double({ min: 0, max: 0.5, noNaN: true })), { minLength: 1, maxLength: 20 }).map((parts) => {
  let t = 0;
  const words = parts.map(([w, gap, d]) => { const t0 = t + gap; const t1 = t0 + d; t = t1; return { w, t0, t1 }; });
  return { n: 1, ha: words.map((x) => x.w).join(" "), words };
});
const tale = fc.array(beatArb, { minLength: 1, maxLength: 4 }).map((beats) => ({ beats: beats.map((b, i) => ({ ...b, n: i + 1 })) }));

describe("CORP-P6 word parity and timing", () => {
  it("accepts any tale whose words mirror ha with non-decreasing times", () => {
    fc.assert(fc.property(tale, (t) => { expect(checkWordParity(t)).toEqual([]); }), { numRuns: 200 });
  });

  it("accepts the mock tale", () => {
    expect(checkWordParity(mock())).toEqual([]);
  });

  it("accepts irregular whitespace in ha (tokens, not spaces, are counted)", () => {
    const t = { beats: [{ n: 1, ha: "  Wani\tDodo \n ya", words: [{ w: "Wani", t0: 0, t1: 1 }, { w: "Dodo", t0: 1, t1: 2 }, { w: "ya", t0: 2, t1: 3 }] }] };
    expect(checkWordParity(t)).toEqual([]);
    expect(tokenise(t.beats[0]!.ha)).toHaveLength(3);
  });

  it("rejects a dropped, added, renamed or reordered word", () => {
    fc.assert(
      fc.property(tale, (t) => {
        const b = t.beats[0]!;
        const drop = { beats: [{ ...b, words: b.words.slice(1) }] };
        expect(codes(drop)).toContain("word-count");
        const add = { beats: [{ ...b, words: [...b.words, { w: "extra", t0: 99, t1: 100 }] }] };
        expect(codes(add)).toContain("word-count");
        const renamed = { beats: [{ ...b, words: b.words.map((w, i) => (i === 0 ? { ...w, w: w.w + "x" } : w)) }] };
        expect(codes(renamed)).toContain("word-token");
      }),
      { numRuns: 100 },
    );
    const two = { n: 1, ha: "a b", words: [{ w: "b", t0: 0, t1: 1 }, { w: "a", t0: 1, t1: 2 }] };
    expect(codes({ beats: [two] })).toContain("word-token");
  });

  it("rejects t0 > t1, a t0 before the previous t1, and non-finite or negative times", () => {
    const mk = (w: any[]) => ({ beats: [{ n: 1, ha: w.map((x) => x.w).join(" "), words: w }] });
    expect(codes(mk([{ w: "a", t0: 2, t1: 1 }]))).toContain("word-time");
    expect(codes(mk([{ w: "a", t0: 0, t1: 2 }, { w: "b", t0: 1, t1: 3 }]))).toContain("word-time");
    expect(codes(mk([{ w: "a", t0: -1, t1: 0 }]))).toContain("word-time");
    expect(codes(mk([{ w: "a", t0: 0, t1: Number.NaN }]))).toContain("word-time");
    expect(codes(mk([{ w: "a", t0: 0, t1: 1 }, { w: "b", t0: 1, t1: 1 }]))).toEqual([]);
  });

  it("names the beat and word of each fault", () => {
    const t = mock();
    t.beats[2].words[4].t0 = 0;
    const e = checkWordParity(t);
    expect(e[0]).toMatchObject({ code: "word-time", path: "beats.2.words.4" });
  });
});
