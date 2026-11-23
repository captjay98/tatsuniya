// CORP 3.1. Properties CORP-P4, CORP-P5; requirements CORP-R2.1, R2.2, R2.3, R2.5.
// The five cleanup rules as pure functions (src/lib/cleanup.js), with the preserved-spelling list.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import {
  PRESERVED,
  checkCoverage,
  cleanEnglish,
  moveApparatus,
  rejoinHyphens,
  splitParagraphs,
  stripFootnoteDigits,
  stripHeaders,
  stripOcrNoise,
} from "../../src/lib/cleanup.js";

const word = fc.stringMatching(/^[A-Za-z]{2,9}$/);
const prose = fc.array(word, { minLength: 2, maxLength: 12 }).map((w) => `${w.join(" ")}.`);
// A paragraph of the telling never reads as apparatus.
const telling = prose.filter((p) => !/variant|op\. cit|L\.T\.H|^Fig\./i.test(p));

describe("CORP-P4 rule 1: apparatus moves out of the English body", () => {
  it("moves a variant appendix, a Fig. caption and an op. cit. paragraph to notes and keeps the telling whole", () => {
    const body = ["A certain Dodo came to the town.", "Then Auta threw the stone.", "That is all."];
    const apparatus = [
      "A variant of this is the more common, perhaps. It states that there was once a Rich Man.",
      "Fig. 90. — Bridle of leather, cloth, and brass.",
      "See Dr. Haddon op. cit. for the Torres Straits parallel.",
    ];
    const r = moveApparatus([...body, ...apparatus]);
    expect(r.body).toEqual(body);
    expect(r.notes).toEqual(apparatus);
  });

  it("moves everything after the first variant opener, including paragraphs that look like telling", () => {
    const r = moveApparatus(["Telling one.", "In a variant (L.T.H. 12) the boy is a girl.", "Then she went home."]);
    expect(r.body).toEqual(["Telling one."]);
    expect(r.notes).toHaveLength(2);
  });

  it("is lossless and order-keeping: body then notes is the input as a multiset, the body a subsequence", () => {
    fc.assert(
      fc.property(fc.array(telling, { minLength: 1, maxLength: 6 }), fc.array(prose, { maxLength: 3 }), (t, extra) => {
        const input = [...t, "A variant of this is told.", ...extra];
        const r = moveApparatus(input);
        expect(r.body).toEqual(t);
        expect([...r.body, ...r.notes].sort()).toEqual([...input].sort());
      }),
      { numRuns: 200 },
    );
  });

  it("leaves a paragraph set with no apparatus untouched", () => {
    fc.assert(
      fc.property(fc.array(telling, { minLength: 1, maxLength: 6 }), (t) => {
        expect(moveApparatus(t)).toEqual({ body: t, notes: [] });
      }),
      { numRuns: 100 },
    );
  });
});

describe("CORP-P4 rule 2: OCR noise and untranslated chorus", () => {
  it("removes Arabic-script (Ajami OCR) runs and symbol-only runs", () => {
    expect(stripOcrNoise("Then he went \u0628\u0633\u0645 \u0627\u0644\u0644\u0647 home.")).toBe("Then he went home.");
    expect(stripOcrNoise("Then he ~ ^ * | went home.")).toBe("Then he went home.");
  });

  it("removes only the chorus fragments the caller lists", () => {
    expect(stripOcrNoise("And they sang Kirribi, kirribi, rup karupki and went.", { chorus: ["Kirribi, kirribi, rup karupki"] })).toBe("And they sang and went.");
    expect(stripOcrNoise("And they sang Kirribi and went.")).toBe("And they sang Kirribi and went.");
  });

  it("never changes clean prose, and is idempotent", () => {
    fc.assert(
      fc.property(fc.array(prose, { minLength: 1, maxLength: 4 }), (ps) => {
        const s = ps.join(" ");
        expect(stripOcrNoise(s)).toBe(s);
      }),
      { numRuns: 100 },
    );
    const noisy = "He said \u0628\u0633 \u0644 ~ ^ | \u0627 then left.";
    expect(stripOcrNoise(stripOcrNoise(noisy))).toBe(stripOcrNoise(noisy));
  });
});

