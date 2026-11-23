// LIB 2.3. Requirement LIB-R4.4. Property LIB-P12: after "Clear my data" the stores and all pack caches are empty.
import { describe, expect, it } from "vitest";
import { createStorage, STORE_KEYS, SETTINGS_KEY } from "../../src/lib/storage";
import { clearMyData, LEGACY_KEYS, PACK_CACHE_PREFIX, type CacheStorageLike } from "../../src/lib/clear-data";
import { saveWord } from "../../src/lib/workbench";
import { recordProgress } from "../../src/lib/progress";
import { memoryKV, brokenKV } from "../helpers/memory-kv";

function fakeCaches(names: string[]): CacheStorageLike & { names: Set<string> } {
  const set = new Set(names);
  return { names: set, async keys() { return [...set]; }, async delete(n) { return set.delete(n); } };
}
function fakeLocal(seed: Record<string, string>) {
  const m = new Map(Object.entries(seed));
  return { m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k), key: (i: number) => [...m.keys()][i] ?? null, get length() { return m.size; } };
}

describe("clearMyData", () => {
  it("empties the four stores and the settings record in every backend", async () => {
    const a = memoryKV(), b = memoryKV();
    const s = createStorage({ backends: [a, b] });
    await saveWord(s, { w: "x", pos: "n", gloss: "g", diff1913: "", taleId: "auta-dodo", beat: 1, sourcePage: "p" });
    await recordProgress(s, "auta-dodo", { beatIdx: 2 }, new Date());
    await s.put("settings", { familyMode: true, filter: "Dusk" });
    b.data.set(STORE_KEYS.bookmarks, "[]"); // a stray copy in the second backend
    const r = await clearMyData({ storage: s, caches: fakeCaches([]), local: fakeLocal({}) });
    expect(r.ok).toBe(true);
    for (const k of [...Object.values(STORE_KEYS), SETTINGS_KEY]) { expect(a.data.has(k)).toBe(false); expect(b.data.has(k)).toBe(false); }
  });

  it("deletes every pack cache and leaves caches that are not packs", async () => {
    const caches = fakeCaches([`${PACK_CACHE_PREFIX}auta-dodo`, `${PACK_CACHE_PREFIX}lion-leopard`, "tatsuniya-shell-v1", "other-site"]);
    await clearMyData({ storage: createStorage({ backends: [memoryKV()] }), caches, local: fakeLocal({}) });
    expect([...caches.names].filter((n) => n.startsWith(PACK_CACHE_PREFIX))).toEqual([]);
    expect(caches.names.has("other-site")).toBe(true);
  });

  it("removes the legacy and engine localStorage keys and any other tatsuniya key, keeps foreign keys", async () => {
    const local = fakeLocal({ ...Object.fromEntries(LEGACY_KEYS.map((k) => [k, "1"])), tatsuniya_unknown_future: "1", "other.app": "keep" });
    await clearMyData({ storage: createStorage({ backends: [memoryKV()] }), caches: fakeCaches([]), local });
    expect([...local.m.keys()]).toEqual(["other.app"]);
  });

  it("lists the engine keys section 8 leaves out, so none survives", () => {
    for (const k of ["tatsuniya_first_run_done", "tatsuniya_fright_choice", "tatsuniya_density", "tatsuniya_en_open", "tatsuniya_drag_hint_done", "tatsuniya_motion_words", "tatsuniya_motion_bookmarks"]) {
      expect(LEGACY_KEYS).toContain(k);
    }
  });

  it("reports which part failed but still clears the rest", async () => {
    const caches = fakeCaches([`${PACK_CACHE_PREFIX}x`]);
    const local = fakeLocal({ tatsuniya_density: "1" });
    const r = await clearMyData({ storage: createStorage({ backends: [brokenKV()] }), caches, local });
    expect(r.ok).toBe(false);
    expect(caches.names.size).toBe(0);
    expect(local.m.size).toBe(0);
  });

  it("works where CacheStorage and localStorage do not exist", async () => {
    const r = await clearMyData({ storage: createStorage({ backends: [memoryKV()] }), caches: undefined, local: undefined });
    expect(r.ok).toBe(true);
  });
});
