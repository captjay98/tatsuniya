// PACK 4.2. Requirements PACK-R5.3, PACK-R5.4, PACK-R5.5, PACK-R5.6. Property PACK-P10.
// The reducer is pure; a fake network answers each send effect and a fake clock is the `now` of every event.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { emptyOutbox, loadOutbox, outboxStep, TOO_MANY_HOLD_MS, type OutboxEvent, type OutboxState, type OutboxEffect } from "../../src/lib/outbox";

type Answer = "ok" | "tooMany" | "rejected" | "networkError";
type Op = { op: "submit" } | { op: "online" } | { op: "tick" };

const ops = fc.array(fc.record({
  op: fc.constantFrom<Op["op"]>("submit", "submit", "online", "tick"),
  dt: fc.integer({ min: 0, max: 120_000 }),
  answer: fc.constantFrom<Answer>("ok", "tooMany", "rejected", "networkError", "networkError"),
}), { minLength: 1, maxLength: 60 });

interface Trace {
  submitted: string[];
  removedBy: Map<string, Answer>;
  okCount: Map<string, number>;
  sends: Array<{ note: string; at: number }>;
  tooManyAt: number[];
  final: OutboxState;
}

function run(script: Array<{ op: Op["op"]; dt: number; answer: Answer }>): Trace {
  let state = emptyOutbox();
  let now = 1_000_000;
  const t: Trace = { submitted: [], removedBy: new Map(), okCount: new Map(), sends: [], tooManyAt: [], final: state };
  const apply = (ev: OutboxEvent, answer?: Answer): void => {
    const before = state.entries.map((e) => e.note);
    const r = outboxStep(state, ev);
    state = r.state;
    const after = new Set(state.entries.map((e) => e.note));
    for (const n of before) if (!after.has(n) && !t.removedBy.has(n)) t.removedBy.set(n, ev.type === "ok" ? "ok" : "rejected");
    for (const n of before) if (!after.has(n) && ev.type !== "ok" && ev.type !== "rejected") t.removedBy.set(n, "networkError"); // would be a loss
    const effects: OutboxEffect[] = r.effects;
    for (const e of effects) {
      t.sends.push({ note: e.report.note, at: now });
      // the fake network answers the send straight away
      const a = answer ?? "networkError";
      if (a === "ok") t.okCount.set(e.report.note, (t.okCount.get(e.report.note) ?? 0) + 1);
      if (a === "tooMany") t.tooManyAt.push(now);
      apply({ type: a, now }, answer);
    }
  };
  let i = 0;
  for (const s of script) {
    now += s.dt;
    if (s.op === "submit") {
      const note = `n${i++}`;
      t.submitted.push(note);
      apply({ type: "submit", now, report: { tale: "auta-dodo", beat: 1, sourcePage: "p", type: "spelling", note } }, s.answer);
    } else apply({ type: s.op, now }, s.answer);
  }
  t.final = state;
  return t;
}

describe("PACK-P10: the outbox is at-most-once and never loses a report", () => {
  it("an entry is removed only after ok or rejected; tooMany and networkError keep it", () => {
    fc.assert(fc.property(ops, (script) => {
      const t = run(script);
      for (const [note, how] of t.removedBy) expect(["ok", "rejected"]).toContain(how === "networkError" ? `LOST ${note}` : how);
      const kept = new Set(t.final.entries.map((e) => e.note));
      for (const n of t.submitted) expect(kept.has(n) || t.removedBy.has(n)).toBe(true);
    }), { numRuns: 300 });
  });

  it("a successful send happens at most once per entry", () => {
    fc.assert(fc.property(ops, (script) => {
      const t = run(script);
      for (const c of t.okCount.values()) expect(c).toBeLessThanOrEqual(1);
      for (const [note, c] of t.okCount) if (c === 1) expect(t.final.entries.some((e) => e.note === note)).toBe(false);
    }), { numRuns: 300 });
  });

  it("after a 429 no send happens for at least 60 s", () => {
    fc.assert(fc.property(ops, (script) => {
      const t = run(script);
      for (const at of t.tooManyAt) for (const s of t.sends) if (s.at > at) expect(s.at - at).toBeGreaterThanOrEqual(TOO_MANY_HOLD_MS);
    }), { numRuns: 300 });
  });
});

describe("outbox reducer: the named cases", () => {
  const report = { tale: "auta-dodo", beat: 2, sourcePage: "EN p. 408", type: "audio" as const, note: "hiss" };
  it("an event that answers nothing in flight is ignored (no report is removed by a stray ok)", () => {
    const s1 = outboxStep(emptyOutbox(), { type: "submit", now: 0, report }).state;
    const s2 = outboxStep(s1, { type: "networkError", now: 1 }).state;
    expect(s2.entries).toHaveLength(1);
    expect(outboxStep(s2, { type: "ok", now: 2 }).state.entries).toHaveLength(1);
  });
  it("submit stores the entry with ts and sends exactly the five fields", () => {
    const r = outboxStep(emptyOutbox(), { type: "submit", now: Date.parse("2026-11-24T10:00:00Z"), report });
    expect(r.state.entries[0]?.ts).toBe("2026-11-24T10:00:00.000Z");
    expect(r.effects).toHaveLength(1);
    expect(Object.keys(r.effects[0]!.report).sort()).toEqual(["beat", "note", "sourcePage", "tale", "type"]);
  });
  it("429 holds the entry and the status says 'Try again later'; online before 60 s does not send, after 60 s does", () => {
    let st = outboxStep(emptyOutbox(), { type: "submit", now: 0, report }).state;
    st = outboxStep(st, { type: "tooMany", now: 1000 }).state;
    expect(st.status).toBe("tooMany");
    expect(st.message).toBe("Try again later");
    expect(outboxStep(st, { type: "online", now: 30_000 }).effects).toEqual([]);
    expect(outboxStep(st, { type: "online", now: 1000 + TOO_MANY_HOLD_MS }).effects).toHaveLength(1);
  });
  it("400 drops the entry and says it was not accepted; a network error keeps it with the saved line", () => {
    let st = outboxStep(emptyOutbox(), { type: "submit", now: 0, report }).state;
    const kept = outboxStep(st, { type: "networkError", now: 5 }).state;
    expect(kept.message).toBe("Saved on this device; it will be sent when you are back online");
    expect(kept.entries[0]?.attempts).toBe(1);
    st = outboxStep(st, { type: "rejected", now: 5 }).state;
    expect(st.entries).toHaveLength(0);
    expect(st.message).toBe("The report was not accepted");
  });
  it("online sends a waiting entry once and only one at a time", () => {
    let st = outboxStep(emptyOutbox(), { type: "submit", now: 0, report }).state;
    st = outboxStep(st, { type: "networkError", now: 1 }).state;
    st = outboxStep(st, { type: "submit", now: 2, report: { ...report, note: "second" } }).state;
    const first = outboxStep(st, { type: "networkError", now: 3 }).state;
    const r = outboxStep(first, { type: "online", now: 4 });
    expect(r.effects).toHaveLength(1);
    expect(outboxStep(r.state, { type: "online", now: 5 }).effects).toEqual([]);
  });
  it("loadOutbox drops a malformed record (LIB-R4.3)", () => {
    const s = loadOutbox([{ ...report, ts: "2026-11-24T10:00:00.000Z" }, { nope: 1 }, null]);
    expect(s.entries).toHaveLength(1);
  });
});
