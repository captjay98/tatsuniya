// CORP 4.3. Property CORP-P12, requirements CORP-R5.2, CORP-R5.3, CORP-R5.4, CORP-R5.5.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { checkAudioAssets, oggOpusDuration } from "../../src/lib/audio-assets.js";

const MAX = 100_000;
const pad = (n: number) => String(n).padStart(2, "0");

type Case = { kind: "human" | "spitch" | "synthetic"; name: "ok" | "wrong-nn" | "wrong-suffix" | "wrong-slug"; bytes: number; fileDur: number; declared: number; t1: number };

const caseArb: fc.Arbitrary<Case> = fc.record({
  kind: fc.constantFrom("human", "spitch", "synthetic"),
  name: fc.constantFrom("ok", "ok", "ok", "wrong-nn", "wrong-suffix", "wrong-slug"),
  bytes: fc.integer({ min: 1000, max: 130_000 }),
  fileDur: fc.double({ min: 0.5, max: 8, noNaN: true }),
  declared: fc.double({ min: 0.5, max: 8, noNaN: true }),
  t1: fc.double({ min: 0.3, max: 7, noNaN: true }),
});

const suffix = (k: string) => (k === "human" ? "" : k === "spitch" ? ".spitch" : ".synthetic");

function build(cases: Case[]) {
  const files: Record<string, { bytes: number; durationSec: number }> = {};
  const beats = cases.map((c, i) => {
    const n = i + 1;
    let src = `audio/tl/${pad(n)}${suffix(c.kind)}.opus`;
    if (c.name === "wrong-nn") src = `audio/tl/${pad(n + 1)}${suffix(c.kind)}.opus`;
    if (c.name === "wrong-suffix") src = `audio/tl/${pad(n)}${c.kind === "human" ? ".synthetic" : ""}.opus`;
    if (c.name === "wrong-slug") src = `audio/other/${pad(n)}${suffix(c.kind)}.opus`;
    files[src] = { bytes: c.bytes, durationSec: c.fileDur };
    return { n, audio: { src, kind: c.kind, durationSec: c.declared }, words: [{ w: "a", t0: 0, t1: c.t1 }] };
  });
  return { tale: { slug: "tl", beats } as any, files };
}

function expectedOk(c: Case) {
  return c.name === "ok" && c.bytes <= MAX && c.fileDur >= c.t1 - 0.05 && c.declared >= c.t1 - 0.05;
}

describe("CORP-P12 audio assets obey the budget", () => {
  it("reports a fault for a beat exactly when size, name or duration breaks the rule", () => {
    fc.assert(
      fc.property(fc.array(caseArb, { minLength: 1, maxLength: 8 }), (cases) => {
        const { tale, files } = build(cases);
        const faults = checkAudioAssets(tale, (src: string) => files[src] ?? null, { maxBytes: MAX });
        cases.forEach((c, i) => {
          const mine = faults.filter((f: string) => f.startsWith(`beat ${i + 1}:`));
          expect(mine.length === 0).toBe(expectedOk(c));
        });
      }),
      { numRuns: 300 },
    );
  });

  it("a beat with audio null is fine; an audio value that is not {src, kind, durationSec} is a fault", () => {
    const tale: any = { slug: "tl", beats: [{ n: 1, audio: null, words: [] }, { n: 2, audio: "audio/tl/02.opus", words: [] }] };
    const faults = checkAudioAssets(tale, () => null, { maxBytes: MAX });
    expect(faults.some((f: string) => f.startsWith("beat 1:"))).toBe(false);
    expect(faults.some((f: string) => f.startsWith("beat 2:") && /shape/.test(f))).toBe(true);
  });

  it("a missing file, a bad kind and a bad voice type are faults", () => {
    const tale: any = {
      slug: "tl",
      beats: [
        { n: 1, audio: { src: "audio/tl/01.opus", kind: "human", durationSec: 3 }, words: [{ w: "a", t0: 0, t1: 1 }] },
        { n: 2, audio: { src: "audio/tl/02.opus", kind: "robot", durationSec: 3 }, words: [{ w: "a", t0: 0, t1: 1 }] },
        { n: 3, audio: { src: "audio/tl/03.opus", kind: "human", durationSec: 3, voice: 7 }, words: [{ w: "a", t0: 0, t1: 1 }] },
      ],
    };
    const files: any = { "audio/tl/02.opus": { bytes: 10, durationSec: 3 }, "audio/tl/03.opus": { bytes: 10, durationSec: 3 } };
    const faults = checkAudioAssets(tale, (s: string) => files[s] ?? null, { maxBytes: MAX });
    expect(faults.some((f: string) => f.startsWith("beat 1:") && /missing/.test(f))).toBe(true);
    expect(faults.some((f: string) => f.startsWith("beat 2:") && /kind/.test(f))).toBe(true);
    expect(faults.some((f: string) => f.startsWith("beat 3:") && /voice/.test(f))).toBe(true);
  });

  it("the duration floor is words[last].t1 - 0.05 inclusive", () => {
    const mk = (d: number): any => ({ slug: "tl", beats: [{ n: 1, audio: { src: "audio/tl/01.opus", kind: "human", durationSec: d }, words: [{ w: "a", t0: 0, t1: 2 }] }] });
    const stat = (d: number) => () => ({ bytes: 500, durationSec: d });
    expect(checkAudioAssets(mk(1.95), stat(1.95), { maxBytes: MAX })).toEqual([]);
    // declared and probed duration are both short: one fault each
    const short = checkAudioAssets(mk(1.9), stat(1.9), { maxBytes: MAX });
    expect(short.length).toBe(2);
    expect(short.every((f: string) => /last word end/.test(f))).toBe(true);
  });
});

describe("oggOpusDuration", () => {
  function ogg(granule: number, preSkip: number): Uint8Array {
    const head = new Uint8Array(47 + 19);
    // page 1: OggS header (27 bytes) + 1 segment + OpusHead (19 bytes); page 2: header only with the final granule
    const dv = new DataView(head.buffer);
    head.set([0x4f, 0x67, 0x67, 0x53], 0);
    head[26] = 1;
    head[27] = 19;
    head.set(new TextEncoder().encode("OpusHead"), 28);
    head[36] = 1;
    head[37] = 1;
    dv.setUint16(38, preSkip, true);
    const p2 = new Uint8Array(28);
    p2.set([0x4f, 0x67, 0x67, 0x53], 0);
    new DataView(p2.buffer).setBigUint64(6, BigInt(granule), true);
    p2[26] = 1;
    p2[27] = 0;
    const out = new Uint8Array(47 + p2.length);
    out.set(head.subarray(0, 47), 0);
    out.set(p2, 47);
    return out;
  }
  it("reads the last granule position minus the pre-skip at 48 kHz", () => {
    expect(oggOpusDuration(ogg(48000 * 3 + 312, 312))).toBeCloseTo(3, 5);
  });
  it("returns null for bytes that are not Ogg Opus", () => {
    expect(oggOpusDuration(new Uint8Array([1, 2, 3]))).toBeNull();
  });
});
