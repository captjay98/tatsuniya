// LIB 1.5. Requirements LIB-R3.1, LIB-R3.2, LIB-R3.3, LIB-R3.5. Properties LIB-P8 (idempotent save), LIB-P10 (survives).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { addWord, bookmarkBeat, savedCountLabel, saveWord, toggleBookmark } from "../../src/lib/workbench";
import { createStorage } from "../../src/lib/storage";
import { memoryKV } from "../helpers/memory-kv";

const word = { w: "dodo", pos: "noun", gloss: "ogre", diff1913: "1914 'Wanni Dodo'", taleId: "auta-dodo", beat: 3, sourcePage: "HA p. 151" };
const bm = { taleId: "auta-dodo", beat: 3, ha: "ha", en: "en", sourcePage: "HA p. 151" };

describe("addWord", () => {
  it("adds once and ignores a duplicate of the same word, tale and beat", () => {
    const a = addWord([], word);
    expect(a).toEqual({ words: [word], added: true });
    const b = addWord(a.words, { ...word, gloss: "changed" });
    expect(b.added).toBe(false);
    expect(b.words).toEqual([word]);
  });

  it("keeps the same word on another beat or tale", () => {
    const r = addWord(addWord([], word).words, { ...word, beat: 4 });
    expect(r.words).toHaveLength(2);
    expect(addWord(r.words, { ...word, taleId: "other" }).words).toHaveLength(3);
  });

  it("rejects a word that fails the schema and leaves the list alone", () => {
    const r = addWord([word], { ...word, beat: -1 });
    expect(r).toEqual({ words: [word], added: false });
  });

  it("is idempotent for any sequence of saves, and the badge equals the count (LIB-P8)", () => {
    fc.assert(fc.property(fc.array(fc.record({ w: fc.constantFrom("a", "b", "c"), beat: fc.integer({ min: 1, max: 3 }), taleId: fc.constantFrom("t1", "t2") })), (picks) => {
      let list: ReturnType<typeof addWord>["words"] = [];
      for (const p of picks) list = addWord(list, { ...word, ...p }).words;
      const keys = new Set(picks.map((p) => `${p.taleId}|${p.w}|${p.beat}`));
      expect(list).toHaveLength(keys.size);
      const again = picks.reduce((l, p) => addWord(l, { ...word, ...p }).words, list);
      expect(again).toEqual(list);
      expect(savedCountLabel(list)).toBe(`(${keys.size})`);
    }));
  });
});

describe("toggleBookmark", () => {
  it("stores the record with key <taleId>#<beat>, then removes it on the second press", () => {
    const on = toggleBookmark([], bm);
    expect(on.on).toBe(true);
    expect(on.bookmarks).toEqual([{ key: "auta-dodo#3", ...bm }]);
    const off = toggleBookmark(on.bookmarks, bm);
    expect(off).toEqual({ bookmarks: [], on: false });
  });

  it("ignores a key supplied by the caller and leaves other bookmarks alone", () => {
    const first = toggleBookmark([], bm).bookmarks;
    const r = toggleBookmark(first, { ...bm, beat: 5, key: "bogus" } as typeof bm);
    expect(r.bookmarks.map((b) => b.key)).toEqual(["auta-dodo#3", "auta-dodo#5"]);
  });

  it("rejects an invalid bookmark", () => {
    expect(toggleBookmark([], { ...bm, beat: 1.5 })).toEqual({ bookmarks: [], on: false });
  });
});

describe("saved items survive (LIB-P10)", () => {
  it("saveWord and bookmarkBeat persist through storage, across tales and a fresh storage object", async () => {
    const kv = memoryKV();
    const s1 = createStorage({ backends: [kv] });
    expect(await saveWord(s1, word)).toEqual({ ok: true, value: { added: true, count: 1, label: "(1)" } });
    expect(await saveWord(s1, word)).toEqual({ ok: true, value: { added: false, count: 1, label: "(1)" } });
    expect(await saveWord(s1, { ...word, taleId: "gizo-greedy-birds" })).toEqual({ ok: true, value: { added: true, count: 2, label: "(2)" } });
    expect(await bookmarkBeat(s1, bm)).toEqual({ ok: true, value: { on: true } });

    const s2 = createStorage({ backends: [kv] }); // a reload
    const w = await s2.get("savedWords");
    expect(w.ok && w.value.map((x) => x.taleId)).toEqual(["auta-dodo", "gizo-greedy-birds"]);
    expect((await bookmarkBeat(s2, bm))).toEqual({ ok: true, value: { on: false } });
  });

  it("reports an error and does not throw when storage is unavailable", async () => {
    const r = await saveWord(createStorage({ backends: [] }), word);
    expect(r.ok).toBe(false);
  });
});
