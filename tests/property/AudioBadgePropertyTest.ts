// CORP 4.2. Property CORP-P11, requirements CORP-R4.2, CORP-R4.3, CORP-R5.6.
// The badge is derived from the beats only; the preview is silent text cadence and never another tale's clip.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { audioBadge, cadencePreview } from "../../src/lib/tale-status.js";

const kind = fc.constantFrom("human", "spitch", "synthetic", null);
const beatOf = (k: string | null, i: number): any => ({
  n: i + 1,
  audio: k === null ? null : { src: `audio/t/${String(i + 1).padStart(2, "0")}.opus`, kind: k, durationSec: 3, voice: "aliyu" },
  words: [{ w: "a", t0: 0, t1: 0.5 }, { w: "b", t0: 0.5, t1: 1.25 }],
});

describe("CORP-P11 audio badge is derived", () => {
  it("matches the rule for any beat combination", () => {
    fc.assert(
      fc.property(fc.array(kind, { minLength: 0, maxLength: 12 }), (kinds) => {
        const tale = { beats: kinds.map(beatOf) };
        const allHuman = kinds.length > 0 && kinds.every((k) => k === "human");
        const allSynth = kinds.length > 0 && kinds.every((k) => k === "spitch" || k === "synthetic");
        const expected = allHuman ? "Human narration" : allSynth ? "Text + synthetic audio (Spitch)" : "Text preview";
        expect(audioBadge(tale as any)).toBe(expected);
      }),
      { numRuns: 300 },
    );
  });

  it("never names a voice and ignores the voice field", () => {
    const tale = { beats: [beatOf("spitch", 0)] } as any;
    tale.beats[0].audio.voice = "amina";
    expect(audioBadge(tale)).not.toMatch(/amina|aliyu/i);
  });

  it("mixed human and synthetic beats are a text preview, never a human badge", () => {
    expect(audioBadge({ beats: [beatOf("human", 0), beatOf("spitch", 1)] } as any)).toBe("Text preview");
  });

  it("no beats, a null tale or a malformed audio value is a text preview", () => {
    expect(audioBadge({ beats: [] } as any)).toBe("Text preview");
    expect(audioBadge(null as any)).toBe("Text preview");
    expect(audioBadge({ beats: [{ audio: "audio/x.opus" }] } as any)).toBe("Text preview");
    expect(audioBadge({ beats: [{ audio: { kind: "robot" } }] } as any)).toBe("Text preview");
  });
});

describe("text-cadence preview data (CORP-R4.3)", () => {
  it("is silent, built from the beat's own words, and carries no audio source", () => {
    const p = cadencePreview(beatOf(null, 0));
    expect(p.silent).toBe(true);
    expect(p.src).toBeNull();
    expect(p.words).toEqual([{ w: "a", t0: 0, t1: 0.5 }, { w: "b", t0: 0.5, t1: 1.25 }]);
    expect(p.durationSec).toBeCloseTo(1.6, 5);
  });

  it("stays silent even when the beat has audio (the preview is the no-audio path only)", () => {
    expect(cadencePreview(beatOf("spitch", 0)).src).toBeNull();
  });

  it("falls back to 4.5 s plus the tail when a beat has no words", () => {
    expect(cadencePreview({ n: 1, audio: null, words: [] } as any).durationSec).toBeCloseTo(4.85, 5);
  });
});
