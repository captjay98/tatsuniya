// PACK 4.1. Requirements PACK-R5.1, PACK-R5.2, PACK-R5.6. Properties PACK-P9, PACK-P11.
import { describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { REPORT_TYPES, REPORT_NOTE_MAX, validateReport, submitReportForm } from "../../src/lib/report";

const good = { tale: "auta-dodo", beat: 4, sourcePage: "EN p. 408", type: "spelling", note: "The word ɗan is spelt wrongly." };

describe("PACK-R5.1: the five types and the details limit", () => {
  it("lists exactly the five report types (TATSU-SI-8)", () => {
    expect([...REPORT_TYPES]).toEqual(["spelling", "meaning", "audio", "hotspot", "content"]);
    expect(REPORT_NOTE_MAX).toBe(1000);
  });
});

describe("PACK-P9: report validation", () => {
  it("accepts a good report and returns exactly the five fields", () => {
    const r = validateReport(good);
    expect(r.ok).toBe(true);
    if (r.ok) expect(Object.keys(r.body).sort()).toEqual(["beat", "note", "sourcePage", "tale", "type"]);
  });

  it("refuses a type outside the five, an empty note, a note over 1000, a missing field, with a field message", () => {
    const bad: Array<[Record<string, unknown>, string]> = [
      [{ ...good, type: "typo" }, "type"],
      [{ ...good, note: "" }, "note"],
      [{ ...good, note: "   " }, "note"],
      [{ ...good, note: "x".repeat(1001) }, "note"],
      [{ ...good, tale: undefined }, "tale"],
      [{ ...good, beat: 0 }, "beat"],
      [{ ...good, beat: 1.5 }, "beat"],
      [{ ...good, sourcePage: "p".repeat(61) }, "sourcePage"],
      [{ ...good, sourcePage: undefined }, "sourcePage"],
    ];
    for (const [input, field] of bad) {
      const r = validateReport(input);
      expect(r.ok).toBe(false);
      if (!r.ok) expect(r.fields[field]).toMatch(/\S/);
    }
  });

  it("for any input, nothing is sent unless it is valid (property)", async () => {
    await fc.assert(fc.asyncProperty(fc.anything(), async (input) => {
      const send = vi.fn(async () => ({ status: 200 }));
      const r = await submitReportForm(input, send);
      if (!validateReport(input).ok) { expect(send).not.toHaveBeenCalled(); expect(r.kind).toBe("invalid"); }
    }), { numRuns: 200 });
  });

  it("a note of 1 to 1000 characters with a valid type is accepted (property)", () => {
    fc.assert(fc.property(fc.string({ minLength: 1, maxLength: 1000 }).filter((s) => s.trim().length > 0 && s.trim().length <= 1000), fc.constantFrom(...REPORT_TYPES), (note, type) => {
      expect(validateReport({ ...good, note, type }).ok).toBe(true);
    }));
  });
});

describe("PACK-P11: the report collects only five fields", () => {
  it("drops unknown keys; the sent body has exactly tale, beat, sourcePage, type, note", async () => {
    const send = vi.fn(async (_b: unknown) => ({ status: 200 }));
    const r = await submitReportForm({ ...good, email: "a@b.c", userAgent: "x", extra: 1 }, send);
    expect(r).toEqual({ kind: "sent", message: "Sent, thank you" });
    const body = send.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(Object.keys(body).sort()).toEqual(["beat", "note", "sourcePage", "tale", "type"]);
  });

  it("maps a network error to 'queued' (the outbox, task 4.2) and a 400 to 'rejected'", async () => {
    expect((await submitReportForm(good, async () => { throw new TypeError("offline"); })).kind).toBe("queued");
    expect((await submitReportForm(good, async () => ({ status: 400 }))).kind).toBe("rejected");
    expect((await submitReportForm(good, async () => ({ status: 429 }))).kind).toBe("tooMany");
    expect((await submitReportForm(good, async () => ({ status: 503 }))).kind).toBe("queued");
  });
});
