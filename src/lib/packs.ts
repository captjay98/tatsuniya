// The pack manager: download one tale for offline reading, resume, remove, and say the card state. LIB 4.2 and 4.3.
// Requirements LIB-R6.1 to LIB-R6.3, LIB-R6.5 to LIB-R6.7. Properties LIB-P16, LIB-P17, LIB-P18. docs/interfaces.md 7.2.
// The list of files comes from public/data/packs.json, the same list the build checks (no URL is computed here).
// Everything the browser provides is passed in, so the logic runs in tests with fakes; `download`, `remove` and `state`
// at the bottom are the page API bound to the real browser.

export type PackKind = "json" | "plate" | "layer" | "sprite" | "shader" | "clip" | "poster" | "scan" | "audio";
export interface PackFile { url: string; bytes: number; kind: PackKind; lazy: boolean }
export interface PackManifest { schemaVersion: number; packs: Record<string, { bytes: number; files: PackFile[] }> }

export type PackStateKind = "not-downloaded" | "downloading" | "ready" | "partial" | "retry" | "no-space";
export interface PackState {
  kind: PackStateKind;
  /** Whole percent, only while `downloading`. */
  pct?: number;
  cachedBytes?: number;
  totalBytes?: number;
  /** A cached file no longer matches `packs.json` (a corrected tale); the next download refetches it (review S-4). */
  stale?: boolean;
}
export interface PackProgress { bytesReceived: number; bytesTotal: number; pct: number; filesDone: number; filesTotal: number }
export type DownloadResult = "ready" | "partial" | "retry" | "no-space";

export interface CacheLike {
  put(url: string, res: Response): Promise<void>;
  match(url: string): Promise<Response | undefined>;
  keys(): Promise<{ url: string }[]>;
  delete(url: string): Promise<boolean>;
}
export interface CacheStorageLike {
  open(name: string): Promise<CacheLike>;
  keys(): Promise<string[]>;
  delete(name: string): Promise<boolean>;
}
export interface StorageManagerLike {
  estimate?: () => Promise<{ quota?: number; usage?: number }>;
  persist?: () => Promise<boolean>;
  persisted?: () => Promise<boolean>;
}
export interface PackDeps {
  fetch: (url: string, init?: { cache?: string; signal?: AbortSignal }) => Promise<Response>;
  caches: CacheStorageLike | undefined;
  /** `fresh` asks the network for the newest list; without it a cached copy is fine (offline card states). */
  loadManifest: (fresh: boolean) => Promise<PackManifest | null>;
  storage?: StorageManagerLike | undefined;
  /** True when the browser reports data saving: clips are then left out unless the download is told `includeClips`. */
  saveData?: (() => boolean) | undefined;
}
export interface DownloadOptions { includeClips?: boolean }

export const packCacheName = (slug: string): string => `tatsuniya-tale-${slug}-v2`;
export const formatMB = (bytes: number): string => `${(bytes / 1_000_000).toFixed(1)} MB`;

/** The card text. Words, never colour alone. */
export function stateLabel(s: Pick<PackState, "kind" | "pct">): string {
  switch (s.kind) {
    case "not-downloaded": return "Not downloaded";
    case "downloading": return `Downloading ${s.pct ?? 0}%`;
    case "ready": return "Ready offline";
    case "partial": return "Ready offline, without some effects";
    case "retry": return "Retry";
    case "no-space": return "Not enough space";
  }
}

const sizeOf = async (res: Response): Promise<number> => (await res.clone().blob()).size;

