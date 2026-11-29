// IFACE 6.3 (IFACE-R6.3; IFACE-P11). The `iface:stores` block of docs/interfaces.md (section 8) against the storage module's
// names and schemas (src/lib/storage.ts, storage-kv.ts, migrate-mock.ts, judges/tour-flag.ts, clear-data.ts). Where the block and
// the code differ today the difference is pinned as a named DRIFT test with its docs/spec-issues.md entry (IFACE 6.3).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";
import {
  ALL_KEYS, BookmarkSchema, FrightModeSchema, OutboxSchema, ProgressEntrySchema, SETTINGS_KEY, STORE_KEYS, SavedWordSchema,
  SettingsSchema, checkStore, createStorage, localKV,
} from "../../src/lib/storage";
import { MOCK_BOOKMARKS_KEY, MOCK_WORDS_KEY } from "../../src/lib/migrate-mock";
import { TOUR_FLAG_KEY } from "../../src/lib/judges/tour-flag";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("stores") ?? "";
const ISSUES = read("docs/spec-issues.md");

/** The key names at the start of the block's lines. */
const blockKeys = [...block.matchAll(/^(tatsuniya\.[A-Za-z]+\.v2)\s/gm)].map((m) => m[1]);
/** The field names inside `Name { ... }` on the line of `key`. */
function fieldsOf(line: RegExp): string[] {
  const l = block.split("\n").find((x) => line.test(x)) ?? "";
  const body = l.slice(l.lastIndexOf("{") + 1, l.indexOf("}", l.lastIndexOf("{")));
  return body.split(",").map((f) => f.trim().split(/[?:\s]/)[0] ?? "").filter(Boolean);
}
const shapeKeys = (s: { shape: Record<string, unknown> }) => Object.keys(s.shape).sort();
const iso = "2026-11-25T00:00:00.000Z";

describe("iface:stores pin: names", () => {
  it("the block lists six v2 keys in order", () => {
    expect(blockKeys).toEqual([
      "tatsuniya.progress.v2", "tatsuniya.savedWords.v2", "tatsuniya.bookmarks.v2", "tatsuniya.reports.v2",
      "tatsuniya.settings.v2", "tatsuniya.tour.v2",
    ]);
  });

  it("the storage module owns the first five and the judges tour owns the sixth", () => {
    expect(Object.values(STORE_KEYS)).toEqual(blockKeys.slice(0, 4));
    expect(SETTINGS_KEY).toBe(blockKeys[4]);
    expect([...ALL_KEYS].sort()).toEqual(blockKeys.slice(0, 5).sort());
    expect(TOUR_FLAG_KEY).toBe(blockKeys[5]);
  });

  it("the migration names the two mock keys of the block", () => {
    expect(block).toMatch(/localStorage "tatsuniya_motion_words" -> savedWords, "tatsuniya_motion_bookmarks" -> bookmarks, then delete both/);
    expect(MOCK_WORDS_KEY).toBe("tatsuniya_motion_words");
    expect(MOCK_BOOKMARKS_KEY).toBe("tatsuniya_motion_bookmarks");
  });
});

describe("iface:stores pin: schemas", () => {
  it("progress entry: beatIdx, frightMode of four values, stonesThrown?, completed, updatedAt ISO", () => {
    expect(block).toMatch(/beatIdx: integer, frightMode: "gentle"\|"night"\|"fulldark"\|"nightmare",/);
    expect(block).toMatch(/stonesThrown\?: integer, completed: boolean, updatedAt: ISO string/);
    expect(FrightModeSchema.options).toEqual(["gentle", "night", "fulldark", "nightmare"]);
    expect(shapeKeys(ProgressEntrySchema)).toEqual(["beatIdx", "completed", "frightMode", "stonesThrown", "updatedAt"]);
    const ok = { beatIdx: 0, frightMode: "night", completed: false, updatedAt: iso };
    expect(ProgressEntrySchema.safeParse(ok).success).toBe(true);
    expect(ProgressEntrySchema.safeParse({ ...ok, beatIdx: 1.5 }).success).toBe(false);
    expect(ProgressEntrySchema.safeParse({ ...ok, updatedAt: "yesterday" }).success).toBe(false);
    expect(ProgressEntrySchema.safeParse({ ...ok, frightMode: "full-dark" }).success).toBe(false);
    const p = checkStore("progress", { lastTaleId: null, tales: { "auta-dodo": ok } });
    expect(p.lastTaleId).toBeNull();
    expect(Object.keys(p.tales)).toEqual(["auta-dodo"]);
  });

  it("SavedWord, Bookmark and Outbox have exactly the block's fields", () => {
    expect(shapeKeys(SavedWordSchema)).toEqual(fieldsOf(/^tatsuniya\.savedWords\.v2/).sort());
    // zod 4: .refine keeps the object schema, so the shape is still there
    expect(shapeKeys(BookmarkSchema as unknown as { shape: Record<string, unknown> })).toEqual(fieldsOf(/^tatsuniya\.bookmarks\.v2/).sort());
    expect(shapeKeys(OutboxSchema)).toEqual(fieldsOf(/^tatsuniya\.reports\.v2/).sort());
    expect(fieldsOf(/^tatsuniya\.savedWords\.v2/)).toEqual(["w", "pos", "gloss", "diff1913", "taleId", "beat", "sourcePage"]);
  });

  it("Bookmark key is '<taleId>#<beat>'; beat is an integer from 1; ts and nextAt are ISO", () => {
    const b = { key: "auta-dodo#3", taleId: "auta-dodo", beat: 3, ha: "", en: "", sourcePage: "EN p. 409" };
    expect(BookmarkSchema.safeParse(b).success).toBe(true);
    expect(BookmarkSchema.safeParse({ ...b, key: "auta-dodo:3" }).success).toBe(false);
    expect(BookmarkSchema.safeParse({ ...b, key: "auta-dodo#0", beat: 0 }).success).toBe(false);
    const o = { tale: "auta-dodo", beat: 1, sourcePage: "", type: "spelling", note: "x", ts: iso };
    expect(OutboxSchema.safeParse(o).success).toBe(true);
    expect(OutboxSchema.safeParse({ ...o, attempts: 2, nextAt: iso }).success).toBe(true);
    expect(OutboxSchema.safeParse({ ...o, ts: "now" }).success).toBe(false);
  });

  it("settings has the block's fields except `familyMode` (DRIFT, owner ruling 28 Nov 2026); reducedMotion is boolean or 'system'", () => {
    const blockFields = fieldsOf(/^tatsuniya\.settings\.v2/).sort();
    expect(blockFields).toContain("familyMode"); // the block still lists it until the spec builder withdraws it
    expect(shapeKeys(SettingsSchema)).toEqual(blockFields.filter((f) => f !== "familyMode"));
    expect(shapeKeys(SettingsSchema)).toHaveLength(14);
    expect(ISSUES).toMatch(/IFACE 6\.3 DRIFT familyMode/);
    expect(SettingsSchema.safeParse({ reducedMotion: "system" }).success).toBe(true);
    expect(SettingsSchema.safeParse({ reducedMotion: "yes" }).success).toBe(false);
    expect(SettingsSchema.safeParse({ firstRunDone: true, seenDragHint: false, seenFullDarkNotice: ["auta-dodo"] }).success).toBe(true);
  });

  it("tour is { seen: boolean }", () => {
    expect(block).toMatch(/tatsuniya\.tour\.v2\s+\{ seen: boolean \}/);
  });
});

