// CORP 3.2. Properties CORP-P2 (deterministic), CORP-P3 (golden join), CORP-P10 (Ajami flag per collection);
// requirements CORP-R2.6, CORP-R3.2, CORP-R3.7. compileTale is pure: the same input gives the same tale.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { compileTale, splitBeats } from "../../src/lib/compile-tale.js";
import { validateTale } from "../../src/lib/tale-schema.js";
import { haHash, joinGolden } from "../../src/lib/tale-core.js";
import { checkNumbering, checkWordParity } from "../../src/lib/tale-checks.js";

const word = fc.stringMatching(/^[A-Za-z]{2,8}$/);
const sentence = fc.array(word, { minLength: 1, maxLength: 5 }).map((w) => `${w[0]!.replace(/^./, (c) => c.toUpperCase())}${w.slice(1).length ? " " + w.slice(1).join(" ") : ""}.`);
// a paragraph of 1 to 8 sentences; the English has the same number of sentences so long paragraphs align
const paragraph = fc.array(sentence, { minLength: 1, maxLength: 8 });
const paragraphs = fc.array(paragraph, { minLength: 1, maxLength: 4 });

const proofread = { by: "Test Reader", date: "2026-11-23", against: "leaf 1" };
const fright = { ceilings: { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 } };

function input(ps: string[][], source: string) {
  return {
    candidate: { id: "test-tale", title: "Test", source, archive: "https://archive.org/details/cu31924026472278", flags: ["death"], night: 1 as 1 | 2 | 3, launch: "locked" },
    launchEntry: { frightLevel: "night", isChant: false, title: { ha: "Gwaji" } },
    transcript: {
      slug: "test-tale",
      paragraphs: ps.map((p, i) => ({ n: i + 1, page: `HA p. ${10 + i} · EN p. ${20 + i}`, colonial1913: p.join(" "), en: p.map((s) => `E ${s}`).join(" "), proofread })),
      editorialNotes: [],
    },
    changes: ps.flatMap((p) => splitBeats(p.join(" "), p.map((s) => `E ${s}`).join(" ")).map(() => [])),
    fright,
  };
}
const TREMEARNE = "Tremearne, Hausa Superstitions and Customs (1913), story 5 (Hausa text: Hausa Folk-Tales, 1914, story 5)";
const RATTRAY = "Rattray, Hausa Folk-Lore (1913), vol 2, no. 22";

describe("CORP-P2/P3 compileTale", () => {
  it("splits every paragraph into beats of 1 to 3 sentences whose join is the paragraph", () => {
    fc.assert(
      fc.property(paragraph, (p) => {
        const text = p.join(" ");
        const beats = splitBeats(text, p.map((s) => `E ${s}`).join(" "));
        expect(beats.length).toBe(Math.ceil(p.length / 3));
        for (const b of beats) {
          expect(b.sentences).toBeGreaterThanOrEqual(1);
          expect(b.sentences).toBeLessThanOrEqual(3);
        }
        expect(beats.map((b) => b.colonial1913).join(" ")).toBe(text);
      }),
      { numRuns: 200 },
    );
  });

  it("is deterministic, golden-joined, numbered from 1, hash-correct and schema-valid", () => {
    fc.assert(
      fc.property(paragraphs, (ps) => {
        const a = compileTale(input(ps, TREMEARNE));
        const b = compileTale(input(ps, TREMEARNE));
        expect(JSON.stringify(a.tale)).toBe(JSON.stringify(b.tale));
        const t = a.tale;
        // golden join, paragraph by paragraph
        const rebuilt: string[][] = [];
        let k = 0;
        for (const p of ps) {
          const n = Math.ceil(p.length / 3);
          rebuilt.push(t.beats.slice(k, k + n).map((x: { colonial1913: string }) => x.colonial1913));
          k += n;
        }
        expect(k).toBe(t.beats.length);
        expect(joinGolden(rebuilt)).toBe(ps.map((p) => p.join(" ")).join("\n\n"));
        expect(t.review.haSha256).toBe(haHash(t.beats));
        expect(t.fright.dread).toHaveLength(t.beats.length);
        expect(checkNumbering(t)).toEqual([]);
        expect(checkWordParity(t)).toEqual([]);
        expect(validateTale(t)).toEqual({ ok: true, errors: [] });
      }),
      { numRuns: 100 },
    );
  });

  it("a changed byte in the transcript changes the hash only through ha, and never the other way round", () => {
    const ps = [["Wani yaro ya tafi.", "Ya dawo."]];
    const a = compileTale(input(ps, TREMEARNE)).tale;
    const b = compileTale(input([["Wani yaro ya tafe.", "Ya dawo."]], TREMEARNE)).tale;
    expect(a.review.haSha256).not.toBe(b.review.haSha256);
  });
});

describe("CORP-P10 Ajami flag per collection", () => {
  it("Tremearne tales have hasAjami false and Rattray tales true", () => {
    const ps = [["Wani yaro ya tafi."]];
    expect(compileTale(input(ps, TREMEARNE)).tale.source.hasAjami).toBe(false);
    const r = compileTale(input(ps, RATTRAY)).tale;
    expect(r.source.hasAjami).toBe(true);
    expect(r.source.collection).toBe("rattray-1913");
    expect(r.source.volume).toBe(2);
    expect(r.source.story).toBe(22);
    expect(validateTale(r)).toEqual({ ok: true, errors: [] });
  });

  it("refuses a source string it cannot place in a collection", () => {
    expect(() => compileTale(input([["A b."]], "Somebody, Some Book (1900), story 1"))).toThrow(/collection/);
  });
});
