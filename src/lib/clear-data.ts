// "Clear my data". LIB 2.3. Requirement LIB-R4.4. Property LIB-P12.
// Deletes the stores of docs/interfaces.md section 8 in every backend, every downloaded tale pack, and the
// localStorage keys the mock and the engine used before section 8 listed them. The shell cache is not reader data.
import { ALL_KEYS, type Result, type Storage2 } from "./storage";

/** Pack caches (docs/interfaces.md 7.1: `tatsuniya-tale-<slug>-v2`). */
export const PACK_CACHE_PREFIX = "tatsuniya-tale-";

/** Keys written before the v2 stores existed (docs/spec-issues.md, section 8 gap). */
export const LEGACY_KEYS: readonly string[] = [
  "tatsuniya_motion_words",
  "tatsuniya_motion_bookmarks",
  "tatsuniya_first_run_done",
  "tatsuniya_fright_choice",
  "tatsuniya_density",
  "tatsuniya_en_open",
  "tatsuniya_drag_hint_done",
];

export interface CacheStorageLike {
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
}
export interface LocalLike {
  readonly length: number;
  key(i: number): string | null;
  removeItem(k: string): void;
}

const msg = (e: unknown): string => (e instanceof Error ? e.message : "error");

/**
 * Remove everything the reader's device holds for Tatsuniya. Every part is attempted even when another fails;
 * the result names the parts that did not clear. A missing CacheStorage or localStorage counts as nothing to clear.
 */
export async function clearMyData(opts: { storage: Storage2; caches?: CacheStorageLike | undefined; local?: LocalLike | undefined }): Promise<Result<true>> {
  const failed: string[] = [];

  const s = await opts.storage.clear();
  if (!s.ok) failed.push(`stores: ${s.error}`);

  if (opts.caches) {
    try {
      const names = (await opts.caches.keys()).filter((n) => n.startsWith(PACK_CACHE_PREFIX));
      for (const n of names) await opts.caches.delete(n);
    } catch (e) { failed.push(`packs: ${msg(e)}`); }
  }

  if (opts.local) {
    try {
      const keys: string[] = [];
      for (let i = 0; i < opts.local.length; i++) { const k = opts.local.key(i); if (k !== null) keys.push(k); }
      // The v2 keys, the legacy keys, and any other `tatsuniya` key: nothing of ours may stay behind.
      for (const k of keys) if (ALL_KEYS.includes(k) || LEGACY_KEYS.includes(k) || /^tatsuniya[._]/.test(k)) opts.local.removeItem(k);
      for (const k of [...ALL_KEYS, ...LEGACY_KEYS]) opts.local.removeItem(k);
    } catch (e) { failed.push(`localStorage: ${msg(e)}`); }
  }

  return failed.length === 0 ? { ok: true, value: true } : { ok: false, error: failed.join("; ") };
}

/** The browser's own handles, each undefined where blocked or missing. */
export function browserHandles(): { caches: CacheStorageLike | undefined; local: LocalLike | undefined } {
  let caches: CacheStorageLike | undefined, local: LocalLike | undefined;
  try { if (typeof globalThis.caches !== "undefined") caches = globalThis.caches; } catch { /* blocked */ }
  try { if (typeof localStorage !== "undefined") local = localStorage; } catch { /* blocked */ }
  return { caches, local };
}
