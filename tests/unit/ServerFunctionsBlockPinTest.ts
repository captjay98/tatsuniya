// IFACE 5.2 (IFACE-R5.2; IFACE-P10). The `iface:server-functions` block of docs/interfaces.md (section 6.2) against the handlers
// behind submitWaitlist and submitMistakeReport: one body per documented status, compared with the block. Where the block and the
// code differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 5.2).
import { describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import { handleSubmitMistakeReport, handleSubmitWaitlist } from "../../src/server/handlers";
import { TALE_SLUGS } from "../../src/server/schemas";
import { createFakeTarget } from "../../src/server/target/fake";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("server-functions") ?? "";
const ISSUES = read("docs/spec-issues.md");
const fnSrc = read("src/server/functions.ts");

const waitlist = { email: "reader@example.org", tier: "night-edition" };
const report = { tale: "auta-dodo", beat: 3, sourcePage: "EN p. 409", type: "spelling", note: "a letter" };

describe("iface:server-functions pin: the block itself", () => {
  it("names exactly two POST functions, each with 200, 400, 429 and 500 and the row it writes", () => {
    expect([...block.matchAll(/^POST (\w+)/gm)].map((m) => m[1])).toEqual(["submitWaitlist", "submitMistakeReport"]);
    expect(block).toMatch(/200:\s+\{ ok: true \}/);
    expect(block).toMatch(/400:\s+\{ error: "invalid", fields: \{ \[name\]: string \} \}/);
    expect(block).toMatch(/429:\s+\{ error: "rate_limited" \}\s+header Retry-After: <seconds>/);
    expect(block).toMatch(/500:\s+\{ error: "server" \}/);
    expect(block).toMatch(/row:\s+waitlist\(email, tier, institution, created_at\)/);
    expect(block).toMatch(/row:\s+mistake_reports\(tale, beat, source_page, type, note, created_at\)/);
  });

  it("functions.ts exports both names as POST server functions", () => {
    expect(fnSrc).toMatch(/export const submitWaitlist = createServerFn\(\{ method: "POST" \}\)/);
    expect(fnSrc).toMatch(/export const submitMistakeReport = createServerFn\(\{ method: "POST" \}\)/);
  });
});

describe("iface:server-functions pin: submitWaitlist, one body per status", () => {
  it("200 { ok: true } and a row of the documented columns", async () => {
    const t = createFakeTarget();
    const r = await handleSubmitWaitlist(t, "k", { ...waitlist });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true });
    expect(Object.keys(t.rows.waitlist[0] ?? {}).sort()).toEqual(["created_at", "email", "institution", "tier"]);
    expect(t.rows.waitlist[0]?.institution).toBeNull();
    expect(new Date(String(t.rows.waitlist[0]?.created_at)).toISOString()).toBe(t.rows.waitlist[0]?.created_at);
  });

  it("400 { error: 'invalid', fields } for a bad email, a long email, a bad tier, a missing course-licence institution, an unknown key", async () => {
    const bad: [string, unknown, string][] = [
      ["bad email", { ...waitlist, email: "nope" }, "email"],
      ["email over 254", { ...waitlist, email: "a".repeat(250) + "@x.org" }, "email"],
      ["bad tier", { ...waitlist, tier: "free" }, "tier"],
      ["course-licence without institution", { email: waitlist.email, tier: "course-licence" }, "institution"],
      ["institution over 200", { ...waitlist, institution: "i".repeat(201) }, "institution"],
      ["unknown key", { ...waitlist, extra: 1 }, "extra"],
    ];
    for (const [name, body, field] of bad) {
      const t = createFakeTarget();
      const r = await handleSubmitWaitlist(t, "k", body);
      expect(r.status, name).toBe(400);
      expect(r.body, name).toMatchObject({ error: "invalid" });
      expect(Object.keys((r.body as { fields: Record<string, string> }).fields), name).toContain(field);
      expect(t.rows.waitlist, name).toHaveLength(0);
    }
    const ok = await handleSubmitWaitlist(createFakeTarget(), "k", { email: waitlist.email, tier: "course-licence", institution: "i".repeat(200) });
    expect(ok.status).toBe(200);
  });

  it("429 { error: 'rate_limited' } with a Retry-After in seconds, and the limiter fails closed", async () => {
    const t = createFakeTarget({ limit: 1, windowSec: 42 });
    await handleSubmitWaitlist(t, "k", { ...waitlist });
    const r = await handleSubmitWaitlist(t, "k", { ...waitlist });
    expect(r.status).toBe(429);
    expect(r.body).toEqual({ error: "rate_limited" });
    expect(r.headers).toEqual({ "Retry-After": "42" });
    const down = await handleSubmitWaitlist(createFakeTarget({ limiterDown: true }), "k", { ...waitlist });
    expect(down.status).toBe(429);
    expect(Number(down.headers?.["Retry-After"])).toBeGreaterThan(0);
  });

  it("500 { error: 'server' } when the store fails", async () => {
    const r = await handleSubmitWaitlist(createFakeTarget({ storeFails: true }), "k", { ...waitlist });
    expect(r.status).toBe(500);
    expect(r.body).toEqual({ error: "server" });
  });
});

