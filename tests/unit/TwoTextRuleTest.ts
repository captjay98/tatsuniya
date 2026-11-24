// CORP 1.6 (CORP-R3.7, CORP-R3.8; property CORP-P10): the two-text rule and the Ajami flag per collection.
// beat.colonial1913 is the print, beat.ha the modern Boko respelling: both present and the same word count,
// except the listed word-division fixes. Rattray tales carry hasAjami true with facing-leaf scans, Tremearne false.
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { checkTwoText, checkAjamiFlag } from "../../src/lib/two-text.js";

const tale = (): any => ({
  slug: "x",
  source: { collection: "tremearne-1913-1914", hasAjami: false },
  beats: [
    { n: 1, ha: "Wani ɗan sarki ya tafi gona.", colonial1913: "Wani dan sarki ya tafi gona.", sourceSpread: { ajamiImg: "scans/x/a.webp", textImg: "scans/x/b.webp" } },
    { n: 2, ha: "Ya ga dodo.", colonial1913: "Ya ga dodo.", sourceSpread: { ajamiImg: "scans/x/a.webp", textImg: "scans/x/b.webp" } },
  ],
});

describe("CORP-R3.7 two-text rule", () => {
  it("accepts equal word counts", () => {
    expect(checkTwoText(tale())).toEqual([]);
  });
  it("rejects an empty or missing colonial1913 or ha", () => {
    for (const key of ["ha", "colonial1913"]) {
      for (const bad of ["", "   ", undefined]) {
        const t = tale();
        t.beats[1][key] = bad;
        const f = checkTwoText(t);
        expect(f.length, `${key}=${String(bad)}`).toBe(1);
        expect(f[0]!.path).toBe(`beats.1.${key}`);
      }
    }
  });
  it("rejects a different word count and names the beat", () => {
    const t = tale();
    t.beats[0].ha = "Wani ɗan sarki ya tafi.";
    const f = checkTwoText(t);
    expect(f).toHaveLength(1);
    expect(f[0]!.path).toBe("beats.0");
    expect(f[0]!.message).toMatch(/6 words in colonial1913 .*5 in ha/);
  });
  it("allows a listed word-division fix of exactly the listed difference, and no other", () => {
    const t = tale();
    t.beats[0].ha = "Wani ɗan sarki yatafi gona."; // two print words joined: ha is one shorter
    expect(checkTwoText(t)).toHaveLength(1);
    expect(checkTwoText(t, { wordDivisionFixes: { 1: -1 } })).toEqual([]);
    expect(checkTwoText(t, { wordDivisionFixes: { 1: 1 } })).toHaveLength(1);
    // a fix listed for another beat does not excuse beat 1, and beat 2 (equal counts) then has a wrong allowance
    expect(checkTwoText(t, { wordDivisionFixes: { 2: -1 } }).map((f) => f.path)).toEqual(["beats.0", "beats.1"]);
  });
  it("does not let a listed fix excuse an empty text", () => {
    const t = tale();
    t.beats[0].ha = "";
    expect(checkTwoText(t, { wordDivisionFixes: { 1: -6 } })).toHaveLength(1);
  });
});

describe("CORP-R3.8 Ajami flag per collection", () => {
  it("accepts a Tremearne tale with hasAjami false and a Rattray tale with hasAjami true", () => {
    expect(checkAjamiFlag(tale())).toEqual([]);
    const r = tale();
    r.source = { collection: "rattray-1913", hasAjami: true };
    expect(checkAjamiFlag(r)).toEqual([]);
  });
  it("rejects the wrong flag for each collection", () => {
    const a = tale();
    a.source.hasAjami = true;
    expect(checkAjamiFlag(a)).toHaveLength(1);
    const r = tale();
    r.source = { collection: "rattray-1913", hasAjami: false };
    expect(checkAjamiFlag(r)).toHaveLength(1);
  });
  it("requires facing-leaf scan paths on every beat of a Rattray tale", () => {
    for (const key of ["ajamiImg", "textImg"]) {
      const r = tale();
      r.source = { collection: "rattray-1913", hasAjami: true };
      r.beats[1].sourceSpread[key] = "";
      const f = checkAjamiFlag(r);
      expect(f).toHaveLength(1);
      expect(f[0]!.path).toBe(`beats.1.sourceSpread.${key}`);
    }
  });
  it("rejects an unknown collection", () => {
    const t = tale();
    t.source.collection = "other";
    expect(checkAjamiFlag(t)).toHaveLength(1);
  });
});

describe("the compiled auta-dodo", () => {
  it("passes the Ajami flag rule and has a non-empty ha and colonial1913 on every beat", () => {
    const real = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../public/data/tales/auta-dodo.json"), "utf8"));
    expect(checkAjamiFlag(real)).toEqual([]);
    expect(checkTwoText(real, { wordDivisionFixes: Object.fromEntries(real.beats.map((b: any) => [b.n, b.ha.split(/\s+/).length - b.colonial1913.split(/\s+/).length])) })).toEqual([]);
  });
});
