// Review B-1 of marketing 7.1 to 7.4: the shelf reads its two records with no schema library, and agrees with storage.ts.
import { describe, expect, it } from "vitest";
import { createStorage, STORE_KEYS, SETTINGS_KEY, type KV } from "../../src/lib/storage";
import { peekProgress, peekShelfSettings } from "../../src/lib/shelf-peek";

function mem(init: Record<string, string> = {}): KV {
  const m = new Map(Object.entries(init));
  return { async get(k) { return m.get(k); }, async set(k, v) { m.set(k, v); }, async remove(k) { m.delete(k); } };
}
const entry = { beatIdx: 3, frightMode: "night", completed: false, updatedAt: "2026-11-25T10:00:00.000Z" };

describe("shelf-peek", () => {
  it("reads the same keys as storage.ts and returns what storage.get returns for valid records", async () => {
    const kv = mem({
      [SETTINGS_KEY]: JSON.stringify({ filter: "Dusk", familyMode: true, bogus: 1 }),
      [STORE_KEYS.progress]: JSON.stringify({ lastTaleId: "auta-dodo", tales: { "auta-dodo": entry } }),
    });
    const st = createStorage({ backends: [kv] });
    const s = await st.get("settings");
    const p = await st.get("progress");
    expect(await peekShelfSettings([kv])).toEqual({ filter: "Dusk", familyMode: true });
    expect(s.ok && s.value).toMatchObject({ filter: "Dusk", familyMode: true });
    expect(await peekProgress([kv])).toEqual(p.ok ? p.value : null);
  });

  it("drops a bad field or entry, and returns defaults for a missing or unreadable record", async () => {
    const kv = mem({
      [SETTINGS_KEY]: JSON.stringify({ filter: "Nope", familyMode: "yes" }),
      [STORE_KEYS.progress]: JSON.stringify({ lastTaleId: 5, tales: { a: { ...entry, beatIdx: -1 }, b: entry, c: { ...entry, frightMode: "x" } } }),
    });
    expect(await peekShelfSettings([kv])).toEqual({});
    const p = await peekProgress([kv]);
    expect(p?.lastTaleId).toBeNull();
    expect(Object.keys(p!.tales)).toEqual(["b"]);
    expect(await peekProgress([mem()])).toBeNull();
    expect(await peekShelfSettings([mem({ [SETTINGS_KEY]: "{not json" })])).toEqual({});
    expect(await peekShelfSettings([])).toEqual({});
  });
});
