// TATSU 3.7 (TATSU-R2.7, TATSU-R2.8; TATSU-P11): the closed label list.
// "AI-assisted art" on plates and /sources, "agent-checked" for agent proofreads, "Complete" only with a named
// reviewer, a date and a source page on every beat. Seeded: a failure prints the seed and the counterexample.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import { LABELS, LABEL_KINDS, isLabel } from "../../src/content/marketing/labels";
import { DRAFT_LABEL, BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI, provenanceLabel, audioBadge, shelfAudioBadge } from "../../src/lib/tale-status.js";
import { SourcesPage } from "../../src/lib/sources/SourcesPage";

const ROOT = path.resolve(__dirname, "../..");
const SEED = 20261125;
const opts = { seed: SEED, numRuns: 300 };

const word = fc.string({ minLength: 1, maxLength: 12 }).filter((s) => s.trim() !== "");
const dateStr = fc.date({ min: new Date("2026-01-01"), max: new Date("2027-01-01"), noInvalidDate: true }).map((d) => d.toISOString().slice(0, 10));
const maybe = <T,>(a: fc.Arbitrary<T>) => fc.option(a, { nil: undefined });
const beat = fc.record({ sourcePage: maybe(fc.oneof(word, fc.constant(""), fc.constant("  "))) });
const review = fc.record({
  status: fc.constantFrom("retelling-draft", "reviewed", "complete", "draft", "odd"),
  by: maybe(fc.oneof(word, fc.constant(""), fc.constant("agent"), fc.constant("Agent check"))),
  date: maybe(fc.oneof(dateStr, fc.constant("25 Nov"), fc.constant(""))),
  needsNativeReview: fc.boolean(),
});
// `beats` may be absent: a bare review block is judged on the review alone (see provenanceLabel).
const tale = fc.record({ review: maybe(review), beats: maybe(fc.array(beat, { maxLength: 6 })) });

const hasPage = (b: { sourcePage?: string }) => typeof b.sourcePage === "string" && b.sourcePage.trim() !== "";
const TEXT_AND_STATUS = new Set<string>([...LABEL_KINDS.text, ...LABEL_KINDS.status].map((s) => s.toLowerCase()));

describe("the closed label list (TATSU-P11)", () => {
  it("holds the labels the rules name, once each", () => {
    expect(LABEL_KINDS.plate).toEqual(["AI-assisted art"]);
    expect(LABELS.map((l) => l.toLowerCase()).filter((l) => l === "agent-checked")).toHaveLength(1);
    expect(isLabel("Complete")).toBe(true);
    expect(isLabel("Reviewed")).toBe(false);
    expect(new Set(LABELS).size).toBe(LABELS.length);
  });

  it("the provenance label of any tale is a label from the closed list", () => {
    fc.assert(
      fc.property(tale, (t) => {
        const l = provenanceLabel(t);
        expect(TEXT_AND_STATUS.has(l.toLowerCase()), `"${l}" is not in the closed list`).toBe(true);
      }),
      opts,
    );
  });

  it("'Complete' appears only with a named non-agent reviewer, a date, needsNativeReview false, status complete and a source page on every beat", () => {
    fc.assert(
      fc.property(tale, (t) => {
        if (provenanceLabel(t) !== "Complete") return;
        const r = t.review!;
        expect(r.status).toBe("complete");
        expect(r.needsNativeReview).toBe(false);
        expect(typeof r.by === "string" && r.by.trim() !== "" && !/^\s*agent/i.test(r.by)).toBe(true);
        expect(/^\d{4}-\d{2}-\d{2}$/.test(r.date ?? "")).toBe(true);
        if (t.beats !== undefined) {
          expect(t.beats.length).toBeGreaterThan(0);
          expect(t.beats.every(hasPage)).toBe(true);
        }
      }),
      opts,
    );
  });

  it("a complete, signed tale loses 'Complete' when one beat has no source page", () => {
    const signed = (pages: (string | undefined)[]) => ({
      review: { status: "complete", by: "Native Reader", date: "2026-11-25", needsNativeReview: false },
      beats: pages.map((p) => ({ sourcePage: p })),
    });
    expect(provenanceLabel(signed(["HA p. 151", "HA p. 151"]))).toBe("Complete");
    expect(provenanceLabel(signed(["HA p. 151", undefined]))).toBe(DRAFT_LABEL);
    expect(provenanceLabel(signed(["HA p. 151", ""]))).toBe(DRAFT_LABEL);
    expect(provenanceLabel(signed([]))).toBe(DRAFT_LABEL);
  });

  it("an agent check never lifts the draft label", () => {
    fc.assert(
      fc.property(tale, word, (t, who) => {
        const agentTale = { ...t, review: { status: "complete", by: `agent ${who}`, date: "2026-11-25", needsNativeReview: false } };
        expect(provenanceLabel(agentTale)).toBe(DRAFT_LABEL);
      }),
      opts,
    );
  });

  it("the voice badges are a fixed set (human, synthetic, or text preview), never 'reviewed' or 'natural'", () => {
    // The reader badge is the long "Text + synthetic audio (...)" wording; the shelf and end card use the closed list's
    // "synthetic voice (...)" wording (docs/spec-issues.md, 25 Nov 2026, TATSU 3.7).
    const readerBadges = new Set([BADGE_HUMAN, BADGE_PREVIEW, BADGE_SYNTHETIC, BADGE_SYNTHETIC_GEMINI].map((s: string) => s.toLowerCase()));
    const shelfBadges = new Set([...LABEL_KINDS.voice, "synthetic voice"].map((s) => s.toLowerCase()));
    const audio = fc.oneof(fc.constant(null), fc.record({ kind: fc.constantFrom("human", "spitch", "synthetic", "odd"), provider: maybe(fc.constantFrom("gemini", "spitch", "x")) }));
    fc.assert(
      fc.property(fc.array(fc.record({ audio }), { maxLength: 5 }), (beats) => {
        expect(readerBadges.has(audioBadge({ beats }).toLowerCase())).toBe(true);
        expect(shelfBadges.has(shelfAudioBadge({ beats }).toLowerCase())).toBe(true);
        expect(`${audioBadge({ beats })} ${shelfAudioBadge({ beats })}`).not.toMatch(/natural|native|reviewed/i);
      }),
      opts,
    );
  });

  it("/sources names the plate label", () => {
    const text = renderToStaticMarkup(createElement(SourcesPage)).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    expect(text).toMatch(/AI-assisted/);
    expect(text).toMatch(/agent-checked/i);
  });

  it("the stage and the marketing plate components carry the exact plate label", () => {
    expect(fs.readFileSync(path.join(ROOT, "src/stage/stage.html"), "utf8")).toContain("AI-assisted art");
    expect(fs.readFileSync(path.join(ROOT, "src/lib/marketing/TalePreview.tsx"), "utf8") + fs.readFileSync(path.join(ROOT, "src/content/marketing/labels.ts"), "utf8")).toContain("AI-assisted art");
  });
});
