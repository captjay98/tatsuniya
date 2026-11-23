// CORP 1.1. Property CORP-P6 (hash half), requirement CORP-R3.2.
// haSha256 = lowercase hex SHA-256 (UTF-8) of beats.map(b => b.ha.trim()).join("\n").
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { haHash, tokenise } from "../../src/lib/tale-core.js";

const hausa = fc.stringMatching(/^[A-Za-zɓɗƙƴƁƊƘƳ’'.,;:?! ]{0,40}$/);
const padded = fc.tuple(fc.stringMatching(/^[ \t\n]{0,3}$/), hausa, fc.stringMatching(/^[ \t\n]{0,3}$/)).map(([a, b, c]) => a + b + c);
const beats = fc.array(padded, { minLength: 1, maxLength: 8 }).map((hs) => hs.map((ha) => ({ ha })));

const reference = (bs: { ha: string }[]) => crypto.createHash("sha256").update(bs.map((b) => b.ha.trim()).join("\n"), "utf8").digest("hex");

describe("CORP-P6 haHash", () => {
  it("equals the SHA-256 of the trimmed beats joined with a newline", () => {
    fc.assert(fc.property(beats, (bs) => { expect(haHash(bs)).toBe(reference(bs)); }), { numRuns: 200 });
  });

  it("is 64 lowercase hex characters", () => {
    fc.assert(fc.property(beats, (bs) => { expect(haHash(bs)).toMatch(/^[0-9a-f]{64}$/); }), { numRuns: 100 });
  });

  it("ignores whitespace around a beat and nothing else", () => {
    fc.assert(
      fc.property(beats, (bs) => {
        const spaced = bs.map((b) => ({ ha: `  ${b.ha}\n\t` }));
        expect(haHash(spaced)).toBe(haHash(bs));
      }),
      { numRuns: 100 },
    );
  });

  it("changes when one character of one beat changes", () => {
    fc.assert(
      fc.property(beats, fc.nat(), (bs, i) => {
        const k = i % bs.length;
        const changed = bs.map((b, j) => (j === k ? { ha: b.ha.trim() + "x" } : b));
        expect(haHash(changed)).not.toBe(haHash(bs));
      }),
      { numRuns: 100 },
    );
  });

  it("matches the hash stored in the mock tale (the mock beat.ha strings are already trimmed)", () => {
    const tale = JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));
    expect(haHash(tale.beats)).toBe(tale.review.haSha256);
  });
});

describe("tokenise", () => {
  it("splits on runs of whitespace and drops empties, keeping punctuation on the token", () => {
    expect(tokenise("  Wani Dodo\tya  zo gari,\nyana kuka. ")).toEqual(["Wani", "Dodo", "ya", "zo", "gari,", "yana", "kuka."]);
    expect(tokenise("")).toEqual([]);
    expect(tokenise("   ")).toEqual([]);
  });

  it("is the inverse of joining with one space", () => {
    fc.assert(
      fc.property(fc.array(fc.stringMatching(/^[A-Za-zɓɗƙƴ’'.,]{1,8}$/), { maxLength: 20 }), (ws) => {
        expect(tokenise(ws.join(" "))).toEqual(ws);
      }),
      { numRuns: 100 },
    );
  });
});
