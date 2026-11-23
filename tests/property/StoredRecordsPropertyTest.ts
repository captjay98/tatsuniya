// LIB 1.1. Property LIB-P7 (only declared data is stored; every stored record validates), LIB-R4.3.
import { describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { createStorage, STORE_KEYS } from "../../src/lib/storage";
import { memoryKV } from "../helpers/memory-kv";

const savedWord = fc.record({
  w: fc.string(), pos: fc.string(), gloss: fc.string(), diff1913: fc.string(),
  taleId: fc.string({ minLength: 1 }), beat: fc.integer({ min: 1, max: 1000 }), sourcePage: fc.string(),
});
const junk = fc.oneof(fc.constant(null), fc.integer(), fc.string(), fc.constant({}), fc.record({ w: fc.integer() }), fc.constant([]));

describe("LIB-P7: stored records", () => {
  it("a read returns exactly the valid records, in order, whatever junk sits between them", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await fc.assert(fc.asyncProperty(fc.array(fc.oneof(savedWord.map((v) => ({ v, ok: true })), junk.map((v) => ({ v, ok: false })))), async (items) => {
      const kv = memoryKV({ [STORE_KEYS.savedWords]: JSON.stringify(items.map((i) => i.v)) });
      const r = await createStorage({ backends: [kv] }).get("savedWords");
      expect(r).toEqual({ ok: true, value: items.filter((i) => i.ok).map((i) => i.v) });
    }));
    vi.restoreAllMocks();
  });

  it("after any writes, every key the layer holds is one of the four v2 stores", async () => {
    await fc.assert(fc.asyncProperty(fc.array(savedWord), async (words) => {
      const kv = memoryKV();
      const s = createStorage({ backends: [kv] });
      await s.put("savedWords", words);
      await s.put("progress", { lastTaleId: null, tales: {} });
      for (const k of kv.data.keys()) expect(Object.values(STORE_KEYS)).toContain(k);
      expect((await s.get("savedWords"))).toEqual({ ok: true, value: words });
    }));
  });
});
