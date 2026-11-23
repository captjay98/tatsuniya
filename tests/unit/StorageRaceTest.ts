// LIB 1.1 follow-up: S-C (overlapping saves lose a word) and S-B (a stale copy in a later backend comes back).
import { describe, expect, it } from "vitest";
import { createStorage, STORE_KEYS, type KV } from "../../src/lib/storage";
import { saveWord, bookmarkBeat } from "../../src/lib/workbench";
import { memoryKV, brokenKV } from "../helpers/memory-kv";

/** A backend that yields to the event loop on every call, so overlapping read-modify-write cycles interleave. */
function slowKV(): ReturnType<typeof memoryKV> {
  const base = memoryKV();
  const tick = () => new Promise<void>((r) => setTimeout(r, 1));
  return {
    data: base.data,
    async get(k) { await tick(); return base.get(k); },
    async set(k, v) { await tick(); return base.set(k, v); },
    async remove(k) { await tick(); return base.remove(k); },
  };
}

const word = (w: string) => ({ w, pos: "n", gloss: "g", diff1913: "", taleId: "auta-dodo", beat: 1, sourcePage: "p. 1" });

describe("overlapping saves (S-C)", () => {
  it("keeps every word when many saves start at once", async () => {
    const s = createStorage({ backends: [slowKV()] });
    const words = Array.from({ length: 12 }, (_, i) => `w${i}`);
    await Promise.all(words.map((w) => saveWord(s, word(w))));
    const got = await s.get("savedWords");
    expect(got.ok && got.value.map((x) => x.w).sort()).toEqual([...words].sort());
  });

  it("keeps every bookmark when toggles overlap", async () => {
    const s = createStorage({ backends: [slowKV()] });
    await Promise.all([1, 2, 3, 4, 5].map((beat) => bookmarkBeat(s, { taleId: "auta-dodo", beat, ha: "h", en: "e", sourcePage: "p" })));
    const got = await s.get("bookmarks");
    expect(got.ok && got.value.length).toBe(5);
  });

  it("serialises two storages made over the same backend", async () => {
    const kv = slowKV();
    const a = createStorage({ backends: [kv] });
    const b = createStorage({ backends: [kv] });
    await Promise.all([saveWord(a, word("one")), saveWord(b, word("two"))]);
    const got = await a.get("savedWords");
    expect(got.ok && got.value.length).toBe(2);
  });

  it("a failed update does not block the next one", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    await s.update("savedWords", () => { throw new Error("boom"); }).catch(() => undefined);
    const r = await saveWord(s, word("after"));
    expect(r.ok).toBe(true);
  });
});

describe("stale later backend (S-B)", () => {
  it("a write to the first backend removes the older copy from the later one", async () => {
    const first = memoryKV(), later = memoryKV({ [STORE_KEYS.savedWords]: JSON.stringify([word("old")]) });
    const s = createStorage({ backends: [first, later] });
    expect((await s.put("savedWords", [word("new")])).ok).toBe(true);
    expect(later.data.has(STORE_KEYS.savedWords)).toBe(false);
  });

  it("does not bring the old copy back when the first backend later stops answering", async () => {
    const first = memoryKV();
    let up = true;
    const flaky: KV = {
      get: (k) => (up ? first.get(k) : brokenKV().get(k)),
      set: (k, v) => first.set(k, v),
      remove: (k) => first.remove(k),
    };
    const later = memoryKV({ [STORE_KEYS.savedWords]: JSON.stringify([word("old")]) });
    const s = createStorage({ backends: [flaky, later] });
    await s.put("savedWords", [word("new")]);
    up = false;
    const got = await s.get("savedWords");
    expect(got.ok && got.value.map((x) => x.w)).not.toContain("old");
  });

  it("a later backend that will not clear does not fail the write", async () => {
    const later: KV = { get: async () => "[]", set: async () => undefined, remove: async () => { throw new Error("locked"); } };
    const s = createStorage({ backends: [memoryKV(), later] });
    expect((await s.put("savedWords", [word("new")])).ok).toBe(true);
  });
});