describe("CORP-P4 rule 3: headers, hyphens, footnote digits; preserved spellings survive", () => {
  it("strips a running header, including one inside a hyphenated word break", () => {
    expect(stripHeaders("he saw that he was life- \n\n4IO HAUSA SUPERSTITIONS \n\nless, so he went")).not.toMatch(/HAUSA/);
    expect(stripHeaders("HAUSA FOLK-TALES 153\nnext line")).toBe("next line");
    expect(stripHeaders("He was a Hausa man and went to HAUSA land.")).toBe("He was a Hausa man and went to HAUSA land.");
  });

  it("rejoins a hyphen at a line end across a blank line, and keeps a real hyphen", () => {
    expect(rejoinHyphens("he was life- \n\nless, so")).toBe("he was lifeless, so");
    expect(rejoinHyphens("the re- \nplied Boy")).toBe("the replied Boy");
    expect(rejoinHyphens("the White-Breasted Crow")).toBe("the White-Breasted Crow");
  });

  it("removes inline footnote numbers in brackets only", () => {
    expect(stripFootnoteDigits("in the grain-binns (i).")).toBe("in the grain-binns.");
    expect(stripFootnoteDigits("to get the corn (3). The King")).toBe("to get the corn. The King");
    expect(stripFootnoteDigits("he gave ten (10) Slaves")).toBe("he gave ten (10) Slaves");
    expect(stripFootnoteDigits("[and she went off]")).toBe("[and she went off]");
  });

  it("keeps the preserved spellings through every rule", () => {
    expect(PRESERVED).toEqual(expect.arrayContaining(["Fajimata", "buje", "yater of Yadi"]));
    for (const p of PRESERVED) {
      const raw = `He said the word ${p} (2) loudly, and ${p}- \nagain.`;
      const out = cleanEnglish(raw).paragraphs.join(" ");
      expect(out).toContain(p);
    }
  });

  it("cleanEnglish on a raw page: unwraps lines, splits paragraphs, ends the body at the variant", () => {
    const raw = [
      "A certain Dodo came to the town, and began calling ",
      "out \" In this town ? \" And the People hid in the ",
      "grain-binns (i). ",
      "",
      "he saw that he was life- ",
      "",
      "4IO HAUSA SUPERSTITIONS ",
      "",
      "less, so he went. ",
      "",
      "That is all. ",
      "",
      "A variant of this is the more common. ",
      "",
      "Fig. 90. \u2014 Bridle of leather. ",
    ].join("\n");
    const r = cleanEnglish(raw);
    expect(r.paragraphs).toEqual([
      "A certain Dodo came to the town, and began calling out \" In this town ? \" And the People hid in the grain-binns.",
      "he saw that he was lifeless, so he went.",
      "That is all.",
    ]);
    expect(r.notes).toEqual(["A variant of this is the more common.", "Fig. 90. \u2014 Bridle of leather."]);
  });

  it("splitParagraphs unwraps single newlines and drops empty paragraphs", () => {
    expect(splitParagraphs("a b\nc d\n\n\n  \ne f\n")).toEqual(["a b c d", "e f"]);
  });

  it("cleanEnglish is idempotent over its own paragraphs", () => {
    fc.assert(
      fc.property(fc.array(telling, { minLength: 1, maxLength: 5 }), (t) => {
        const once = cleanEnglish(t.join("\n\n"));
        expect(cleanEnglish(once.paragraphs.join("\n\n")).paragraphs).toEqual(once.paragraphs);
      }),
      { numRuns: 100 },
    );
  });
});

describe("CORP-P5 rule 5: coverage of the main telling's Hausa tokens", () => {
  const source = "Wanni Dodo ya zo gari.\n\nSai wanni yaro ya ji.";
  const beats = [{ colonial1913: "Wanni Dodo ya zo gari." }, { colonial1913: "Sai wanni yaro ya ji." }];

  it("is 100 percent when the beats carry every token in order", () => {
    expect(checkCoverage(source, beats)).toEqual({ ok: true, coverage: 1, missing: [], ellipsis: [] });
  });

  it("reports an omitted sentence, a dropped token and an ellipsis cut", () => {
    const dropped = checkCoverage(source, [beats[0]!]);
    expect(dropped.ok).toBe(false);
    expect(dropped.missing).toEqual(["Sai", "wanni", "yaro", "ya", "ji."]);
    expect(dropped.coverage).toBeCloseTo(5 / 10);
    const cut = checkCoverage(source, [beats[0]!, { colonial1913: "Sai wanni yaro ..." }]);
    expect(cut.ok).toBe(false);
    expect(cut.ellipsis).toEqual([2]);
  });

  it("any one token removed from a random source is found", () => {
    fc.assert(
      fc.property(fc.array(word, { minLength: 3, maxLength: 20 }), fc.nat(), (ws, k) => {
        const i = k % ws.length;
        const full = checkCoverage(ws.join(" "), [{ colonial1913: ws.join(" ") }]);
        expect(full.ok).toBe(true);
        const less = checkCoverage(ws.join(" "), [{ colonial1913: ws.filter((_, j) => j !== i).join(" ") }]);
        expect(less.ok).toBe(false);
        expect(less.missing.length).toBeGreaterThanOrEqual(1);
      }),
      { numRuns: 200 },
    );
  });
});