export function createPacks(deps: PackDeps) {
  const running = new Map<string, { pct: number; promise: Promise<DownloadResult> }>();
  const noSpace = new Set<string>();
  let askedPersist = false;
  // The list the page last had from the network. The service worker's install copy of packs.json can be older than the
  // deployed one, so state() asks the network once and reuses that answer; offline it reads the cached list (review round 3).
  let list: PackManifest | null = null;

  async function currentList(): Promise<PackManifest | null> {
    if (list) return list;
    try { list = await deps.loadManifest(true); } catch { list = null; }
    if (list) return list;
    try { return await deps.loadManifest(false); } catch { return null; }
  }

  async function openCache(slug: string): Promise<CacheLike | null> {
    if (!deps.caches) return null;
    try { return await deps.caches.open(packCacheName(slug)); } catch { return null; }
  }

  async function state(slug: string): Promise<PackState> {
    const live = running.get(slug); // read before any await so a progress callback sees the running state
    if (live) return { kind: "downloading", pct: live.pct };
    if (noSpace.has(slug)) return { kind: "no-space" };
    const manifest = await currentList();
    const pack = manifest?.packs[slug];
    if (!pack || !deps.caches) return { kind: "not-downloaded" };
    try {
      if (!(await deps.caches.keys()).includes(packCacheName(slug))) return { kind: "not-downloaded", totalBytes: pack.bytes };
      const cache = await deps.caches.open(packCacheName(slug));
      let cachedBytes = 0;
      let have = 0;
      let missingCore = false;
      let missingLazy = false;
      let stale = false;
      for (const f of pack.files) {
        const hit = await cache.match(f.url);
        if (!hit) { if (f.lazy) missingLazy = true; else missingCore = true; continue; }
        const n = await sizeOf(hit);
        have++;
        cachedBytes += n;
        if (n !== f.bytes) stale = true;
      }
      const base = { cachedBytes, totalBytes: pack.bytes, stale };
      if (have === 0) return { kind: "not-downloaded", totalBytes: pack.bytes };
      if (missingCore) return { kind: "retry", ...base };
      if (missingLazy) return { kind: "partial", ...base };
      return { kind: "ready", ...base };
    } catch {
      return { kind: "not-downloaded" };
    }
  }

  async function askPersistence(): Promise<void> {
    if (askedPersist) return;
    askedPersist = true;
    const st = deps.storage;
    if (!st) return;
    try {
      if (st.persisted && (await st.persisted())) return;
      await st.persist?.();
    } catch { /* a refusal or an error never stops a download */ }
  }

  async function run(slug: string, onProgress: ((p: PackProgress) => void) | undefined, signal: AbortSignal | undefined, live: { pct: number }, opts: DownloadOptions = {}): Promise<DownloadResult> {
    await askPersistence();
    let manifest: PackManifest | null = null;
    try { manifest = await deps.loadManifest(true); } catch { manifest = null; }
    if (manifest) list = manifest;
    const pack = manifest?.packs[slug];
    if (!pack) return "retry"; // no list: nothing to fetch, so say retry; "partial" is for a missing lazy file
    // Data saving on and no yes to the clips: they are not fetched (LIB-R8.4). They stay in the list, so the card reads partial.
    const skipClips = deps.saveData?.() === true && opts.includeClips !== true;

    if (!deps.caches) return "no-space";
    // Look at an existing pack cache without creating one: a pack that cannot fit must leave nothing behind.
    let existing: CacheLike | null = null;
    try {
      if ((await deps.caches.keys()).includes(packCacheName(slug))) existing = await deps.caches.open(packCacheName(slug));
    } catch { existing = null; }

    // Which files still need the network: missing ones, and ones whose size no longer matches the list.
    const need: PackFile[] = [];
    let received = 0;
    for (const f of pack.files) {
      let ok = false;
      try {
        const hit = await existing?.match(f.url);
        ok = !!hit && (await sizeOf(hit)) === f.bytes;
      } catch { ok = false; }
      if (ok) received += f.bytes; else if (skipClips && f.kind === "clip") continue; else need.push(f);
    }

    const needBytes = need.reduce((a, f) => a + f.bytes, 0);
    try {
      const est = await deps.storage?.estimate?.();
      if (est && typeof est.quota === "number" && typeof est.usage === "number" && est.quota - est.usage < needBytes) return "no-space";
    } catch { /* no estimate: try the write and read the error */ }

    const cache = existing ?? (await openCache(slug));
    if (!cache) return "no-space";
    try {
      // Files dropped from packs.json must not linger in the cache (LIB-P16).
      // A real Cache returns absolute URLs; compare path and query only.
      const norm = (u: string) => { const x = new URL(u, "https://pack.invalid"); return x.pathname + x.search; };
      const listed = new Set(pack.files.map((f) => norm(f.url)));
      for (const k of await cache.keys()) if (!listed.has(norm(k.url))) await cache.delete(k.url);
    } catch { /* a cache that cannot list is left as it is */ }

    const total = pack.bytes;
    const report = (filesDone: number) => {
      const bytesReceived = Math.min(received, total);
      live.pct = total === 0 ? 100 : Math.min(100, Math.floor((bytesReceived / total) * 100));
      onProgress?.({ bytesReceived, bytesTotal: total, pct: live.pct, filesDone, filesTotal: pack.files.length });
    };
    let done = pack.files.length - need.length;
    report(done);

    let failed = false;
    const stored = new Set<string>();
    for (const f of need) {
      if (signal?.aborted) { failed = true; break; }
      let res: Response;
      try {
        // `reload` makes the service worker skip its cache-first answer, so a corrected file is really fetched.
        res = await deps.fetch(f.url, { cache: "reload", ...(signal ? { signal } : {}) });
        if (!res.ok) { failed = true; continue; }
      } catch (e) {
        failed = true;
        if (e instanceof Error && e.name === "AbortError") break;
        continue;
      }
      const chunks: Uint8Array[] = [];
      let got = 0;
      try {
        const reader = res.body?.getReader();
        if (reader) {
          for (;;) {
            const r = await reader.read();
            if (r.done) break;
            chunks.push(r.value);
            got += r.value.length;
            received += r.value.length;
            report(done);
          }
        } else {
          const buf = new Uint8Array(await res.arrayBuffer());
          chunks.push(buf);
          got = buf.length;
          received += got;
        }
      } catch (e) {
        received -= got;
        failed = true;
        if (e instanceof Error && e.name === "AbortError") break;
        continue;
      }
      try {
        // The stored copy is the decoded body, so the encoding and length headers of the wire copy would now be wrong.
        const headers = new Headers(res.headers);
        headers.delete("content-encoding");
        headers.delete("content-length");
        await cache.put(f.url, new Response(new Blob(chunks as BlobPart[]), { status: 200, headers }));
      } catch {
        // Full or denied storage: stop here. What is already cached stays and a later retry resumes (LIB-R6.6).
        return "no-space";
      }
      done++;
      stored.add(f.url);
      report(done);
    }
    // The result names what the card will say (state(slug)): a core file not cached is Retry, only a lazy one is partial.
    // A cancel is the reader's choice, not a failure: it returns partial (the 4.2 contract) and the card reads state().
    const left = need.filter((f) => !stored.has(f.url));
    if (signal?.aborted) return "partial";
    if (left.some((f) => !f.lazy)) return "retry";
    if (failed || left.length > 0) return "partial";
    if (skipClips && pack.files.some((f) => f.kind === "clip")) return "partial";
    // A list entry whose size differs from the file served is reported by `state(slug).stale`, not hidden.
    return "ready";
  }

  function download(slug: string, onProgress?: (p: PackProgress) => void, signal?: AbortSignal, opts?: DownloadOptions): Promise<DownloadResult> {
    const existing = running.get(slug);
    if (existing) return existing.promise;
    noSpace.delete(slug);
    const live = { pct: 0, promise: undefined as unknown as Promise<DownloadResult> };
    live.promise = run(slug, onProgress, signal, live, opts).then(
      (r) => { running.delete(slug); if (r === "no-space") noSpace.add(slug); return r; },
      () => { running.delete(slug); return "retry" as const; },
    );
    running.set(slug, live);
    return live.promise;
  }

  /** Delete only this tale's cache (LIB-R6.3). */
  async function remove(slug: string): Promise<boolean> {
    noSpace.delete(slug);
    if (!deps.caches) return false;
    try { return await deps.caches.delete(packCacheName(slug)); } catch { return false; }
  }

  /** Bytes of the clip files in this tale's pack (0 when there are none or no list), for the data-saving question. */
  async function clipBytesOf(slug: string): Promise<number> {
    const m = await currentList();
    return (m?.packs[slug]?.files ?? []).reduce((a, f) => a + (f.kind === "clip" ? f.bytes : 0), 0);
  }

  return { download, remove, state, clipBytesOf };
}

