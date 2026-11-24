// TATSU-P1 (task 1.3), requirements TATSU-R2.1, TATSU-R2.2. For any generated tale the label is
// "Modern Boko draft" unless a named, dated human reviewer exists and needsNativeReview is false; an agent
// check never lifts it; it never throws; it is one of four fixed strings.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { provenanceLabel, DRAFT_LABEL } from "../../src/lib/tale-status.js";

const status = fc.constantFrom("retelling-draft", "proofread", "agent-checked", "reviewed", "complete", "approved", "", undefined);
const by = fc.oneof(
  fc.constant(null), fc.constant(undefined), fc.constant(""), fc.constant("   "),
  fc.constant("agent"), fc.constant("Agent: tale-auditor"), fc.constant("Jamal Ibrahim Umar"), fc.string({ minLength: 1, maxLength: 12 }),
);
const date = fc.oneof(
  fc.constant(null), fc.constant(undefined), fc.constant("soon"), fc.constant("23 Nov 2026"),
  fc.constantFrom("2026-11-23", "2026-01-01"),
);
const needs = fc.constantFrom(true, false, undefined, null as any, "false" as any);
const taleArb = fc.record({ status, by, date, needs }).map(({ status, by, date, needs }) => ({ status, review: { status, by, date, needsNativeReview: needs } }) as any);

const named = (s: any) => typeof s === "string" && s.trim() !== "";
const dated = (s: any) => typeof s === "string" && /^\d{4}-\d{2}-\d{2}$/.test(s);
const human = (t: any) => t.review.needsNativeReview === false && named(t.review.by) && dated(t.review.date) && !/^\s*agent/i.test(t.review.by);

describe("TATSU-P1 provenance label", () => {
  it("is a draft whenever a native review is needed, or the reviewer is missing, unnamed, undated or an agent", () => {
    fc.assert(
      fc.property(taleArb, (t) => {
        if (!human(t)) expect(provenanceLabel(t)).toBe(DRAFT_LABEL);
      }),
      { numRuns: 500 },
    );
  });

  it("lifts the draft label only for a human review with status reviewed or complete", () => {
    fc.assert(
      fc.property(taleArb, (t) => {
        const label = provenanceLabel(t);
        if (label !== DRAFT_LABEL) {
          expect(human(t)).toBe(true);
          expect(label).toBe(t.review.status === "complete" ? "Complete" : "Modern Boko");
          expect(["reviewed", "complete"]).toContain(t.review.status);
        } else if (human(t)) {
          expect(["reviewed", "complete"]).not.toContain(t.review.status);
        }
      }),
      { numRuns: 500 },
    );
  });

  it("an agent-checked tale is a draft whatever reviewer string it carries", () => {
    fc.assert(
      fc.property(by, date, (b, d) => {
        const t: any = { status: "agent-checked", review: { status: "agent-checked", by: b, date: d, needsNativeReview: false } };
        expect(provenanceLabel(t)).toBe(DRAFT_LABEL);
      }),
      { numRuns: 200 },
    );
  });

  it("never throws on any input and returns one of four strings", () => {
    fc.assert(
      fc.property(fc.anything(), (x) => {
        expect(["Modern Boko draft", "Modern Boko", "Complete"]).toContain(provenanceLabel(x as any));
      }),
      { numRuns: 300 },
    );
  });
});
