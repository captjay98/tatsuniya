// LIB 1.1. Requirements LIB-R2.4, LIB-R2.5, LIB-R4.1, LIB-R4.3. Properties LIB-P6, LIB-P7.
import { describe, expect, it, vi } from "vitest";
import { createStorage, STORE_KEYS } from "../../src/lib/storage";
import { brokenKV, memoryKV } from "../helpers/memory-kv";

const word = { w: "dodo", pos: "noun", gloss: "ogre", diff1913: "", taleId: "auta-dodo", beat: 3, sourcePage: "HA p. 151" };
const progress = { lastTaleId: "auta-dodo", tales: { "auta-dodo": { beatIdx: 2, frightMode: "night", completed: false, updatedAt: "2026-11-23T10:00:00.000Z" } } } as const;

describe("storage", () => {
  it("names exactly the four v2 stores", () => {
    expect(STORE_KEYS).toEqual({
      progress: "tatsuniya.progress.v2",
      savedWords: "tatsuniya.savedWords.v2",
      bookmarks: "tatsuniya.bookmarks.v2",
      reports: "tatsuniya.reports.v2",
    });
  });

  it("returns the declared defaults when nothing is stored", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    expect(await s.get("progress")).toEqual({ ok: true, value: { lastTaleId: null, tales: {} } });
    expect(await s.get("savedWords")).toEqual({ ok: true, value: [] });
  });

  it("round-trips a record", async () => {
    const s = createStorage({ backends: [memoryKV()] });
    expect((await s.put("savedWords", [word])).ok).toBe(true);
    expect(await s.get("savedWords")).toEqual({ ok: true, value: [word] });
    expect((await s.put("progress", progress)).ok).toBe(true);
    expect(await s.get("progress")).toEqual({ ok: true, value: progress });
  });

  it("refuses to write a record that fails its schema", async () => {
    const kv = memoryKV();
    const s = createStorage({ backends: [kv] });
    const r = await s.put("savedWords", [{ ...word, beat: "x" }] as never);
    expect(r.ok).toBe(false);
    expect(kv.data.size).toBe(0);
  });

  it("drops a corrupt record and keeps the rest, with a warning that carries no reader text", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const kv = memoryKV({ [STORE_KEYS.savedWords]: JSON.stringify([word, { ...word, beat: 1.5, gloss: "SECRET READER TEXT" }, 7]) });
    const s = createStorage({ backends: [kv] });
    expect(await s.get("savedWords")).toEqual({ ok: true, value: [word] });
    expect(warn).toHaveBeenCalled();
    expect(JSON.stringify(warn.mock.calls)).not.toContain("SECRET READER TEXT");
    warn.mockRestore();
  });

  it("drops one bad tale entry from progress and keeps the others", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const raw = { lastTaleId: "auta-dodo", tales: { ...progress.tales, bad: { beatIdx: -1, frightMode: "x", completed: "no", updatedAt: "no" } } };
    const s = createStorage({ backends: [memoryKV({ [STORE_KEYS.progress]: JSON.stringify(raw) })] });
    expect(await s.get("progress")).toEqual({ ok: true, value: progress });
    vi.restoreAllMocks();
  });

  it("treats unparsable JSON as the default", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const s = createStorage({ backends: [memoryKV({ [STORE_KEYS.bookmarks]: "{not json" })] });
    expect(await s.get("bookmarks")).toEqual({ ok: true, value: [] });
    vi.restoreAllMocks();
  });

  it("falls back to the second backend when the first is unavailable, and never throws", async () => {
    const local = memoryKV();
    const s = createStorage({ backends: [brokenKV(), local] });
    expect((await s.put("savedWords", [word])).ok).toBe(true);
    expect(local.data.has(STORE_KEYS.savedWords)).toBe(true);
    expect(await s.get("savedWords")).toEqual({ ok: true, value: [word] });
  });

  it("reports failure, without throwing, when every backend is unavailable (no resume, reading continues)", async () => {
    const s = createStorage({ backends: [brokenKV(), brokenKV()] });
    expect((await s.get("progress")).ok).toBe(false);
    expect((await s.put("progress", progress)).ok).toBe(false);
    expect((await s.clear()).ok).toBe(false);
  });

  it("reports failure when there is no backend at all", async () => {
    const s = createStorage({ backends: [] });
    expect((await s.get("progress")).ok).toBe(false);
  });

  it("clear removes the four stores from every backend and leaves other keys", async () => {
    const a = memoryKV(), b = memoryKV({ other: "keep" });
    const s = createStorage({ backends: [a, b] });
    await a.set(STORE_KEYS.savedWords, "[]");
    await b.set(STORE_KEYS.progress, "{}");
    expect((await s.clear()).ok).toBe(true);
    expect(a.data.size).toBe(0);
    expect([...b.data.keys()]).toEqual(["other"]);
  });
});
