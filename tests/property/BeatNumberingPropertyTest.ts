// CORP 1.3. Property CORP-P7, requirement CORP-R3.3.
// Beats number from 1 with no gap; fright.dread is zero-based with one entry per beat; silenceBefore and
// fright.events[].beat (and the legacy shock.beat) are one-based beat numbers in 1..N.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { checkNumbering } from "../../src/lib/tale-checks.js";

const mock = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));

// A consistent tale skeleton of N beats.
const good = fc.integer({ min: 1, max: 12 }).chain((n) =>
  fc.record({
    n: fc.constant(n),
    silence: fc.uniqueArray(fc.integer({ min: 1, max: n }), { maxLength: n }),
    events: fc.array(fc.integer({ min: 1, max: n }), { maxLength: 4 }),
    dread: fc.array(fc.double({ min: 0, max: 1, noNaN: true }), { minLength: n, maxLength: n }),
  }),
).map(({ n, silence, events, dread }) => ({
  beats: Array.from({ length: n }, (_, i) => ({ n: i + 1 })),
  fright: { dread, silenceBefore: silence, events: events.map((beat) => ({ beat, kind: "sound", score: 3 })) },
}));

const codes = (t: any) => checkNumbering(t).map((e: any) => e.code);

describe("CORP-P7 numbering is consistent", () => {
  it("accepts any consistent tale", () => {
    fc.assert(fc.property(good, (t) => { expect(checkNumbering(t)).toEqual([]); }), { numRuns: 200 });
  });

  it("accepts the mock tale (legacy shock.beat one-based)", () => {
    expect(checkNumbering(mock())).toEqual([]);
  });

  it("rejects beats that start at 0, skip, repeat or run backwards", () => {
    fc.assert(
      fc.property(good, fc.integer({ min: 1, max: 5 }), (t, shift) => {
        const zero = { ...t, beats: t.beats.map((b) => ({ n: b.n - 1 })) };
        expect(codes(zero)).toContain("beat-number");
        const off = { ...t, beats: t.beats.map((b) => ({ n: b.n + shift })) };
        expect(codes(off)).toContain("beat-number");
      }),
      { numRuns: 100 },
    );
    expect(codes({ beats: [{ n: 1 }, { n: 3 }], fright: { dread: [0, 0], silenceBefore: [], events: [] } })).toContain("beat-number");
    expect(codes({ beats: [{ n: 1 }, { n: 1 }], fright: { dread: [0, 0], silenceBefore: [], events: [] } })).toContain("beat-number");
    expect(codes({ beats: [{ n: 2 }, { n: 1 }], fright: { dread: [0, 0], silenceBefore: [], events: [] } })).toContain("beat-number");
  });

  it("rejects a dread array whose length differs from the beat count, or a value outside [0, 1]", () => {
    fc.assert(
      fc.property(good, (t) => {
        expect(codes({ ...t, fright: { ...t.fright, dread: [...t.fright.dread, 0.5] } })).toContain("dread-length");
        expect(codes({ ...t, fright: { ...t.fright, dread: t.fright.dread.slice(1) } })).toContain("dread-length");
        expect(codes({ ...t, fright: { ...t.fright, dread: t.fright.dread.map((d, i) => (i === 0 ? 1.01 : d)) } })).toContain("dread-range");
      }),
      { numRuns: 100 },
    );
  });

  it("rejects silenceBefore and event beats outside 1..N (zero-based by mistake, or too large)", () => {
    fc.assert(
      fc.property(good, (t) => {
        expect(codes({ ...t, fright: { ...t.fright, silenceBefore: [0] } })).toContain("silence-range");
        expect(codes({ ...t, fright: { ...t.fright, silenceBefore: [t.beats.length + 1] } })).toContain("silence-range");
        expect(codes({ ...t, fright: { ...t.fright, silenceBefore: [1.5] } })).toContain("silence-range");
        expect(codes({ ...t, fright: { ...t.fright, events: [{ beat: 0, kind: "sound", score: 3 }] } })).toContain("event-range");
        expect(codes({ ...t, fright: { ...t.fright, events: [{ beat: t.beats.length + 1, kind: "sound", score: 3 }] } })).toContain("event-range");
      }),
      { numRuns: 100 },
    );
  });

  it("rejects a legacy shock.beat outside 1..N", () => {
    const t = mock();
    t.fright.shock.beat = 0;
    expect(codes(t)).toContain("shock-range");
    t.fright.shock.beat = t.beats.length + 1;
    expect(codes(t)).toContain("shock-range");
  });

  it("names the beat or index of each fault", () => {
    const e = checkNumbering({ beats: [{ n: 1 }, { n: 3 }], fright: { dread: [0, 0], silenceBefore: [], events: [] } });
    expect(e[0]).toMatchObject({ code: "beat-number", path: "beats.1.n" });
  });
});
