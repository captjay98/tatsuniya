// LIB 1.3. Requirements LIB-R2.2, LIB-R2.3. Property LIB-P5 (continue picks the right tale).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { continueCandidate } from "../../src/lib/library";
import type { Progress } from "../../src/lib/storage";

const rec = fc.record({
  beatIdx: fc.nat(40),
  frightMode: fc.constantFrom("gentle", "night", "fulldark", "nightmare") as fc.Arbitrary<"gentle" | "night" | "fulldark" | "nightmare">,
  completed: fc.boolean(),
  updatedAt: fc.integer({ min: 0, max: 4_000_000_000_000 }).map((t) => new Date(t).toISOString()),
});
const progress = fc.uniqueArray(fc.string({ minLength: 1, maxLength: 6 }), { maxLength: 8 }).chain((slugs) =>
  fc.tuple(...slugs.map((s) => rec.map((r) => [s, r] as const))).map((pairs): Progress => ({ lastTaleId: null, tales: Object.fromEntries(pairs) })));

describe("LIB-P5: continue", () => {
  it("is the unfinished record with the greatest updatedAt, and opens at its beatIdx", () => {
    fc.assert(fc.property(progress, (p) => {
      const open = Object.entries(p.tales).filter(([, r]) => !r.completed);
      const c = continueCandidate(p);
      if (open.length === 0) { expect(c).toBeNull(); return; }
      const best = Math.max(...open.map(([, r]) => Date.parse(r.updatedAt)));
      expect(c).not.toBeNull();
      const chosen = p.tales[c!.slug]!;
      expect(chosen.completed).toBe(false);
      expect(Date.parse(chosen.updatedAt)).toBe(best);
      expect(c!.beatIdx).toBe(chosen.beatIdx);
      expect(c!.frightMode).toBe(chosen.frightMode);
    }));
  });

  it("is none when every tale is completed or nothing is stored", () => {
    expect(continueCandidate({ lastTaleId: null, tales: {} })).toBeNull();
    const done = { beatIdx: 9, frightMode: "night", completed: true, updatedAt: "2026-11-23T10:00:00.000Z" } as const;
    expect(continueCandidate({ lastTaleId: "a", tales: { a: done } })).toBeNull();
  });

  it("breaks a tie on updatedAt with lastTaleId, then the slug, so the answer is stable", () => {
    const r = { beatIdx: 1, frightMode: "night", completed: false, updatedAt: "2026-11-23T10:00:00.000Z" } as const;
    const tales = { a: r, b: r };
    expect(continueCandidate({ lastTaleId: "b", tales })!.slug).toBe("b");
    expect(continueCandidate({ lastTaleId: null, tales })!.slug).toBe("a");
  });

  it("offers only tales the shelf knows when given the visible slugs", () => {
    const r = { beatIdx: 1, frightMode: "night", completed: false, updatedAt: "2026-11-23T10:00:00.000Z" } as const;
    const newer = { ...r, updatedAt: "2026-11-24T10:00:00.000Z" };
    expect(continueCandidate({ lastTaleId: null, tales: { gone: newer, here: r } }, ["here"])!.slug).toBe("here");
    expect(continueCandidate({ lastTaleId: null, tales: { gone: newer } }, ["here"])).toBeNull();
  });
});
