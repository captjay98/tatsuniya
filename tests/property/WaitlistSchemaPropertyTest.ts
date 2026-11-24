// JUDGE 2.4. Requirements JUDGE-R3.2, JUDGE-R3.3. Property JUDGE-P9 (client and server accept the same set).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { createFakeTarget } from "../../src/server/target/fake";
import { handleSubmitWaitlist } from "../../src/server/handlers";
import { validateWaitlist, buildWaitlistInput, submitWaitlistForm, type WaitlistSend } from "../../src/lib/pricing/waitlist-form";

const emailish = fc.oneof(
  fc.tuple(fc.stringMatching(/^[a-z0-9]{1,20}$/), fc.stringMatching(/^[a-z0-9]{1,12}$/)).map(([a, b]) => `${a}@${b}.com`),
  fc.string({ maxLength: 30 }),
  fc.constant("a@b"),
  fc.string({ minLength: 250, maxLength: 260 }).map((s) => `${s.replace(/[^a-z]/g, "x")}@example.com`),
);
const tier = fc.constantFrom("night-edition", "course-licence", "other", "");
const institution = fc.option(fc.oneof(fc.string({ maxLength: 20 }), fc.constant("   "), fc.string({ minLength: 195, maxLength: 210 })), { nil: undefined });
const body = fc.record({ email: emailish, tier, institution }, { requiredKeys: ["email", "tier"] });
const loose = fc.oneof(body, fc.anything(), body.map((b) => ({ ...b, extra: 1 })));

describe("JUDGE-P9 client and server accept the same set", () => {
  it("validateWaitlist accepts exactly what the server answers 200 to", async () => {
    await fc.assert(
      fc.asyncProperty(loose, async (input) => {
        const t = createFakeTarget();
        const server = await handleSubmitWaitlist(t, "k", input);
        expect(validateWaitlist(input).ok).toBe(server.status === 200);
      }),
      { numRuns: 300 },
    );
  });

  it("course-licence without an institution, a bad email and an over-long field are refused on both", async () => {
    for (const bad of [
      { email: "a@b.com", tier: "course-licence" },
      { email: "a@b.com", tier: "course-licence", institution: "  " },
      { email: "nope", tier: "night-edition" },
      { email: "a@b.com", tier: "night-edition", institution: "x".repeat(201) },
    ]) {
      const c = validateWaitlist(bad);
      const s = await handleSubmitWaitlist(createFakeTarget(), "k", bad);
      expect(c.ok).toBe(false);
      expect(s.status).toBe(400);
    }
    const c = validateWaitlist({ email: "a@b.com", tier: "course-licence" });
    expect(c.ok === false && Object.keys(c.fields)).toEqual(["institution"]);
  });

  it("buildWaitlistInput drops an empty institution for night-edition and keeps it for course-licence", () => {
    expect(buildWaitlistInput("night-edition", { email: " a@b.com ", institution: "" })).toEqual({ email: "a@b.com", tier: "night-edition" });
    expect(buildWaitlistInput("course-licence", { email: "a@b.com", institution: " Bayero University " })).toEqual({ email: "a@b.com", tier: "course-licence", institution: "Bayero University" });
  });
});

describe("JUDGE-P11 the form keeps what was typed on every failure", () => {
  const input = { email: "a@b.com", tier: "night-edition" as const };
  const run = (send: WaitlistSend, online = true) => submitWaitlistForm(send, input, online);

  it("200 is success", async () => {
    expect((await run(async () => ({ ok: true }))).kind).toBe("success");
  });
  it("a 400 body maps to invalid with the server's field messages", async () => {
    const r = await run(async () => ({ error: "invalid", fields: { email: "bad" } }));
    expect(r).toEqual({ kind: "invalid", fields: { email: "bad" } });
  });
  it("a 429 body or a thrown 429 maps to rate-limited with 'Try again later'", async () => {
    const a = await run(async () => ({ error: "rate_limited" }));
    const b = await run(async () => { throw Object.assign(new Error("x"), { status: 429 }); });
    for (const r of [a, b]) expect(r).toEqual({ kind: "rate-limited" });
  });
  it("offline is detected before sending and after a network failure, and never sends when offline", async () => {
    let called = 0;
    const r = await run(async () => { called++; return { ok: true }; }, false);
    expect(r).toEqual({ kind: "offline" });
    expect(called).toBe(0);
    const r2 = await run(async () => { throw new TypeError("Failed to fetch"); });
    expect(r2).toEqual({ kind: "offline" });
  });
  it("a 500 body or an unknown failure maps to error", async () => {
    expect((await run(async () => ({ error: "server" }))).kind).toBe("error");
    expect((await run(async () => { throw new Error("boom"); })).kind).toBe("error");
  });
  it("never sends an invalid input", async () => {
    let called = 0;
    const r = await submitWaitlistForm(async () => { called++; return { ok: true }; }, { email: "nope", tier: "night-edition" }, true);
    expect(r.kind).toBe("invalid");
    expect(called).toBe(0);
  });
});
