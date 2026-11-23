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

/** The settings record of section 8. It is not one of the four LIB-R4.1 stores but is cleared with them. */
export const SETTINGS_KEY = "tatsuniya.settings.v2";
const KEY_OF = { ...STORE_KEYS, settings: SETTINGS_KEY } as const;
/** Every key this module owns in a backend. */
export const ALL_KEYS: readonly string[] = Object.values(KEY_OF);

export type StoreName = keyof typeof STORE_KEYS | "settings";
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

/**
 * `tatsuniya.settings.v2` (docs/interfaces.md section 8). Every field is optional: a record holds only what the reader
 * chose. Unknown keys are dropped, so nothing outside section 8 is stored (LIB-R2.5). The shelf uses `filter` and `familyMode`.
 */
export const SettingsSchema = z.object({
  frightMode: FrightModeSchema.optional(),
  density: z.string().optional(),
  intensityCap: z.number().optional(),
  vibration: z.boolean().optional(),
  firstRunDone: z.boolean().optional(),
  reducedMotion: z.union([z.boolean(), z.literal("system")]).optional(),
  speed: z.number().optional(),
  loop: z.boolean().optional(),
  showEnglish: z.boolean().optional(),
  exam: z.boolean().optional(),
  sound: z.boolean().optional(),
  familyMode: z.boolean().optional(),
  filter: z.enum(["All", "Dusk", "Evening", "Late Night"]).optional(),
  seenFullDarkNotice: z.array(z.string()).optional(),
  seenDragHint: z.boolean().optional(),
});

export type ProgressEntry = z.infer<typeof ProgressEntrySchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type Progress = { lastTaleId: string | null; tales: Record<string, ProgressEntry> };
export type SavedWord = z.infer<typeof SavedWordSchema>;
export type Bookmark = z.infer<typeof BookmarkSchema>;
export type Outbox = z.infer<typeof OutboxSchema>;

export interface StoreTypes {
  progress: Progress;
  savedWords: SavedWord[];
  bookmarks: Bookmark[];
  reports: Outbox[];
  settings: Settings;
}

type ListStoreName = "savedWords" | "bookmarks" | "reports";
const ITEM_SCHEMAS = { savedWords: SavedWordSchema, bookmarks: BookmarkSchema, reports: OutboxSchema } as const;

const defaults = (name: StoreName): StoreTypes[StoreName] =>
  name === "progress" ? { lastTaleId: null, tales: {} } : name === "settings" ? {} : [];

function warn(name: StoreName, dropped: number): void {
  // Names and counts only: never any record content.
  if (dropped > 0) console.warn(`tatsuniya storage: dropped ${dropped} invalid record(s) from ${KEY_OF[name]}`);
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
  if (name === "settings") {
    if (typeof raw !== "object" || raw === null || Array.isArray(raw)) return { value: {} as StoreTypes[N], dropped: 1 };
    // Field by field, so one bad field does not cost the reader the others.
    const out: Record<string, unknown> = {};
    let dropped = 0;
    const shape = SettingsSchema.shape as Record<string, z.ZodType>;
    for (const [k, v] of Object.entries(raw)) {
      const field = Object.hasOwn(shape, k) ? (shape[k] as z.ZodType) : undefined;
      if (!field) continue; // not in section 8: never stored
      const p = field.safeParse(v);
      if (p.success) out[k] = p.data; else dropped++;
    }
    return { value: out as StoreTypes[N], dropped };
  }
  if (!Array.isArray(raw)) return { value: [] as unknown as StoreTypes[N], dropped: 1 };
  const schema = ITEM_SCHEMAS[name as ListStoreName];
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
  /**
   * Read, change, write as one step that no other write on the same backend can interleave with (S-C).
   * `fn` returns the new value, or `null` to leave the store as it is. A throw from `fn` is a failed Result, never a rejection.
   */
  update<N extends StoreName>(name: N, fn: (current: StoreTypes[N]) => StoreTypes[N] | null): Promise<Result<StoreTypes[N]>>;
  delete(name: StoreName): Promise<Result<true>>;
  clear(): Promise<Result<true>>;
}

/** One queue per backend object, so two `Storage2` values over the same backend still run their writes in turn. */
const queues = new WeakMap<object, Promise<unknown>>();

