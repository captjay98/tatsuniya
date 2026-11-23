// CORP 4.1. Property CORP-P9, requirement CORP-R4.1 (and TATSU-R2.1): the kicker says "Modern Boko draft"
// unless a named, dated human review exists. Agent checks never lift the draft label.
import { describe, expect, it } from "vitest";
import { provenanceLabel } from "../../src/lib/tale-status.js";

const tale = (status: string, by: string | null, date: string | null, needs: boolean): any => ({
  status,
  review: { status, by, date, needsNativeReview: needs },
});

describe("provenanceLabel (CORP-R4.1)", () => {
  it("says Modern Boko draft while needsNativeReview is true, whatever the status", () => {
    for (const s of ["retelling-draft", "proofread", "reviewed", "complete"]) {
      expect(provenanceLabel(tale(s, "Jamal Ibrahim Umar", "2026-11-23", true))).toBe("Modern Boko draft");
    }
  });

  it("stays a draft without a named, dated reviewer even when needsNativeReview is false", () => {
    expect(provenanceLabel(tale("reviewed", null, "2026-11-23", false))).toBe("Modern Boko draft");
    expect(provenanceLabel(tale("reviewed", "  ", "2026-11-23", false))).toBe("Modern Boko draft");
    expect(provenanceLabel(tale("complete", "Jamal Ibrahim Umar", null, false))).toBe("Modern Boko draft");
    expect(provenanceLabel(tale("complete", "Jamal Ibrahim Umar", "soon", false))).toBe("Modern Boko draft");
  });

  it("an agent-checked tale (status proofread) is still a draft", () => {
    expect(provenanceLabel(tale("proofread", null, null, false))).toBe("Modern Boko draft");
    expect(provenanceLabel(tale("retelling-draft", null, null, true))).toBe("Modern Boko draft");
  });

  it("lifts the draft label only for a named, dated reviewed or complete tale", () => {
    expect(provenanceLabel(tale("reviewed", "Jamal Ibrahim Umar", "2026-11-23", false))).toBe("Modern Boko");
    expect(provenanceLabel(tale("complete", "Jamal Ibrahim Umar", "2026-11-23", false))).toBe("Complete");
  });

  it("fails closed on a missing review block or an unknown status", () => {
    expect(provenanceLabel({} as any)).toBe("Modern Boko draft");
    expect(provenanceLabel(null as any)).toBe("Modern Boko draft");
    expect(provenanceLabel(tale("approved", "A B", "2026-11-23", false))).toBe("Modern Boko draft");
  });
});