describe("iface:server-functions pin: submitMistakeReport, one body per status", () => {
  it("200 { ok: true } and a row with source_page, not sourcePage", async () => {
    const t = createFakeTarget();
    const r = await handleSubmitMistakeReport(t, "k", { ...report });
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ ok: true });
    expect(Object.keys(t.rows.mistake_reports[0] ?? {}).sort()).toEqual(["beat", "created_at", "note", "source_page", "tale", "type"]);
  });

  it("400 for an unknown tale, beat 0, a fractional beat, a long sourcePage, a bad type, an empty or long note, an unknown key", async () => {
    const bad: [string, Record<string, unknown>, string][] = [
      ["unknown tale", { ...report, tale: "not-a-tale" }, "tale"],
      ["beat 0", { ...report, beat: 0 }, "beat"],
      ["beat 1.5", { ...report, beat: 1.5 }, "beat"],
      ["sourcePage 61", { ...report, sourcePage: "p".repeat(61) }, "sourcePage"],
      ["bad type", { ...report, type: "other" }, "type"],
      ["empty note", { ...report, note: "" }, "note"],
      ["note 1001", { ...report, note: "n".repeat(1001) }, "note"],
      ["unknown key", { ...report, ua: "x" }, "ua"],
    ];
    for (const [name, body, field] of bad) {
      const t = createFakeTarget();
      const r = await handleSubmitMistakeReport(t, "k", body);
      expect(r.status, name).toBe(400);
      expect(Object.keys((r.body as { fields: Record<string, string> }).fields), name).toContain(field);
      expect(t.rows.mistake_reports, name).toHaveLength(0);
    }
    for (const type of ["spelling", "meaning", "audio", "hotspot", "content"]) {
      expect((await handleSubmitMistakeReport(createFakeTarget(), "k", { ...report, type })).status, type).toBe(200);
    }
    expect((await handleSubmitMistakeReport(createFakeTarget(), "k", { ...report, note: "n".repeat(1000), sourcePage: "p".repeat(60) })).status).toBe(200);
  });

  it("429 with Retry-After and 500 as for the waitlist", async () => {
    const t = createFakeTarget({ limit: 0, windowSec: 30 });
    const r = await handleSubmitMistakeReport(t, "k", { ...report });
    expect(r.status).toBe(429);
    expect(r.headers).toEqual({ "Retry-After": "30" });
    const s = await handleSubmitMistakeReport(createFakeTarget({ storeFails: true }), "k", { ...report });
    expect(s.status).toBe(500);
    expect(s.body).toEqual({ error: "server" });
  });

  it("the tale enum is the ten catalogue slugs (launch and stretch)", () => {
    expect(TALE_SLUGS).toHaveLength(10);
  });

  it("DRIFT SF-1: the block says beat 1..N (N the tale's beat count); the code accepts 1..500 for every tale", async () => {
    expect(block).toMatch(/beat: integer 1\.\.N/);
    expect((await handleSubmitMistakeReport(createFakeTarget(), "k", { ...report, beat: 500 })).status).toBe(200);
    expect((await handleSubmitMistakeReport(createFakeTarget(), "k", { ...report, beat: 501 })).status).toBe(400);
    expect(ISSUES).toMatch(/IFACE 5\.2 DRIFT SF-1/);
  });
});

describe("iface:server-functions pin: rules", () => {
  it("no address, cookie or user agent is stored and no body is logged", async () => {
    const spies = (["log", "info", "warn", "error", "debug"] as const).map((m) => vi.spyOn(console, m).mockImplementation(() => undefined));
    const t = createFakeTarget();
    await handleSubmitWaitlist(t, "203.0.113.9", { ...waitlist });
    await handleSubmitMistakeReport(t, "203.0.113.9", { ...report });
    await handleSubmitWaitlist(t, "203.0.113.9", { email: "bad" });
    const all = JSON.stringify(t.rows);
    expect(all).not.toContain("203.0.113.9");
    for (const s of spies) { expect(s).not.toHaveBeenCalled(); s.mockRestore(); }
  });
});
