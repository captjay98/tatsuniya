// Local stores (docs/interfaces.md section 8). IndexedDB first, localStorage as the fallback, schema-checked reads.
// LIB 1.1. Requirements LIB-R2.4, LIB-R2.5, LIB-R4.1, LIB-R4.3. Properties LIB-P6, LIB-P7.
// Every call returns a Result and never throws into the UI. A corrupt record is dropped with a warning that carries no reader text.
import { z } from "zod";

export const STORE_KEYS = {
  progress: "tatsuniya.progress.v2",
  savedWords: "tatsuniya.savedWords.v2",
  bookmarks: "tatsuniya.bookmarks.v2",
  reports: "tatsuniya.reports.v2",
} as const;

export type StoreName = keyof typeof STORE_KEYS;
export type Result<T> = { ok: true; value: T } | { ok: false; error: string };

/** A backend holds one JSON string per key. */
export interface KV {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
}

const iso = z.iso.datetime({ offset: true });
const idx = z.number().int().min(0);
/** Beats are numbered from 1 (`tale-checks.js`). */
const beatNo = z.number().int().min(1);

export const FrightModeSchema = z.enum(["gentle", "night", "fulldark", "nightmare"]);
export const ProgressEntrySchema = z.object({
  beatIdx: idx,
  frightMode: FrightModeSchema,
  stonesThrown: z.number().int().min(0).max(7).optional(),
  completed: z.boolean(),
  updatedAt: iso,
});
export const SavedWordSchema = z.object({
  w: z.string(), pos: z.string(), gloss: z.string(), diff1913: z.string(),
  taleId: z.string().min(1), beat: beatNo, sourcePage: z.string(),
});
export const BookmarkSchema = z.object({
  key: z.string(), taleId: z.string().min(1), beat: beatNo, ha: z.string(), en: z.string(), sourcePage: z.string(),
}).refine((b) => b.key === `${b.taleId}#${b.beat}`, "key must be <taleId>#<beat>");
export const OutboxSchema = z.object({
  tale: z.string(), beat: beatNo, sourcePage: z.string(), type: z.string(), note: z.string(), ts: iso,
  attempts: z.number().int().min(0).optional(), nextAt: iso.optional(),
});

export type ProgressEntry = z.infer<typeof ProgressEntrySchema>;
export type Progress = { lastTaleId: string | null; tales: Record<string, ProgressEntry> };
export type SavedWord = z.infer<typeof SavedWordSchema>;
export type Bookmark = z.infer<typeof BookmarkSchema>;
export type Outbox = z.infer<typeof OutboxSchema>;

export interface StoreTypes {
  progress: Progress;
  savedWords: SavedWord[];
  bookmarks: Bookmark[];
  reports: Outbox[];
}

const ITEM_SCHEMAS = { savedWords: SavedWordSchema, bookmarks: BookmarkSchema, reports: OutboxSchema } as const;

const defaults = (name: StoreName): StoreTypes[StoreName] =>
  name === "progress" ? { lastTaleId: null, tales: {} } : [];

function warn(name: StoreName, dropped: number): void {
  // Names and counts only: never any record content.
  if (dropped > 0) console.warn(`tatsuniya storage: dropped ${dropped} invalid record(s) from ${STORE_KEYS[name]}`);
}

/** Schema-check a parsed value and count what was dropped. Valid records are kept in order. */
function inspectStore<N extends StoreName>(name: N, raw: unknown): { value: StoreTypes[N]; dropped: number } {
  if (name === "progress") {
    const out: Progress = { lastTaleId: null, tales: Object.create(null) as Record<string, ProgressEntry> };
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { value: out as StoreTypes[N], dropped: 1 };
    const r = raw as { lastTaleId?: unknown; tales?: unknown };
    if (typeof r.lastTaleId === "string") out.lastTaleId = r.lastTaleId;
    let dropped = 0;
    if (typeof r.tales === "object" && r.tales !== null && !Array.isArray(r.tales)) {
      for (const [slug, v] of Object.entries(r.tales)) {
        const p = ProgressEntrySchema.safeParse(v);
        if (p.success) Object.defineProperty(out.tales, slug, { value: p.data, enumerable: true, writable: true, configurable: true });
        else dropped++;
      }
    } else if (r.tales !== undefined) dropped++;
    return { value: out as StoreTypes[N], dropped };
  }
  if (!Array.isArray(raw)) return { value: [] as unknown as StoreTypes[N], dropped: 1 };
  const schema = ITEM_SCHEMAS[name as Exclude<StoreName, "progress">];
  const kept: unknown[] = [];
  let dropped = 0;
  for (const item of raw) {
    const p = schema.safeParse(item);
    if (p.success) kept.push(p.data); else dropped++;
  }
  return { value: kept as StoreTypes[N], dropped };
}

/** Schema-check a parsed value. Invalid records are dropped with a warning, valid ones are kept in order. */
export function checkStore<N extends StoreName>(name: N, raw: unknown): StoreTypes[N] {
  const { value, dropped } = inspectStore(name, raw);
  warn(name, dropped);
  return value;
}

