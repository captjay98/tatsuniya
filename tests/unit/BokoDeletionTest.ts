// s9-fix-narrator-footnotes, part A1 and A2.
// A1: the change list can delete a printed token (a footnote marker digit) with an explicit "<print> -> ∅".
// A2: narrator.name follows the audio the tale really carries (derived from data, PR-9; no slug is named here).
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { applyBoko, parseBoko, mergeEnrichment, narratorFor, compileTale } from "../../src/lib/compile-tale.js";
import { tokenise } from "../../src/lib/tale-core.js";
import { syntheticVoiceLabel } from "../../src/lib/tale-status.js";

describe("A1: explicit token deletion in the ha change list", () => {
  it("parses `<print> -> ∅` as a deletion and keeps ordinary pairs", () => {
    const [beat] = parseBoko("1: che -> ce; 1 -> ∅");
    expect(beat).toEqual([
      { print: "che", modern: "ce" },
      { print: "1", modern: "", remove: true },
    ]);
  });

  it("deletes the token from ha and leaves no double space", () => {
    const [pairs] = parseBoko("1: 1 -> ∅");
    expect(applyBoko("Ya tafi gida 1 yau", pairs!, 1)).toBe("Ya tafi gida yau");
  });

  it("deletion beside punctuation leaves no space before , . ; : ? ! or a closing quote", () => {
    const [pairs] = parseBoko("1: 2 -> ∅");
    expect(applyBoko("Ya tafi 2, ya zo", pairs!, 1)).toBe("Ya tafi, ya zo");
    expect(applyBoko("Ya tafi 2.", pairs!, 1)).toBe("Ya tafi.");
    expect(applyBoko("Ya tafi 2; ya zo", pairs!, 1)).toBe("Ya tafi; ya zo");
    expect(applyBoko("Ya ce, \u201CKa tafi 2\u201D", pairs!, 1)).toBe("Ya ce, \u201CKa tafi\u201D");
    expect(applyBoko("Ya tafi (2) yau", pairs!, 1)).toBe("Ya tafi yau");
  });

  it("an empty target still throws; deletion is never implicit", () => {
    expect(() => parseBoko("1: 1 ->")).toThrow(/cannot read/);
    expect(() => parseBoko("1: 1 -> ")).toThrow(/cannot read/);
    expect(() => parseBoko("1: 1 ->;")).toThrow(/cannot read/);
  });

  it("a deletion that matches no word still throws, like any change", () => {
    const [pairs] = parseBoko("1: 9 -> ∅");
    expect(() => applyBoko("Ya tafi gida", pairs!, 3)).toThrow(/beat 3: .*9.*matches no word/);
  });

  it("a beat with no deletion is not re-spaced", () => {
    const [pairs] = parseBoko("1: che -> ce");
    expect(applyBoko("Ya che  , da", pairs!, 1)).toBe("Ya ce  , da");
  });

  it("compileTale: colonial1913 keeps the digit, ha drops it, words follow ha", () => {
    const proofread = { by: "Test Reader", date: "2026-11-23", against: "leaf 1" };
    const out = compileTale({
      candidate: { id: "test-tale", title: "Test", source: "Tremearne, story 5", archive: "https://archive.org/details/cu31924026472278", flags: [], night: 1, launch: "locked" },
      launchEntry: { frightLevel: "night", isChant: false, title: { ha: "Gwaji" } },
      transcript: { slug: "test-tale", paragraphs: [{ n: 1, page: "HA p. 10 \u00B7 EN p. 20", colonial1913: "Ya tafi gida 1 yau.", en: "He went home today.", proofread }], editorialNotes: [] },
      changes: parseBoko("1: 1 -> \u2205"),
      fright: { ceilings: { peakThreshold: 4, maxPeaks: 3, maxTotalScore: 18, minRecoverySeconds: 8, maxVibrationPulses: 2 } },
    } as never);
    const b = out.tale.beats[0];
    expect(b.colonial1913).toBe("Ya tafi gida 1 yau.");
    expect(b.ha).toBe("Ya tafi gida yau.");
    expect(b.words.map((w: { w: string }) => w.w)).toEqual(tokenise(b.ha));
    expect(b.words.length).toBe(tokenise(b.ha).length);
  });
});

describe("A2: narrator.name derives from the attached audio", () => {
  const beat = (audio: any) => ({ n: 1, ha: "a", audio });
  const gem = { src: "audio/x/01.synthetic.opus", kind: "synthetic", durationSec: 1, voice: "v", provider: "gemini" };

  it("all beats synthetic Gemini: the honest label used by tale-sources.json and the UI", () => {
    const sources = JSON.parse(fs.readFileSync("src/lib/sources/tale-sources.json", "utf8")) as Record<string, { audio: string }>;
    const label = Object.values(sources).find((s) => s.audio === syntheticVoiceLabel("gemini"))!.audio;
    expect(narratorFor([beat(gem), beat(gem)])).toBe(label);
    expect(label).toBe("Synthetic voice (AI)");
  });

  it("no audio, partial audio, mixed kinds or human audio keep the no-narration wording (never human narration)", () => {
    expect(narratorFor([beat(null), beat(null)])).toBe("No narration yet");
    expect(narratorFor([beat(gem), beat(null)])).toBe("No narration yet");
    expect(narratorFor([beat(gem), beat({ ...gem, kind: "human" })])).toBe("No narration yet");
    expect(narratorFor([beat({ ...gem, kind: "human", provider: undefined })])).toBe("No narration yet");
  });

  it("mergeEnrichment sets narrator.name from the existing tale's audio", () => {
    const fresh = { narrator: { name: "No narration yet", dialect: null, year: 1914 }, beats: [{ n: 1, ha: "a", colonial1913: "a", en: "a", sourcePage: "p" }] };
    const existing = { beats: [{ n: 1, ha: "a", audio: gem, words: [{ w: "a", t0: 0, t1: 0.3 }] }] };
    expect(mergeEnrichment(fresh, existing).narrator.name).toBe("Synthetic voice (AI)");
    expect(mergeEnrichment(fresh, null).narrator.name).toBe("No narration yet");
  });

  it("every compiled tale's narrator.name matches its own beats' audio (data-derived, no slugs)", () => {
    const dir = "public/data/tales";
    const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json") && f !== "index.json");
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) {
      const t = JSON.parse(fs.readFileSync(`${dir}/${f}`, "utf8"));
      expect(t.narrator.name, f).toBe(narratorFor(t.beats));
    }
  });
});