describe("iface:stores pin: failure rules", () => {
  const mem = () => { const m = new Map<string, string>(); return { m, ls: { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), removeItem: (k: string) => void m.delete(k) } }; };
  const broken = { get: async () => { throw new Error("blocked"); }, set: async () => { throw new Error("blocked"); }, remove: async () => { throw new Error("blocked"); } };

  it("a record failing its schema is dropped and the valid ones are kept", async () => {
    const { m, ls } = mem();
    const good = { w: "dodo", pos: "n", gloss: "monster", diff1913: "", taleId: "auta-dodo", beat: 2, sourcePage: "" };
    m.set("tatsuniya.savedWords.v2", JSON.stringify([good, { w: "x" }]));
    const s = createStorage({ backends: [localKV(ls)] });
    const r = await s.get("savedWords");
    expect(r).toEqual({ ok: true, value: [good] });
  });

  it("IndexedDB unavailable -> localStorage; both unavailable -> a failed Result, never a throw", async () => {
    const { m, ls } = mem();
    const s = createStorage({ backends: [broken, localKV(ls)] });
    expect((await s.put("settings", { sound: true })).ok).toBe(true);
    expect(JSON.parse(m.get("tatsuniya.settings.v2") ?? "{}")).toEqual({ sound: true });
    const none = createStorage({ backends: [broken] });
    await expect(none.get("progress")).resolves.toEqual({ ok: false, error: "no storage available" });
  });

  it("settings drops any key outside the block (nothing else is stored)", () => {
    expect(checkStore("settings", { sound: true, email: "a@b.c" })).toEqual({ sound: true });
  });
});

describe("iface:stores pin: drift", () => {
  const engine = read("src/stage/engine.js");
  const soundFirst = read("src/stage/sound-first.js");
  const hero = read("src/lib/marketing/hero-state.ts");

  it("DRIFT SF-4: 'Nothing else about the reader is stored', but the engine still writes the mock and pre-v2 localStorage keys", () => {
    expect(read("docs/interfaces.md")).toMatch(/Nothing else about the reader is stored\./);
    expect(engine).toMatch(/localStorage\.setItem\("tatsuniya_motion_words"/);
    expect(engine).toMatch(/localStorage\.setItem\("tatsuniya_motion_bookmarks"/);
    expect(engine).toMatch(/firstRun: "tatsuniya_first_run_done", choice: "tatsuniya_fright_choice", density: "tatsuniya_density", en: "tatsuniya_en_open", hint: "tatsuniya_drag_hint_done"/);
    expect(soundFirst).toMatch(/sound: "tatsuniya_sound", vibration: "tatsuniya_vibration"/);
    expect(ISSUES).toMatch(/IFACE 6\.3 DRIFT SF-4/);
  });

  it("DRIFT SF-5: the home page's Calm choice is stored under tatsuniya.hero.calm, a key the block does not list", () => {
    expect(hero).toMatch(/export const CALM_KEY = "tatsuniya\.hero\.calm";/);
    expect(block).not.toMatch(/tatsuniya\.hero\.calm/);
    expect(ISSUES).toMatch(/IFACE 6\.3 DRIFT SF-5/);
  });

  it("DRIFT SF-6: the tour flag is written straight to localStorage with no IndexedDB backend or schema check, and is not in ALL_KEYS (Clear my data removes it only by the tatsuniya prefix)", () => {
    expect(read("src/lib/judges/tour-flag.ts")).toMatch(/store\.setItem\(TOUR_FLAG_KEY, JSON\.stringify\(\{ seen: true \}\)\)/);
    expect(ALL_KEYS).not.toContain(TOUR_FLAG_KEY);
    expect(read("src/lib/clear-data.ts")).toMatch(/\/\^tatsuniya\[\._\]\/\.test\(k\)/);
    expect(ISSUES).toMatch(/IFACE 6\.3 DRIFT SF-6/);
  });
});
