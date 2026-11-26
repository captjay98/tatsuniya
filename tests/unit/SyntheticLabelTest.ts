// Owner ruling, 26 Nov 2026: every user-facing synthetic narration label reads "(AI)", not "(Gemini)".
// The provider stays "gemini" in the data; only the display label changes. Derived from data (PR-9): the shipped tales,
// the index and the manifests are read, no slug is named. The label still says "synthetic" and never "human".
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { PROVIDER_LABELS, providerLabel, syntheticVoiceLabel, shelfAudioBadge, audioBadge, BADGE_SYNTHETIC_GEMINI } from "../../src/lib/tale-status.js";
import { narratorFor } from "../../src/lib/compile-tale.js";
import { narrationLine } from "../../src/lib/sources/tale-sources.js";
import { badgeFor } from "../../src/stage/player.js";
import { LABEL_KINDS } from "../../src/content/marketing/labels";
import { END_CARD_LABELS } from "../../src/content/marketing/trailer";

const read = (p: string) => JSON.parse(fs.readFileSync(p, "utf8"));
const tales = fs.readdirSync("public/data/tales").filter((f) => f.endsWith(".json") && f !== "index.json").map((f) => read(path.join("public/data/tales", f)));
const gem = (n: number) => ({ audio: { src: `audio/x/${String(n).padStart(2, "0")}.synthetic.opus`, kind: "synthetic", provider: "gemini", durationSec: 1 } });

describe("the one display label", () => {
  it("names gemini as (AI) and keeps synthetic in the words", () => {
    expect(providerLabel("gemini")).toBe("AI");
    expect(syntheticVoiceLabel("gemini")).toBe("Synthetic voice (AI)");
    expect(syntheticVoiceLabel("gemini")).toMatch(/synthetic/i);
    expect(syntheticVoiceLabel("gemini")).not.toMatch(/human/i);
  });
  it("narrator, shelf badge, sources line and the reader badge all derive from it", () => {
    const beats = [gem(1), gem(2)];
    expect(narratorFor(beats)).toBe("Synthetic voice (AI)");
    expect(narratorFor(beats)).toBe(syntheticVoiceLabel("gemini"));
    expect(narratorFor([{ audio: { ...gem(1).audio, kind: "spitch", provider: undefined } }] as any)).toBe(syntheticVoiceLabel("spitch"));
    expect(shelfAudioBadge({ beats })).toBe("synthetic voice (AI)");
    expect(audioBadge({ beats } as any)).toBe("Text + synthetic audio (AI)");
    expect(BADGE_SYNTHETIC_GEMINI).toBe("Text + synthetic audio (AI)");
    expect(BADGE_SYNTHETIC_GEMINI).toBe(`Text + synthetic audio (${providerLabel("gemini")})`);
    expect(narrationLine(BADGE_SYNTHETIC_GEMINI)).toBe("Synthetic voice (AI)");
    expect(badgeFor({ audio: "/audio/x/01.synthetic.opus", audioProvider: "gemini" } as any)).toBe("synthetic voice (AI)");
    // The reader's badge must equal the shelf's derived badge.
    expect(badgeFor({ audio: "/audio/x/01.synthetic.opus", audioProvider: "gemini" } as any)).toBe(shelfAudioBadge({ beats }));
  });
  it("the closed marketing label list and the end card use it", () => {
    for (const p of Object.keys(PROVIDER_LABELS)) expect(LABEL_KINDS.voice).toContain(`synthetic voice (${providerLabel(p)})`);
    expect(LABEL_KINDS.voice).toContain("synthetic voice (AI)");
    expect(LABEL_KINDS.voice).not.toContain("synthetic voice (Gemini)");
    expect(END_CARD_LABELS).toContain("synthetic voice (AI)");
  });
});

describe("shipped data carries the new label and keeps the provider", () => {
  it("every compiled tale's narrator name is the label when its beats are gemini audio", () => {
    expect(tales.length).toBeGreaterThan(0);
    for (const t of tales) {
      expect(JSON.stringify(t.narrator ?? "")).not.toContain("(Gemini)");
      if (t.beats.every((b: any) => b.audio?.provider === "gemini")) expect(t.narrator.name).toBe("Synthetic voice (AI)");
    }
  });
  it("the index badge is (AI) and no index entry says (Gemini)", () => {
    const idx = read("public/data/tales/index.json");
    const s = JSON.stringify(idx);
    expect(s).not.toContain("(Gemini)");
    expect(s).toContain("Text + synthetic audio (AI)");
  });
  it("the generated sources facts carry the label", () => {
    const s = fs.readFileSync("src/lib/sources/tale-sources.json", "utf8");
    expect(s).not.toContain("(Gemini)");
  });
});
