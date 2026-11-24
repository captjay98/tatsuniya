// Review B-1 of marketing-site 6.x (MKT-R13). The home hero and trailer read the reader's settings to decide Calm. They used the full
// storage module, which pulls in the schema library (about 25 KB gzipped) on the home page. `peekSettingsJson` reads the same record
// from the same backends in the same order with no schema library; calmReason already treats the raw record safely.
import "fake-indexeddb/auto";
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { peekSettingsJson } from "../../src/lib/storage-kv";
import { createStorage, idbKV, localKV, SETTINGS_KEY, type KV } from "../../src/lib/storage";
import { calmReason } from "../../src/lib/marketing/hero-state";

const mem = (): KV & { m: Map<string, string> } => {
  const m = new Map<string, string>();
  return { m, async get(k) { return m.get(k); }, async set(k, v) { m.set(k, v); }, async remove(k) { m.delete(k); } };
};
const broken: KV = { async get() { throw new Error("x"); }, async set() { throw new Error("x"); }, async remove() { throw new Error("x"); } };

describe("peekSettingsJson", () => {
  it("reads the first backend that has the record, like storage.get", async () => {
    const a = mem(), b = mem();
    b.m.set(SETTINGS_KEY, JSON.stringify({ frightMode: "gentle" }));
    expect(await peekSettingsJson([a, b])).toEqual({ ok: true, json: JSON.stringify({ frightMode: "gentle" }) });
    a.m.set(SETTINGS_KEY, JSON.stringify({ reducedMotion: true }));
    expect(await peekSettingsJson([a, b])).toEqual({ ok: true, json: JSON.stringify({ reducedMotion: true }) });
  });
  it("no record anywhere is ok with null; every backend failing is not ok (the hero stays Calm)", async () => {
    expect(await peekSettingsJson([mem()])).toEqual({ ok: true, json: null });
    expect(await peekSettingsJson([broken, broken])).toEqual({ ok: false });
    expect(await peekSettingsJson([])).toEqual({ ok: false });
    const b = mem(); b.m.set(SETTINGS_KEY, "{}");
    expect(await peekSettingsJson([broken, b])).toEqual({ ok: true, json: "{}" });
  });
  it("gives calmReason the same answer as the schema-checked read, over IndexedDB written by the storage module", async () => {
    const idb = idbKV(indexedDB);
    const store = createStorage({ backends: [idb, localKV({ getItem: () => null, setItem: () => {}, removeItem: () => {} })] });
    for (const s of [{ frightMode: "gentle" }, { reducedMotion: true }, { frightMode: "night" }, {}] as const) {
      expect((await store.put("settings", s as never)).ok).toBe(true);
      const full = await store.get("settings");
      const peek = await peekSettingsJson([idb]);
      expect(peek.ok).toBe(true);
      const a = calmReason({ prefersReducedMotion: false, settingsJson: full.ok ? JSON.stringify(full.value) : null, stored: null });
      const b = calmReason({ prefersReducedMotion: false, settingsJson: peek.ok ? peek.json : null, stored: null });
      expect(b, JSON.stringify(s)).toBe(a);
    }
  });
  it("the module and the two home islands import no schema library", () => {
    for (const f of ["src/lib/storage-kv.ts", "src/lib/marketing/LampHero.tsx", "src/lib/marketing/TrailerPlayer.tsx"]) {
      const imports = readFileSync(f, "utf8").split("\n").filter((l) => /^import /.test(l)).join("\n");
      expect(imports, f).not.toMatch(/from "zod"|\/storage"|schemas"/);
    }
  });
});
