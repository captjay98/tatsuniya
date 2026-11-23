// `tatsuniya.progress.v2` (docs/interfaces.md section 8) in its localStorage fallback. The IndexedDB store and the
// migration are LIB 1.1; this is the fallback path §8 names, used by the reader host so the Seven Stones count
// resumes (FRIGHT-R3.7). A record failing its schema is dropped; blocked storage means no resume, reading goes on.
import { z } from "zod";

export const PROGRESS_KEY = "tatsuniya.progress.v2";
const MODES = ["gentle", "night", "fulldark", "nightmare"];

const TaleProgress = z.object({
  beatIdx: z.number().int().min(0),
  frightMode: z.enum(MODES),
  stonesThrown: z.number().int().min(0).max(7).optional(),
  completed: z.boolean(),
  updatedAt: z.string(),
});
const Progress = z.object({ lastTaleId: z.string().nullable(), tales: z.record(z.string(), z.unknown()) });

/**
 * Reach `win.localStorage` without throwing. A browser that blocks storage throws a SecurityError on the property
 * read itself; the stand-in reads nothing and writes nothing, so reading goes on (docs/interfaces.md section 8).
 * @param {Window} win
 * @returns {Storage}
 */
export function safeLocalStorage(win) {
  try {
    const s = win.localStorage;
    if (s) return s;
  } catch { /* blocked storage */ }
  return /** @type {Storage} */ (/** @type {unknown} */ ({ getItem: () => null, setItem: () => {}, removeItem: () => {} }));
}

function readAll(storage) {
  try {
    const p = Progress.safeParse(JSON.parse(storage.getItem(PROGRESS_KEY) || "null"));
    return p.success ? p.data : { lastTaleId: null, tales: {} };
  } catch {
    return { lastTaleId: null, tales: {} };
  }
}

/** @returns {z.infer<typeof TaleProgress> | null} the tale's record, or null when missing or invalid */
export function readTaleProgress(storage, slug) {
  const r = TaleProgress.safeParse(readAll(storage).tales[slug]);
  return r.success ? r.data : null;
}

/**
 * Merge `patch` into the tale's record. Invalid fields are dropped (stonesThrown outside 0..7, an unknown mode).
 * @param {Storage} storage
 * @param {string} slug
 * @param {{beatIdx?: number, frightMode?: string, stonesThrown?: number, completed?: boolean}} patch
 * @param {Date} now
 */
export function writeTaleProgress(storage, slug, patch, now) {
  const all = readAll(storage);
  const prev = readTaleProgress(storage, slug);
  const next = { beatIdx: 0, frightMode: "night", completed: false, ...(prev ?? {}), updatedAt: now.toISOString() };
  if (Number.isInteger(patch.beatIdx) && patch.beatIdx >= 0) next.beatIdx = patch.beatIdx;
  if (MODES.includes(patch.frightMode)) next.frightMode = patch.frightMode;
  if (Number.isInteger(patch.stonesThrown) && patch.stonesThrown >= 0 && patch.stonesThrown <= 7) next.stonesThrown = patch.stonesThrown;
  if (typeof patch.completed === "boolean") next.completed = patch.completed;
  const ok = TaleProgress.safeParse(next);
  if (!ok.success) return;
  all.tales[slug] = ok.data;
  all.lastTaleId = slug;
  try { storage.setItem(PROGRESS_KEY, JSON.stringify(all)); } catch { /* blocked storage: no resume, reading goes on */ }
}
