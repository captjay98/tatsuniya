// Wordbook, bookmarks and the Anki CSV. LIB 1.4 and 1.5.
// Requirements LIB-R3.1 to LIB-R3.5. Properties LIB-P8, LIB-P9, LIB-P10.
import { BookmarkSchema, SavedWordSchema, type Bookmark, type Result, type SavedWord, type Storage2 } from "./storage";

/** Header of the Anki file (docs/interfaces.md section 8). The header is written as is; data fields are all quoted. */
export const ANKI_HEADER = "Hausa,POS,English Gloss,1913 Spelling,Story & Beat";

const q = (s: string): string => `"${s.replace(/"/g, '""')}"`;

/**
 * UTF-8 CSV text with a byte-order mark, the header, then one row per word. Every field is double-quoted, `"` is doubled,
 * lines end in `\n`. The last column is `<taleId>#<beat>`. `sourcePage` is not exported (the format has no column for it).
 * Risk: a field that starts with `=`, `+`, `-` or `@` is not neutralised, so a spreadsheet may read it as a formula; Anki does not.
 */
export function toAnkiCsv(words: readonly SavedWord[]): string {
  const rows = words.map((x) => [x.w, x.pos, x.gloss, x.diff1913, `${x.taleId}#${x.beat}`].map(q).join(","));
  return `\ufeff${ANKI_HEADER}\n${rows.map((r) => `${r}\n`).join("")}`;
}

const wordKey = (x: Pick<SavedWord, "taleId" | "w" | "beat">): string => `${x.taleId}\u0000${x.w}\u0000${x.beat}`;

/** Add a word unless the same word, tale and beat is already saved, or the word fails its schema. Pure. */
export function addWord(words: readonly SavedWord[], word: SavedWord): { words: SavedWord[]; added: boolean } {
  const p = SavedWordSchema.safeParse(word);
  if (!p.success || words.some((x) => wordKey(x) === wordKey(p.data))) return { words: [...words], added: false };
  return { words: [...words, p.data], added: true };
}

/** The text of `#saved-count-badge`. */
export const savedCountLabel = (words: readonly unknown[]): string => `(${words.length})`;

export type BookmarkInput = Omit<Bookmark, "key">;

/** Press once to bookmark a beat, press again to remove it. The key is always `<taleId>#<beat>`. Pure. */
export function toggleBookmark(bookmarks: readonly Bookmark[], input: BookmarkInput): { bookmarks: Bookmark[]; on: boolean } {
  const p = BookmarkSchema.safeParse({
    key: `${input.taleId}#${input.beat}`, taleId: input.taleId, beat: input.beat, ha: input.ha, en: input.en, sourcePage: input.sourcePage,
  });
  if (!p.success) return { bookmarks: [...bookmarks], on: false };
  if (bookmarks.some((b) => b.key === p.data.key)) return { bookmarks: bookmarks.filter((b) => b.key !== p.data.key), on: false };
  return { bookmarks: [...bookmarks, p.data], on: true };
}

/** Read, add, write, as one locked step so overlapping saves cannot lose a word (S-C). Never throws. */
export async function saveWord(storage: Storage2, word: SavedWord): Promise<Result<{ added: boolean; count: number; label: string }>> {
  let added = false;
  const r = await storage.update("savedWords", (cur) => {
    const next = addWord(cur, word);
    added = next.added;
    return next.added ? next.words : null;
  });
  if (!r.ok) return r;
  return { ok: true, value: { added, count: r.value.length, label: savedCountLabel(r.value) } };
}

/** Read, toggle, write, as one locked step. Never throws. */
export async function bookmarkBeat(storage: Storage2, input: BookmarkInput): Promise<Result<{ on: boolean }>> {
  let on = false;
  const r = await storage.update("bookmarks", (cur) => {
    const next = toggleBookmark(cur, input);
    on = next.on;
    return next.bookmarks;
  });
  if (!r.ok) return r;
  return { ok: true, value: { on } };
}
