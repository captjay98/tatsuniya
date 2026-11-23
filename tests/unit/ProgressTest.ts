// LIB 2.2 (unit half). Requirements LIB-R2.1, LIB-R2.3, LIB-R2.4. Property LIB-P6.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { createStorage } from "../../src/lib/storage";
import { continueCandidate } from "../../src/lib/library";
import { recordProgress, resumePoint } from "../../src/lib/progress";
import { memoryKV, brokenKV } from "../helpers/memory-kv";

const T0 = new Date("2026-11-23T20:00:00.000Z");
const at = (s: number) => new Date(T0.getTime() + s * 1000);

describe("recordProgress", () => {
  it("stores the beat, the mode and the stones, and sets lastTaleId", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "auta-dodo", { beatIdx: 3, frightMode: "fulldark", stonesThrown: 2, beatCount: 9 }, T0);
    const got = await s.get("progress");
    expect(got.ok && got.value).toEqual({
      lastTaleId: "auta-dodo",
      tales: { "auta-dodo": { beatIdx: 3, frightMode: "fulldark", stonesThrown: 2, completed: false, updatedAt: T0.toISOString() } },
    });
  });

  it("a mode change keeps the beat; a beat move keeps the mode and the stones", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: 4, stonesThrown: 1, beatCount: 9 }, at(0));
    await recordProgress(s, "a", { frightMode: "gentle" }, at(1));
    await recordProgress(s, "a", { beatIdx: 5, beatCount: 9 }, at(2));
    const e = (await s.get("progress")) as { ok: true; value: { tales: Record<string, unknown> } };
    expect(e.value.tales["a"]).toMatchObject({ beatIdx: 5, frightMode: "gentle", stonesThrown: 1, completed: false });
  });

  it("reaching the final beat marks the tale completed and Continue stops offering it (LIB-R2.3)", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: 8, beatCount: 9 }, at(0));
    const got = await s.get("progress");
    expect(got.ok && got.value.tales["a"]?.completed).toBe(true);
    expect(got.ok && continueCandidate(got.value)).toBeNull();
  });

  it("an ended event marks it completed whatever the beat", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { completed: true }, at(0));
    const got = await s.get("progress");
    expect(got.ok && got.value.tales["a"]?.completed).toBe(true);
  });

  it("going back from the final beat makes the tale unfinished again", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: 8, beatCount: 9 }, at(0));
    await recordProgress(s, "a", { beatIdx: 2, beatCount: 9 }, at(1));
    const got = await s.get("progress");
    expect(got.ok && got.value.tales["a"]?.completed).toBe(false);
  });

  it("ignores values outside the schema and never stores a stone count above 7", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: -1, stonesThrown: 9, frightMode: "loud" as never }, at(0));
    const got = await s.get("progress");
    expect(got.ok && got.value.tales["a"]).toMatchObject({ beatIdx: 0, frightMode: "night", completed: false });
    expect(got.ok && got.value.tales["a"]?.stonesThrown).toBeUndefined();
  });

  it("never throws and reports failure when both backends are broken (LIB-R2.4)", async () => {
    const s = createStorage({ backends: [brokenKV(), brokenKV()] });
    const r = await recordProgress(s, "a", { beatIdx: 1 }, T0);
    expect(r.ok).toBe(false);
    expect(await resumePoint(s, "a")).toBeNull();
  });

  it("overlapping events all land: the last write for each field wins", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await Promise.all([
      recordProgress(s, "a", { beatIdx: 2, beatCount: 9 }, at(0)),
      recordProgress(s, "a", { frightMode: "nightmare" }, at(1)),
      recordProgress(s, "a", { stonesThrown: 3 }, at(2)),
    ]);
    const got = await s.get("progress");
    expect(got.ok && got.value.tales["a"]).toMatchObject({ beatIdx: 2, frightMode: "nightmare", stonesThrown: 3 });
  });

  it("LIB-P6: after any sequence of events the stored record equals the model", async () => {
    const ev = fc.oneof(
      fc.record({ k: fc.constant("beat" as const), v: fc.integer({ min: 0, max: 8 }) }),
      fc.record({ k: fc.constant("mode" as const), v: fc.constantFrom("gentle", "night", "fulldark", "nightmare") }),
      fc.record({ k: fc.constant("stone" as const), v: fc.integer({ min: 0, max: 7 }) }),
    );
    await fc.assert(fc.asyncProperty(fc.array(ev, { minLength: 1, maxLength: 25 }), async (events) => {
      const s = createStorage({ backends: [memoryKV()] });
      const model = { beatIdx: 0, frightMode: "night", stonesThrown: undefined as number | undefined };
      let i = 0;
      for (const e of events) {
        if (e.k === "beat") { model.beatIdx = e.v; await recordProgress(s, "t", { beatIdx: e.v, beatCount: 9 }, at(i++)); }
        else if (e.k === "mode") { model.frightMode = e.v; await recordProgress(s, "t", { frightMode: e.v }, at(i++)); }
        else { model.stonesThrown = e.v; await recordProgress(s, "t", { stonesThrown: e.v }, at(i++)); }
        const got = await s.get("progress");
        const rec = got.ok ? got.value.tales["t"] : undefined;
        expect(rec?.beatIdx).toBe(model.beatIdx);
        expect(rec?.frightMode).toBe(model.frightMode);
        expect(rec?.stonesThrown).toBe(model.stonesThrown);
        expect(rec?.completed).toBe(model.beatIdx >= 8 && events.slice(0, i).some((x) => x.k === "beat") ? true : false);
      }
    }), { numRuns: 60 });
  });
});

describe("resumePoint", () => {
  it("returns the stored beat and stones for an unfinished tale", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: 4, stonesThrown: 2, beatCount: 9 }, T0);
    expect(await resumePoint(s, "a")).toEqual({ beatIdx: 4, stonesThrown: 2 });
  });
  it("a completed tale starts from the first beat, with no stone count", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await recordProgress(s, "a", { beatIdx: 8, stonesThrown: 5, beatCount: 9 }, T0);
    expect(await resumePoint(s, "a")).toEqual({ beatIdx: 0 });
  });
  it("is null for an unknown tale", async () => {
    expect(await resumePoint(createStorage({ backends: [memoryKV()] }), "nope")).toBeNull();
  });
});
