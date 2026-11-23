// LIB 1.1 review fixes B-1, B-2, S-1, N-2, N-3. Requirements LIB-R2.4, LIB-R3.5, LIB-R4.3. Properties LIB-P6, LIB-P7.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { createStorage, STORE_KEYS, type KV, type Bookmark } from "../../src/lib/storage";
import { memoryKV } from "../helpers/memory-kv";

const shuffleKeys = <T extends object>(o: T, order: number[]): T => {
  const keys = Object.keys(o);
  const sorted = keys.map((k, i) => ({ k, r: order[i % Math.max(order.length, 1)] ?? 0, i })).sort((a, b) => a.r - b.r || a.i - b.i);
  return Object.fromEntries(sorted.map(({ k }) => [k, (o as Record<string, unknown>)[k]])) as T;
};

describe("B-1: a valid record is accepted whatever its key order", () => {
  it("progress entries and saved words round-trip when keys are shuffled", async () => {
    await fc.assert(fc.asyncProperty(fc.array(fc.nat(9), { minLength: 1, maxLength: 8 }), async (order) => {
      const s = createStorage({ backends: [memoryKV()] });
      const entry = shuffleKeys({ updatedAt: "2026-11-23T10:00:00.000Z", completed: false, frightMode: "night" as const, beatIdx: 2, stonesThrown: 3 }, order);
      const p = await s.put("progress", { lastTaleId: "auta-dodo", tales: { "auta-dodo": entry } });
      expect(p).toEqual({ ok: true, value: true });
      const w = shuffleKeys({ w: "a", pos: "n", gloss: "g", diff1913: "", taleId: "t", beat: 1, sourcePage: "p" }, order);
      expect(await s.put("savedWords", [w])).toEqual({ ok: true, value: true });
    }));
  });

  it("a record that fails its schema is still refused", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    const r = await s.put("savedWords", [{ w: 1 } as never]);
    expect(r.ok).toBe(false);
  });
});

describe("B-2: a fallback write is not hidden by an older copy", () => {
  it("when the first backend cannot write, the value read back is the new one", async () => {
    const old = JSON.stringify([]);
    const first = memoryKV({ [STORE_KEYS.savedWords]: old });
    const failing: KV = { get: (k) => first.get(k), remove: (k) => first.remove(k), set: async () => { throw new Error("quota"); } };
    const second = memoryKV();
    const s = createStorage({ backends: [failing, second] });
    const word = { w: "a", pos: "n", gloss: "g", diff1913: "", taleId: "t", beat: 1, sourcePage: "p" };
    expect(await s.put("savedWords", [word])).toEqual({ ok: true, value: true });
    expect(await s.get("savedWords")).toEqual({ ok: true, value: [word] });
  });

  it("reports failure when the stale copy cannot be removed", async () => {
    const first = memoryKV({ [STORE_KEYS.savedWords]: "[]" });
    const stuck: KV = { get: (k) => first.get(k), remove: async () => { throw new Error("locked"); }, set: async () => { throw new Error("quota"); } };
    const s = createStorage({ backends: [stuck, memoryKV()] });
    const word = { w: "a", pos: "n", gloss: "g", diff1913: "", taleId: "t", beat: 1, sourcePage: "p" };
    expect((await s.put("savedWords", [word])).ok).toBe(false);
  });
});

describe("S-1: beats start at 1", () => {
  it("beat 0 is refused for saved words and bookmarks", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    expect((await s.put("savedWords", [{ w: "a", pos: "n", gloss: "g", diff1913: "", taleId: "t", beat: 0, sourcePage: "p" }])).ok).toBe(false);
    const b: Bookmark = { key: "t#0", taleId: "t", beat: 0, ha: "", en: "", sourcePage: "p" };
    expect((await s.put("bookmarks", [b])).ok).toBe(false);
  });
});

describe("N-2 and N-3", () => {
  it("a non-ISO date is refused", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    const r = await s.put("progress", { lastTaleId: null, tales: { a: { beatIdx: 0, frightMode: "night", completed: false, updatedAt: "yesterday" } } });
    expect(r.ok).toBe(false);
  });

  it("a stored slug __proto__ does not change the prototype", async () => {
    const entry = { beatIdx: 0, frightMode: "night", completed: false, updatedAt: "2026-11-23T10:00:00.000Z" };
    const kv = memoryKV({ [STORE_KEYS.progress]: `{"lastTaleId":null,"tales":{"__proto__":${JSON.stringify(entry)}}}` });
    const r = await createStorage({ backends: [kv] }).get("progress");
    expect(r.ok).toBe(true);
    if (r.ok) expect(Object.getPrototypeOf(r.value.tales)).toBeNull();
  });
});
