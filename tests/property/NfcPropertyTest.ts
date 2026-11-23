// CORP 1.5. Property CORP-P8, requirement CORP-R3.5.
// Every Hausa string equals its NFC form, and the hooked letters are single code points (never a base letter
// plus a combining hook).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { checkNfc, hausaStrings } from "../../src/lib/tale-checks.js";

const mock = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));
const oneBeat = (ha: string) => ({ beats: [{ n: 1, ha, colonial1913: "x", words: [], notes: [], hotspots: [] }] });
const codes = (t: any) => checkNfc(t).map((e: any) => e.code);

const HOOKED = ["ɓ", "ɗ", "ƙ", "ƴ", "Ɓ", "Ɗ", "Ƙ", "Ƴ"];
const hausa = fc.stringMatching(/^[A-Za-zɓɗƙƴƁƊƘƳ’' .,]{0,40}$/);

describe("CORP-P8 NFC and hooked letters", () => {
  it("accepts any NFC string with single-code-point hooked letters", () => {
    fc.assert(fc.property(hausa, (s) => { expect(checkNfc(oneBeat(s))).toEqual([]); }), { numRuns: 200 });
  });

  it("each hooked letter is one code point", () => {
    for (const h of HOOKED) expect([...h]).toHaveLength(1);
    expect(checkNfc(oneBeat(HOOKED.join(" ")))).toEqual([]);
  });

  it("accepts the mock tale", () => {
    expect(checkNfc(mock())).toEqual([]);
  });

  it("rejects a string that is not NFC", () => {
    fc.assert(
      fc.property(hausa, hausa, (a, b) => {
        const s = `${a}a\u0301${b}`; // a + combining acute: NFC would compose it
        expect(s.normalize("NFC")).not.toBe(s);
        expect(codes(oneBeat(s))).toContain("not-nfc");
      }),
      { numRuns: 100 },
    );
  });

  it("rejects a base letter followed by a combining hook (typed hooked letter)", () => {
    for (const base of ["b", "d", "k", "y", "B", "D", "K", "Y"]) {
      for (const hook of ["\u0309", "\u0321", "\u0322", "\u0326"]) {
        const e = codes(oneBeat(`wa ${base}${hook}a`));
        expect(e, `${base} U+${hook.codePointAt(0)!.toString(16)}`).toContain("combining-hook");
      }
    }
  });

  it("checks every Hausa string: titles, hikima, beats, words, notes, hotspots, skip label", () => {
    const t = mock();
    const bad = "k\u0309a";
    const spots: [string, (t: any) => void][] = [
      ["title.ha", (x) => { x.title.ha = bad; }],
      ["hikima.ha", (x) => { x.hikima.ha = bad; }],
      ["beats.0.ha", (x) => { x.beats[0].ha = bad; }],
      ["beats.0.colonial1913", (x) => { x.beats[0].colonial1913 = bad; }],
      ["beats.0.words.0.w", (x) => { x.beats[0].words[0].w = bad; }],
      ["beats.0.notes.0.w", (x) => { x.beats[0].notes[0].w = bad; }],
      ["beats.0.hotspots.0.label.ha", (x) => { x.beats[0].hotspots[0].label.ha = bad; }],
      ["fright.interactiveSkipLabel.ha", (x) => { x.fright.interactiveSkipLabel = { ha: bad, en: "Skip" }; }],
    ];
    for (const [p, mut] of spots) {
      const x = JSON.parse(JSON.stringify(t));
      mut(x);
      expect(checkNfc(x).map((e: any) => e.path), p).toContain(p);
    }
  });

  it("does not check English strings", () => {
    const t = mock();
    t.beats[0].en = "e\u0301";
    expect(checkNfc(t)).toEqual([]);
  });

  it("hausaStrings lists each Hausa string with its path", () => {
    const list = hausaStrings(mock());
    expect(list.some((x: any) => x.path === "beats.0.ha")).toBe(true);
    expect(list.every((x: any) => typeof x.value === "string")).toBe(true);
  });
});