const message = (e: unknown): string => (e instanceof Error ? e.message : "storage error");

export interface Storage2 {
  get<N extends StoreName>(name: N): Promise<Result<StoreTypes[N]>>;
  put<N extends StoreName>(name: N, value: StoreTypes[N]): Promise<Result<true>>;
  delete(name: StoreName): Promise<Result<true>>;
  clear(): Promise<Result<true>>;
}

/** Backends are tried in order: the first is IndexedDB, the second localStorage. */
export function createStorage(opts: { backends: KV[] }): Storage2 {
  const { backends } = opts;
  return {
    async get(name) {
      let failures = 0;
      for (const b of backends) {
        try {
          const raw = await b.get(STORE_KEYS[name]);
          if (raw === undefined) continue;
          let parsed: unknown;
          try { parsed = JSON.parse(raw); } catch { warn(name, 1); return { ok: true, value: defaults(name) as never }; }
          return { ok: true, value: checkStore(name, parsed) };
        } catch { failures++; }
      }
      if (backends.length === 0 || failures === backends.length) return { ok: false, error: "no storage available" };
      return { ok: true, value: defaults(name) as never };
    },
    async put(name, value) {
      // Validate before writing: refuse only when a record fails its schema, and write the checked value.
      const { value: checked, dropped } = inspectStore(name, value as unknown);
      if (dropped > 0) return { ok: false, error: `invalid record for ${STORE_KEYS[name]}` };
      const text = JSON.stringify(checked);
      let last = "no storage available";
      for (let i = 0; i < backends.length; i++) {
        const b = backends[i] as KV;
        try { await b.set(STORE_KEYS[name], text); } catch (e) { last = message(e); continue; }
        // A copy in an earlier backend would hide this write on the next read: remove it.
        for (let j = 0; j < i; j++) {
          try { await (backends[j] as KV).remove(STORE_KEYS[name]); } catch (e) {
            // An unreadable backend cannot hide the write; a readable one that will not clear can.
            let readable = true;
            try { await (backends[j] as KV).get(STORE_KEYS[name]); } catch { readable = false; }
            if (readable) return { ok: false, error: message(e) };
          }
        }
        return { ok: true, value: true };
      }
      return { ok: false, error: last };
    },
    async delete(name) {
      let ok = false, last = "no storage available";
      for (const b of backends) {
        try { await b.remove(STORE_KEYS[name]); ok = true; } catch (e) { last = message(e); }
      }
      return ok ? { ok: true, value: true } : { ok: false, error: last };
    },
    async clear() {
      let ok = false, last = "no storage available";
      for (const b of backends) {
        try { for (const k of Object.values(STORE_KEYS)) await b.remove(k); ok = true; } catch (e) { last = message(e); }
      }
      return ok ? { ok: true, value: true } : { ok: false, error: last };
    },
  };
}

/** A KV over a `localStorage`-like object. */
export function localKV(ls: Pick<globalThis.Storage, "getItem" | "setItem" | "removeItem">): KV {
  return {
    async get(key) { return ls.getItem(key) ?? undefined; },
    async set(key, value) { ls.setItem(key, value); },
    async remove(key) { ls.removeItem(key); },
  };
}

const DB_NAME = "tatsuniya";
const DB_STORE = "kv";

/** A KV over IndexedDB (one object store, one JSON string per key). Not covered by a Node test: Node has no IndexedDB. */
export function idbKV(factory: IDBFactory): KV {
  let opened: Promise<IDBDatabase> | undefined;
  const open = (): Promise<IDBDatabase> => (opened ??= new Promise((resolve, reject) => {
    const req = factory.open(DB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(DB_STORE); };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => { opened = undefined; reject(req.error ?? new Error("indexedDB open failed")); };
    req.onblocked = () => { opened = undefined; reject(new Error("indexedDB blocked")); };
  }));
  const run = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(DB_STORE, mode);
      const req = f(tx.objectStore(DB_STORE));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error ?? new Error("indexedDB transaction failed"));
      tx.onabort = () => reject(tx.error ?? new Error("indexedDB transaction aborted"));
    });
  };
  return {
    async get(key) { const v = await run("readonly", (s) => s.get(key)); return typeof v === "string" ? v : undefined; },
    async set(key, value) { await run("readwrite", (s) => s.put(value, key)); },
    async remove(key) { await run("readwrite", (s) => s.delete(key)); },
  };
}

/** The browser storage: IndexedDB then localStorage, whichever exist. Safe to call where neither does. */
export function browserStorage(): Storage2 {
  const backends: KV[] = [];
  try { if (typeof indexedDB !== "undefined") backends.push(idbKV(indexedDB)); } catch { /* blocked */ }
  try { if (typeof localStorage !== "undefined") backends.push(localKV(localStorage)); } catch { /* blocked */ }
  return createStorage({ backends });
}
