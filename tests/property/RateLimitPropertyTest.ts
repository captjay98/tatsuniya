// DEPLOY 3.3. Property DEPLOY-P12. Requirement DEPLOY-R7.3.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { createFakeTarget } from "../../src/server/target/fake";
import { handleSubmitWaitlist, handleSubmitMistakeReport } from "../../src/server/handlers";

const okW = (i: number) => ({ email: `u${i}@b.com`, tier: "night-edition" });
const okR = { tale: "auta-dodo", beat: 1, sourcePage: "p1", type: "spelling", note: "n" };

describe("DEPLOY-P12 rate limiting is per key", () => {
  it("each key gets its own allowance; the over-limit call is 429 with Retry-After and inserts nothing", async () => {
    await fc.assert(fc.asyncProperty(
      fc.integer({ min: 1, max: 6 }),
      fc.array(fc.constantFrom("a", "b"), { minLength: 1, maxLength: 40 }),
      async (limit, seq) => {
        const t = createFakeTarget({ limit });
        const seen = { a: 0, b: 0 };
        let inserted = 0;
        for (const [i, key] of seq.entries()) {
          const r = await handleSubmitWaitlist(t, key, okW(i));
          seen[key as "a" | "b"]++;
          if (seen[key as "a" | "b"] <= limit) {
            expect(r.status).toBe(200);
            inserted++;
          } else {
            expect(r.status).toBe(429);
            expect(r.body).toEqual({ error: "rate_limited" });
            expect(Number(r.headers?.["Retry-After"])).toBeGreaterThanOrEqual(1);
            expect(Number.isInteger(Number(r.headers?.["Retry-After"]))).toBe(true);
          }
        }
        expect(t.rows.waitlist).toHaveLength(inserted);
      },
    ));
  });

  it("the limiter runs before validation: an invalid flood is limited too and nothing is stored", async () => {
    const t = createFakeTarget({ limit: 2 });
    const codes: number[] = [];
    for (let i = 0; i < 4; i++) codes.push((await handleSubmitMistakeReport(t, "k", { bad: i })).status);
    expect(codes).toEqual([400, 400, 429, 429]);
    expect(t.rows.mistake_reports).toHaveLength(0);
  });

  it("fails closed: an unavailable limiter is 429 with Retry-After and inserts nothing", async () => {
    const t = createFakeTarget({ limiterDown: true });
    const r = await handleSubmitMistakeReport(t, "k", okR);
    expect(r.status).toBe(429);
    expect(r.body).toEqual({ error: "rate_limited" });
    expect(Number(r.headers?.["Retry-After"])).toBeGreaterThanOrEqual(1);
    expect(t.rows.mistake_reports).toHaveLength(0);
  });

  it("fails closed: a limiter that throws is 429, never 200 or 500", async () => {
    const t = createFakeTarget();
    t.limiter.check = async () => { throw new Error("boom"); };
    const r = await handleSubmitWaitlist(t, "k", okW(0));
    expect(r.status).toBe(429);
    expect(r.headers?.["Retry-After"]).toBeDefined();
    expect(t.rows.waitlist).toHaveLength(0);
  });

  it("a malformed limiter answer (no boolean allowed) is treated as denied", async () => {
    const t = createFakeTarget();
    t.limiter.check = async () => ({ retryAfterSec: 3 }) as never;
    expect((await handleSubmitWaitlist(t, "k", okW(0))).status).toBe(429);
  });

  it("Retry-After is clamped to a positive integer", async () => {
    const t = createFakeTarget();
    t.limiter.check = async () => ({ allowed: false, retryAfterSec: 0 });
    expect((await handleSubmitWaitlist(t, "k", okW(0))).headers?.["Retry-After"]).toBe("1");
    t.limiter.check = async () => ({ allowed: false, retryAfterSec: 2.4 });
    expect((await handleSubmitWaitlist(t, "k", okW(0))).headers?.["Retry-After"]).toBe("3");
  });
});
