// The storage backends of docs/interfaces.md section 8 (IndexedDB first, localStorage second), with no schema library. Moved out of
// storage.ts unchanged (storage.ts re-exports them) so the home page can read the settings record without loading zod (review B-1
// of marketing-site 6.x, MKT-R13). Writes and schema-checked reads stay in storage.ts.

/** The settings record of section 8. It is not one of the four LIB-R4.1 stores but is cleared with them. */
export const SETTINGS_KEY = "tatsuniya.settings.v2";

/** A backend holds one JSON string per key. */
export interface KV {
  get(key: string): Promise<string | undefined>;
  set(key: string, value: string): Promise<void>;
  remove(key: string): Promise<void>;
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

/** The browser's backends in the order storage.ts uses: IndexedDB, then localStorage, whichever exist. */
export function browserBackends(): KV[] {
  const backends: KV[] = [];
  try { if (typeof indexedDB !== "undefined") backends.push(idbKV(indexedDB)); } catch { /* blocked */ }
  try { if (typeof localStorage !== "undefined") backends.push(localKV(localStorage)); } catch { /* blocked */ }
  return backends;
}

/**
 * Read-only: the raw settings JSON from the first backend that has it, the same order and failure rule as `storage.get("settings")`.
 * `{ ok: false }` when there is no backend or every backend failed; the caller then fails closed (the hero stays Calm).
 * The string is not schema-checked: `calmReason` reads only `reducedMotion === true` and `frightMode === "gentle"`, which the schema
 * would keep, and treats anything it cannot parse as unreadable.
 */
export async function peekSettingsJson(backends: readonly KV[] = browserBackends()): Promise<{ ok: true; json: string | null } | { ok: false }> {
  let failures = 0;
  for (const b of backends) {
    try {
      const raw = await b.get(SETTINGS_KEY);
      if (raw === undefined) continue;
      return { ok: true, json: raw };
    } catch { failures++; }
  }
  if (backends.length === 0 || failures === backends.length) return { ok: false };
  return { ok: true, json: null };
}