async function loadBrowserManifest(fresh: boolean): Promise<PackManifest | null> {
  const get = async (init?: RequestInit) => {
    const r = await fetch("/data/packs.json", init);
    return r.ok ? ((await r.json()) as PackManifest) : null;
  };
  if (fresh) {
    try { const m = await get({ cache: "reload" }); if (m) return m; } catch { /* offline: use the cached list */ }
  }
  try { return await get(); } catch { return null; }
}

let browserPacks: ReturnType<typeof createPacks> | undefined;
/** The pack manager on the real browser. Created on first use, in the page only. */
export function browserPackManager(): ReturnType<typeof createPacks> {
  browserPacks ??= createPacks({
    fetch: (url, init) => fetch(url, init as RequestInit),
    caches: typeof caches === "undefined" ? undefined : (caches as unknown as CacheStorageLike),
    loadManifest: loadBrowserManifest,
    storage: typeof navigator === "undefined" ? undefined : navigator.storage,
    saveData: () => typeof navigator !== "undefined" && (navigator as unknown as { connection?: { saveData?: boolean } }).connection?.saveData === true,
  });
  return browserPacks;
}

export const download = (slug: string, onProgress?: (p: PackProgress) => void, signal?: AbortSignal, opts?: DownloadOptions): Promise<DownloadResult> => browserPackManager().download(slug, onProgress, signal, opts);
export const clipBytesOf = (slug: string): Promise<number> => browserPackManager().clipBytesOf(slug);
export const remove = (slug: string): Promise<boolean> => browserPackManager().remove(slug);
export const state = (slug: string): Promise<PackState> => browserPackManager().state(slug);
