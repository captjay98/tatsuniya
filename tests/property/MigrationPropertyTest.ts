// LIB 1.2. Requirement LIB-R4.2. Property LIB-P11 (one-way, complete, a second run changes nothing).
import { describe, expect, it, vi } from "vitest";
import fc from "fast-check";
import { createStorage, STORE_KEYS } from "../../src/lib/storage";
import { migrateMock, MOCK_WORDS_KEY, MOCK_BOOKMARKS_KEY } from "../../src/lib/migrate-mock";
import { brokenKV, memoryKV } from "../helpers/memory-kv";

const mockWord = fc.record({ term: fc.string({ minLength: 1 }), gloss: fc.string(), beat: fc.integer({ min: 1, max: 60 }) });
const TALE = "auta-dodo";

function setup(words: unknown, bookmarks: unknown) {
  const legacy = memoryKV({ [MOCK_WORDS_KEY]: JSON.stringify(words), [MOCK_BOOKMARKS_KEY]: JSON.stringify(bookmarks) });
  const store = memoryKV();
  return { legacy, store, storage: createStorage({ backends: [store] }) };
}

describe("LIB-P11: mock-key migration", () => {
  it("produces the equal v2 records, deletes both old keys, and a second run changes nothing", async () => {
    await fc.assert(fc.asyncProperty(fc.array(mockWord), fc.array(fc.integer({ min: 1, max: 60 })), async (words, beats) => {
      const { legacy, store, storage } = setup(words, beats);
      const r = await migrateMock({ storage, legacy, taleId: TALE });
      expect(r.ok).toBe(true);

      const seenW = new Set<string>();
      const expectWords = words.flatMap((x) => {
        const k = `${x.term}\u0000${x.beat}`;
        if (seenW.has(k)) return [];
        seenW.add(k);
        return [{ w: x.term, pos: "", gloss: x.gloss, diff1913: "", taleId: TALE, beat: x.beat, sourcePage: "" }];
      });
      const expectBms = [...new Set(beats)].map((n) => ({ key: `${TALE}#${n}`, taleId: TALE, beat: n, ha: "", en: "", sourcePage: "" }));
      expect(await storage.get("savedWords")).toEqual({ ok: true, value: expectWords });
      expect(await storage.get("bookmarks")).toEqual({ ok: true, value: expectBms });
      expect(legacy.data.has(MOCK_WORDS_KEY)).toBe(false);
      expect(legacy.data.has(MOCK_BOOKMARKS_KEY)).toBe(false);

      const before = JSON.stringify([...store.data]);
      await migrateMock({ storage, legacy, taleId: TALE });
      expect(JSON.stringify([...store.data])).toBe(before);
    }));
  });

  it("fills bookmark text from the resolver and never invents a source page when there is none", async () => {
    const { legacy, storage } = setup([], [2, 3]);
    await migrateMock({ storage, legacy, taleId: TALE, resolveBeat: (n) => (n === 2 ? { ha: "ha2", en: "en2", sourcePage: "HA p. 151" } : undefined) });
    expect(await storage.get("bookmarks")).toEqual({ ok: true, value: [
      { key: "auta-dodo#2", taleId: TALE, beat: 2, ha: "ha2", en: "en2", sourcePage: "HA p. 151" },
      { key: "auta-dodo#3", taleId: TALE, beat: 3, ha: "", en: "", sourcePage: "" },
    ] });
  });

  it("keeps records already in v2 and drops malformed mock entries", async () => {
    const existing = { w: "dodo", pos: "noun", gloss: "ogre", diff1913: "", taleId: "gizo-greedy-birds", beat: 1, sourcePage: "p. 1" };
    const { legacy, store, storage } = setup([{ term: "ok", gloss: "g", beat: 4 }, { term: 5 }, null, { term: "x", gloss: "g", beat: 1.5 }], [4, "x", -1, 2.5]);
    store.data.set(STORE_KEYS.savedWords, JSON.stringify([existing]));
    await migrateMock({ storage, legacy, taleId: TALE });
    const w = await storage.get("savedWords");
    expect(w.ok && w.value.map((x) => x.w)).toEqual(["dodo", "ok"]);
    const b = await storage.get("bookmarks");
    expect(b.ok && b.value.map((x) => x.key)).toEqual(["auta-dodo#4"]);
  });

  it("deletes an unparsable old key (nothing to migrate) and does nothing when there are no old keys", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const legacy = memoryKV({ [MOCK_WORDS_KEY]: "{broken" });
    const store = memoryKV();
    const storage = createStorage({ backends: [store] });
    expect((await migrateMock({ storage, legacy, taleId: TALE })).ok).toBe(true);
    expect(legacy.data.size).toBe(0);
    expect(store.data.size).toBe(0);
    vi.restoreAllMocks();
  });

  it("keeps the old keys when the v2 write fails, so nothing is lost", async () => {
    const legacy = memoryKV({ [MOCK_WORDS_KEY]: JSON.stringify([{ term: "a", gloss: "b", beat: 1 }]) });
    const storage = createStorage({ backends: [brokenKV()] });
    expect((await migrateMock({ storage, legacy, taleId: TALE })).ok).toBe(false);
    expect(legacy.data.has(MOCK_WORDS_KEY)).toBe(true);
  });
});