/** Backends are tried in order: the first is IndexedDB, the second localStorage. */
export function createStorage(opts: { backends: KV[] }): Storage2 {
  const { backends } = opts;
  const lockKey: object = backends[0] ?? {};
  const locked = <T>(job: () => Promise<T>): Promise<T> => {
    const prev = queues.get(lockKey) ?? Promise.resolve();
    const run = prev.then(job, job);
    queues.set(lockKey, run.catch(() => undefined));
    return run;
  };

  async function getRaw<N extends StoreName>(name: N): Promise<Result<StoreTypes[N]>> {
    let failures = 0;
    for (const b of backends) {
      try {
        const raw = await b.get(KEY_OF[name]);
        if (raw === undefined) continue;
        let parsed: unknown;
        try { parsed = JSON.parse(raw); } catch { warn(name, 1); return { ok: true, value: defaults(name) as never }; }
        return { ok: true, value: checkStore(name, parsed) };
      } catch { failures++; }
    }
    if (backends.length === 0 || failures === backends.length) return { ok: false, error: "no storage available" };
    return { ok: true, value: defaults(name) as never };
  }

  async function putRaw<N extends StoreName>(name: N, value: StoreTypes[N]): Promise<Result<true>> {
    // Validate before writing: refuse only when a record fails its schema, and write the checked value.
    const { value: checked, dropped } = inspectStore(name, value as unknown);
    if (dropped > 0) return { ok: false, error: `invalid record for ${KEY_OF[name]}` };
    const text = JSON.stringify(checked);
    let last = "no storage available";
    for (let i = 0; i < backends.length; i++) {
      const b = backends[i] as KV;
      try { await b.set(KEY_OF[name], text); } catch (e) { last = message(e); continue; }
      // A copy in an earlier backend would hide this write on the next read: remove it.
      for (let j = 0; j < i; j++) {
        try { await (backends[j] as KV).remove(KEY_OF[name]); } catch (e) {
          // An unreadable backend cannot hide the write; a readable one that will not clear can.
          let readable = true;
          try { await (backends[j] as KV).get(KEY_OF[name]); } catch { readable = false; }
          if (readable) return { ok: false, error: message(e) };
        }
      }
      // A copy in a later backend is stale and would come back if this backend stopped answering (S-B).
      // Best effort: a later backend that will not clear costs nothing while this one is read first.
      for (let j = i + 1; j < backends.length; j++) {
        try { await (backends[j] as KV).remove(KEY_OF[name]); } catch { /* stale but shadowed */ }
      }
      return { ok: true, value: true };
    }
    return { ok: false, error: last };
  }

  return {
    get: getRaw,
    put: (name, value) => locked(() => putRaw(name, value)),
    update: (name, fn) => locked(async () => {
      const cur = await getRaw(name);
      if (!cur.ok) return cur;
      let next: ReturnType<typeof fn>;
      try { next = fn(cur.value); } catch (e) { return { ok: false, error: message(e) } as Result<StoreTypes[typeof name]>; }
      if (next === null) return cur;
      const put = await putRaw(name, next);
      return put.ok ? { ok: true, value: next } : put;
    }),
    delete: (name) => locked(async () => {
      let ok = false, last = "no storage available";
      for (const b of backends) {
        try { await b.remove(KEY_OF[name]); ok = true; } catch (e) { last = message(e); }
      }
      return ok ? { ok: true, value: true } as const : { ok: false, error: last } as const;
    }),
    clear: () => locked(async () => {
      let ok = false, last = "no storage available";
      for (const b of backends) {
        try { for (const k of ALL_KEYS) await b.remove(k); ok = true; } catch (e) { last = message(e); }
      }
      return ok ? { ok: true, value: true } as const : { ok: false, error: last } as const;
    }),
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

/** A KV over IndexedDB (one object store, one JSON string per key). Tested in Node with fake-indexeddb (IdbStorageTest). */
export function idbKV(factory: IDBFactory): KV {
  let opened: Promise<IDBDatabase> | undefined;
  const open = (): Promise<IDBDatabase> => {
    if (opened) return opened;
    const p: Promise<IDBDatabase> = new Promise((resolve, reject) => {
    const req = factory.open(DB_NAME, 1);
    req.onupgradeneeded = () => { req.result.createObjectStore(DB_STORE); };
    req.onsuccess = () => {
      const db = req.result;
      // The browser may close the connection (another tab upgrades the database, storage is cleared): drop the cached
      // handle so the next call opens a fresh one instead of failing and leaving writes only in localStorage (SF-4).
      db.addEventListener("versionchange", () => { db.close(); if (opened === p) opened = undefined; });
      db.addEventListener("close", () => { if (opened === p) opened = undefined; });
      resolve(db);
    };
    req.onerror = () => { opened = undefined; reject(req.error ?? new Error("indexedDB open failed")); };
    req.onblocked = () => { opened = undefined; reject(new Error("indexedDB blocked")); };
    });
    opened = p;
    return p;
  };
  const attempt = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    const db = await open();
    return new Promise<T>((resolve, reject) => {
      try {
        const tx = db.transaction(DB_STORE, mode);
        const req = f(tx.objectStore(DB_STORE));
        tx.oncomplete = () => resolve(req.result);
        tx.onerror = () => reject(tx.error ?? new Error("indexedDB transaction failed"));
        tx.onabort = () => reject(tx.error ?? new Error("indexedDB transaction aborted"));
      } catch (e) { reject(e); }
    });
  };
  const run = async <T>(mode: IDBTransactionMode, f: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> => {
    try { return await attempt(mode, f); } catch (e) {
      // A closed connection throws InvalidStateError (or "database connection is closing") before the transaction exists:
      // reopen once and retry. Any other error is real and goes up.
      const name = (e as { name?: string } | null)?.name;
      if (name !== "InvalidStateError") throw e;
      opened = undefined;
      return attempt(mode, f);
    }
  };
  return {
    async get(key) { const v = await run("readonly", (s) => s.get(key)); return typeof v === "string" ? v : undefined; },
    async set(key, value) { await run("readwrite", (s) => s.put(value, key)); },
    async remove(key) { await run("readwrite", (s) => s.delete(key)); },
  };
}

/** The browser storage: IndexedDB then localStorage, whichever exist. Safe to call where neither does. One instance per page, so all writes share one queue. */
let browserSingleton: Storage2 | undefined;
export function browserStorage(): Storage2 {
  if (browserSingleton) return browserSingleton;
  const backends: KV[] = [];
  try { if (typeof indexedDB !== "undefined") backends.push(idbKV(indexedDB)); } catch { /* blocked */ }
  try { if (typeof localStorage !== "undefined") backends.push(localKV(localStorage)); } catch { /* blocked */ }
  return (browserSingleton = createStorage({ backends }));
}
