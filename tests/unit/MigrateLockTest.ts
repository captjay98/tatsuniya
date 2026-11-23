// Review SF-5: migrateMock goes through the storage lock, so a word saved meanwhile is kept.
import { describe, expect, it } from "vitest";
import { createStorage, type KV } from "../../src/lib/storage";
import { migrateMock, MOCK_WORDS_KEY } from "../../src/lib/migrate-mock";
import { saveWord } from "../../src/lib/workbench";

const slowKV = (): KV & { map: Map<string, string> } => {
  const map = new Map<string, string>();
  const tick = () => new Promise<void>((r) => setTimeout(r, 2));
  return {
    map,
    async get(k) { await tick(); return map.get(k); },
    async set(k, v) { await tick(); map.set(k, v); },
    async remove(k) { await tick(); map.delete(k); },
  };
};

describe("migrateMock under overlap", () => {
  it("keeps a word saved while the migration runs", async () => {
    const kv = slowKV();
    const storage = createStorage({ backends: [kv] });
    const legacy = slowKV();
    legacy.map.set(MOCK_WORDS_KEY, JSON.stringify([{ term: "dodo", gloss: "ogre", beat: 2 }]));
    const w = { w: "auta", pos: "n", gloss: "g", diff1913: "", taleId: "auta-dodo", beat: 1, sourcePage: "p. 1" };
    const [m] = await Promise.all([migrateMock({ storage, legacy }), saveWord(storage, w), saveWord(storage, { ...w, w: "iyaka", beat: 3 })]);
    expect(m.ok).toBe(true);
    const got = await storage.get("savedWords");
    expect(got.ok && got.value.map((x) => x.w).sort()).toEqual(["auta", "dodo", "iyaka"]);
  });
});
