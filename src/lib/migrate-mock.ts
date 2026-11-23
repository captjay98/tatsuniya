// One-way migration of the mock's two localStorage keys into the v2 stores (docs/interfaces.md section 8).
// LIB 1.2. Requirement LIB-R4.2. Property LIB-P11.
//
// The mock saved `{ term, gloss, beat }` words and bare beat numbers as bookmarks, for its one tale. v2 needs more fields.
// Nothing is invented: `pos`, `diff1913` and any missing `ha`, `en` or `sourcePage` become "" unless the caller can
// resolve the beat from the tale (`resolveBeat`). `taleId` is the tale the mock played (default `auta-dodo`).
import { type Bookmark, type KV, type Result, type SavedWord, type Storage2 } from "./storage";

export const MOCK_WORDS_KEY = "tatsuniya_motion_words";
export const MOCK_BOOKMARKS_KEY = "tatsuniya_motion_bookmarks";
export const MOCK_TALE_ID = "auta-dodo";

export interface MigrateOptions {
  storage: Storage2;
  /** The `localStorage` backend that holds the old keys. */
  legacy: KV;
  taleId?: string;
  resolveBeat?: (beat: number) => { ha: string; en: string; sourcePage: string } | undefined;
}

const isBeat = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n) && n >= 1;

async function readList(kv: KV, key: string): Promise<{ present: boolean; items: unknown[] }> {
  const raw = await kv.get(key);
  if (raw === undefined) return { present: false, items: [] };
  try {
    const parsed: unknown = JSON.parse(raw);
    return { present: true, items: Array.isArray(parsed) ? parsed : [] };
  } catch {
    return { present: true, items: [] }; // unparsable: nothing to migrate, the old key is still removed
  }
}

export async function migrateMock(o: MigrateOptions): Promise<Result<{ words: number; bookmarks: number }>> {
  const taleId = o.taleId ?? MOCK_TALE_ID;
  try {
    const w = await readList(o.legacy, MOCK_WORDS_KEY);
    const b = await readList(o.legacy, MOCK_BOOKMARKS_KEY);
    if (!w.present && !b.present) return { ok: true, value: { words: 0, bookmarks: 0 } };

    const newWords: SavedWord[] = [];
    for (const x of w.items) {
      if (typeof x !== "object" || x === null) continue;
      const r = x as { term?: unknown; gloss?: unknown; beat?: unknown };
      if (typeof r.term !== "string" || r.term === "" || !isBeat(r.beat)) continue;
      newWords.push({ w: r.term, pos: "", gloss: typeof r.gloss === "string" ? r.gloss : "", diff1913: "", taleId, beat: r.beat, sourcePage: "" });
    }
    const newBms: Bookmark[] = [];
    for (const n of b.items) {
      if (!isBeat(n)) continue;
      const t = o.resolveBeat?.(n);
      newBms.push({ key: `${taleId}#${n}`, taleId, beat: n, ha: t?.ha ?? "", en: t?.en ?? "", sourcePage: t?.sourcePage ?? "" });
    }

    // Each merge is one `update`, so it runs inside the storage lock and cannot overwrite a word saved in between (SF-5).
    let addedWords = 0, addedBms = 0;
    if (newWords.length > 0) {
      const r = await o.storage.update("savedWords", (cur) => {
        const seen = new Set(cur.map((x) => `${x.taleId}\u0000${x.w}\u0000${x.beat}`));
        const merged = [...cur];
        addedWords = 0;
        for (const x of newWords) {
          const k = `${x.taleId}\u0000${x.w}\u0000${x.beat}`;
          if (!seen.has(k)) { seen.add(k); merged.push(x); addedWords++; }
        }
        return addedWords > 0 ? merged : null;
      });
      if (!r.ok) return r;
    }
    if (newBms.length > 0) {
      const r = await o.storage.update("bookmarks", (cur) => {
        const seen = new Set(cur.map((x) => x.key));
        const merged = [...cur];
        addedBms = 0;
        for (const x of newBms) {
          if (!seen.has(x.key)) { seen.add(x.key); merged.push(x); addedBms++; }
        }
        return addedBms > 0 ? merged : null;
      });
      if (!r.ok) return r;
    }

    // Only after the v2 writes succeeded.
    if (w.present) await o.legacy.remove(MOCK_WORDS_KEY);
    if (b.present) await o.legacy.remove(MOCK_BOOKMARKS_KEY);
    return { ok: true, value: { words: addedWords, bookmarks: addedBms } };
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "migration failed" };
  }
}
