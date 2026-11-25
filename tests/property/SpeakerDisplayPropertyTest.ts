// CORP 6.1 (CORP-R10.8, CORP-P19): `speaker` only chooses a voice; it never changes the displayed text.
// For any speaker string, the tale still validates, the Hausa and English strings, the token parity and the haSha256 are unchanged.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { validateTale } from "../../src/lib/tale-schema.js";
import { checkWordParity, hausaStrings } from "../../src/lib/tale-checks.js";
import { haHash } from "../../src/lib/tale-core.js";

const base = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../fixtures/dread-budget/within.json"), "utf8"));
const shown = (t: any) => t.beats.map((b: any) => [b.ha, b.colonial1913, b.en, b.words.map((w: any) => w.w)]);

describe("beat.speaker", () => {
  it("never changes the displayed text, the parity or the hash, whatever the name", () => {
    fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 30 }), fc.integer({ min: 0, max: 7 }), (name, at) => {
      const plain = base();
      const t = base();
      t.beats[at].speaker = name;
      expect(shown(t)).toEqual(shown(plain));
      expect(hausaStrings(t)).toEqual(hausaStrings(plain));
      expect(checkWordParity(t)).toEqual(checkWordParity(plain));
      expect(haHash(t.beats)).toBe(haHash(plain.beats));
      expect(validateTale(t, { mock: false }).errors).toEqual(validateTale(plain, { mock: false }).errors);
    }), { numRuns: 100 });
  });

  it("is optional: a tale with no speaker validates, and a non-string speaker is rejected", () => {
    expect(validateTale(base(), { mock: false }).ok).toBe(true);
    const t = base();
    t.beats[0].speaker = 7;
    expect(validateTale(t, { mock: false }).ok).toBe(false);
  });
});
