// MKT 5.2 (MKT-R3.3, R3.8; MKT-P10). Every voice-over line has an identical caption and a transcript entry; the Hausa line is lang ha.
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { TRAILER, END_CARD_LABELS, VOICE_OVER, endCardLabels, transcript } from "../../src/content/marketing/trailer";
import { isLabel, LABEL_KINDS } from "../../src/content/marketing/labels";
import { trailerConfigSchema } from "../../src/content/marketing/lib/schema";

const cfg = trailerConfigSchema.parse(JSON.parse(readFileSync("config/trailer.json", "utf8")));

describe("MKT-P10 captions", () => {
  it("every shot's voice-over is also its caption, word for word", () => {
    for (const s of cfg.shots) expect(s.caption).toBe(s.vo);
  });
  it("the config's lines are the content file's lines", () => {
    const spoken = cfg.shots.filter((s) => s.vo !== null).map((s) => s.vo);
    expect(spoken).toEqual(TRAILER.lines.filter((l) => l.lang === "en").map((l) => l.text));
  });
  it("the transcript lists every spoken line in time order, English and Hausa, with its time", () => {
    const t = transcript(cfg);
    expect(t.map((e) => e.text)).toEqual(["Hausa folk-tales, as they were first written down.", "Ga ta nan.", "You choose how dark.", "Every word traced to the page it came from.", "Tatsuniya."]);
    expect(t.map((e) => e.at)).toEqual([...t.map((e) => e.at)].sort((a, b) => a - b));
    expect(t.find((e) => e.text === "Ga ta nan.")).toMatchObject({ lang: "ha", shot: "s3" });
    expect(t.filter((e) => e.lang === "en").length).toBe(4);
  });
  it("the Hausa line is the one in config, with lang ha and the pending ear check", () => {
    const ha = TRAILER.lines.filter((l) => l.lang === "ha");
    expect(ha).toEqual([{ text: cfg.hausaLines[0]!.text, lang: "ha" }]);
    expect(cfg.hausaLines[0]!.earCheck).toBe("pending");
  });
  it("the end card says the one plain line and carries only labels from the closed list", () => {
    expect(TRAILER.endCard.title).toBe(cfg.endCard.title);
    expect(TRAILER.endCard.line).toBe(cfg.endCard.line);
    for (const l of END_CARD_LABELS) expect(isLabel(l)).toBe(true);
    expect([...END_CARD_LABELS]).toEqual(cfg.endCard.labels);
  });
  it("no voice-over audio is shipped yet, so no voice label is claimed on the page", () => {
    expect(VOICE_OVER.audio).toBeNull();
    expect(TRAILER.voiceAbsent).toMatch(/captions only/i);
  });
  it("R-1: the end card's voice label is derived: absent while no audio exists, present once it does", () => {
    expect(endCardLabels(null).some((l) => l.startsWith("synthetic voice"))).toBe(false);
    expect(endCardLabels(null)).toEqual(["AI-assisted art", "Modern Boko draft"]);
    expect(endCardLabels({ dir: "audio/trailer", provider: "gemini", label: "synthetic voice (Gemini)" })).toEqual([...END_CARD_LABELS]);
    // the page, the press page and the OG image all read this one function; today VOICE_OVER.audio is null
    expect(endCardLabels(VOICE_OVER.audio).join()).not.toMatch(/synthetic voice/);
    // every voice-kind label in the closed list is one the filter drops (the copy-lint rule names the same family)
    for (const l of LABEL_KINDS.voice.filter((x) => x !== "Text preview")) expect(/^(synthetic voice|human narration)/i.test(l), l).toBe(true);
  });
  it("the opening and closing words are 24 words or fewer in English (design.md: about 22; N-1)", () => {
    const words = TRAILER.lines.filter((l) => l.lang === "en").map((l) => l.text).join(" ").split(/\s+/).length;
    expect(words).toBeLessThanOrEqual(24);
  });
});
