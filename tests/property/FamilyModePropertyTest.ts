// FRIGHT 3.1. Property FRIGHT-P12. Requirements FRIGHT-R5.5, FRIGHT-R5.7.
// Family Mode hides every full-dark and nightmare tale, caps any opened tale at Gentle, and keeps Gentle selectable.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { visibleTales, familyCap, hiddenByFamily, shelfEmptyMessage, FAMILY_EMPTY } from "../../src/lib/family-mode.js";
import { startLevel, levelCeiling } from "../../src/stage/first-run.js";
import { effectsFor } from "../../src/stage/fright-policy.js";
import { levelUnavailable } from "../../src/stage/fright-config.js";
import cfg from "../../config/fright.json";

const levels = ["gentle", "night", "full-dark", "fulldark", "nightmare"];
const entry = fc.record({ id: fc.string({ minLength: 1 }), frightLevel: fc.constantFrom(...levels) });

describe("FRIGHT-P12 Family Mode", () => {
  it("with it on, no full-dark or nightmare tale is listed; with it off, every tale is", () => {
    fc.assert(
      fc.property(fc.array(entry, { maxLength: 12 }), (es) => {
        for (const e of visibleTales(es, true)) expect(["gentle", "night"]).toContain(e.frightLevel);
        expect(visibleTales(es, false)).toEqual(es);
        // nothing else is dropped, and the order is kept
        expect(visibleTales(es, true)).toEqual(es.filter((e) => !hiddenByFamily(e)));
      }),
    );
  });

  it("an unknown or missing level is hidden in Family Mode only if it could be dark: it fails closed (hidden)", () => {
    expect(hiddenByFamily({ frightLevel: "scary-ish" })).toBe(true);
    expect(hiddenByFamily({})).toBe(true);
    expect(hiddenByFamily({ frightLevel: "gentle" })).toBe(false);
    expect(hiddenByFamily({ frightLevel: "night" })).toBe(false);
  });

  it("the four launch full-dark tales are hidden and the three free tales that are not full-dark stay (screens.md)", () => {
    const shelf = [
      { id: "auta-dodo", frightLevel: "full-dark" }, { id: "gizo-greedy-birds", frightLevel: "gentle" }, { id: "lion-leopard", frightLevel: "gentle" },
      { id: "dodo-magic-door", frightLevel: "full-dark" }, { id: "water-of-ladi", frightLevel: "night" }, { id: "cheated-death", frightLevel: "full-dark" },
      { id: "baby-witch-town", frightLevel: "full-dark" },
    ];
    expect(visibleTales(shelf, true).map((e) => e.id)).toEqual(["gizo-greedy-birds", "lion-leopard", "water-of-ladi"]);
  });

  it("any opened tale is capped at Gentle: the reader's intensity cap becomes 0 and the level ladder tops out at gentle", () => {
    fc.assert(
      fc.property(fc.constantFrom(...levels), fc.option(fc.constantFrom(...levels), { nil: undefined }), fc.boolean(), fc.option(fc.double({ min: 0, max: 1, noNaN: true }), { nil: undefined }), (tale, choice, firstRun, readerCap) => {
        const cap = familyCap(true, readerCap);
        expect(cap).toBe(0);
        const lim = { ...cfg, intensityCap: cap };
        expect(levelCeiling(lim)).toBe("gentle");
        expect(startLevel(firstRun, tale, choice, lim, false)).toBe("gentle");
        // the policy plays nothing above Gentle at any requested mode
        for (const mode of ["gentle", "night", "fulldark", "nightmare"]) {
          const t = { fright: { level: tale, dread: [0.9], silenceBefore: [1], events: [{ beat: 1, kind: "sound", score: 3 }] } };
          const fx = effectsFor({ tale: t, beatIdx: 0, mode, maxIntensity: cap, cfg });
          expect(fx.mode).toBe("gentle");
          expect(fx.events).toEqual([]);
          expect(fx.vibrate).toBe(false);
          expect(fx.creepRate).toBe(0);
        }
      }),
    );
  });

  it("with it off, the reader's own cap passes through unchanged (it only lowers, never raises)", () => {
    fc.assert(
      fc.property(fc.option(fc.double({ min: 0, max: 1, noNaN: true }), { nil: undefined }), (readerCap) => {
        expect(familyCap(false, readerCap)).toBe(readerCap);
      }),
    );
  });

  it("Gentle stays selectable with Family Mode on", () => {
    for (const taleLevel of levels) expect(levelUnavailable("gentle", taleLevel, { ...cfg, maxIntensity: 0 })).toBeNull();
  });

  it("the empty shelf says to turn Family Mode off, only when Family Mode is what emptied it", () => {
    expect(FAMILY_EMPTY).toBe("No tales match; turn off Family Mode");
    const dark = [{ id: "a", frightLevel: "full-dark" }];
    expect(shelfEmptyMessage(dark, [], true)).toBe(FAMILY_EMPTY);
    expect(shelfEmptyMessage(dark, [], false)).toBe("No tales match");
    expect(shelfEmptyMessage(dark, dark, true)).toBeNull();
  });
});
