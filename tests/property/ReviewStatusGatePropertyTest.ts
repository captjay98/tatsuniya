// CORP 1.2. Property CORP-P9, requirements CORP-R3.6, CORP-R4.1.
// reviewed or complete need a named person and a date; complete with needsNativeReview true fails.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import fs from "node:fs";
import path from "node:path";
import { validateTale } from "../../src/lib/tale-schema.js";

const base = (): any => JSON.parse(fs.readFileSync(path.resolve(__dirname, "../../mocks/theater/data/tales/86-auta-da-dodo.json"), "utf8"));
const check = (status: string, by: string | null, date: string | null, needs: boolean) => {
  const t = base();
  t.status = status;
  t.review = { ...t.review, status, by, date, needsNativeReview: needs };
  return validateTale(t, { mock: true });
};

const status = fc.constantFrom("retelling-draft", "proofread", "reviewed", "complete");
const person = fc.oneof(fc.constant(null), fc.constant(""), fc.constant("   "), fc.stringMatching(/^[A-Z][a-z]{2,8} [A-Z][a-z]{2,8}$/));
const date = fc.oneof(fc.constant(null), fc.constant(""), fc.constant("not a date"), fc.date({ min: new Date("2026-01-01"), max: new Date("2027-12-31"), noInvalidDate: true }).map((d) => d.toISOString().slice(0, 10)));

describe("CORP-P9 review status is gated", () => {
  it("passes exactly when the rule holds", () => {
    fc.assert(
      fc.property(status, person, date, fc.boolean(), (s, by, d, needs) => {
        const named = typeof by === "string" && by.trim() !== "";
        const dated = typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
        const gated = s === "reviewed" || s === "complete";
        const expected = (!gated || (named && dated)) && !(s === "complete" && needs);
        expect(check(s, by, d, needs).ok).toBe(expected);
      }),
      { numRuns: 400 },
    );
  });

  it("fixed cases", () => {
    expect(check("proofread", null, null, true).ok).toBe(true);
    expect(check("reviewed", null, null, true).ok).toBe(false);
    expect(check("reviewed", "Jamal Ibrahim Umar", null, true).ok).toBe(false);
    expect(check("reviewed", "Jamal Ibrahim Umar", "2026-11-23", true).ok).toBe(true);
    expect(check("complete", "Jamal Ibrahim Umar", "2026-11-23", true).ok).toBe(false);
    expect(check("complete", "Jamal Ibrahim Umar", "2026-11-23", false).ok).toBe(true);
  });
});
