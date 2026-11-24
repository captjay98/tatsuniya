// Test doubles for src/lib/packs.ts: a Cache Storage, a network and a manifest. No real network, no real cache.
import type { PackManifest } from "../../src/lib/packs";

export const quotaError = () => Object.assign(new Error("quota"), { name: "QuotaExceededError" });

export function makeCaches(opts: { failPutFor?: (cache: string, url: string) => boolean } = {}) {
  const store = new Map<string, Map<string, Response>>();
  const open = async (name: string) => {
    if (!store.has(name)) store.set(name, new Map());
    const m = store.get(name) as Map<string, Response>;
    return {
      async put(url: string, res: Response) {
        if (opts.failPutFor?.(name, url)) throw quotaError();
        m.set(url, res.clone());
      },
      async match(url: string) { return m.get(url)?.clone(); },
      async keys() { return [...m.keys()].map((u) => ({ url: u })); },
      async delete(url: string) { return m.delete(url); },
    };
  };
  return {
    store,
    api: {
      open,
      async keys() { return [...store.keys()]; },
      async delete(name: string) { return store.delete(name); },
      async has(name: string) { return store.has(name); },
    },
  };
}

export type Net = ReturnType<typeof makeNet>;
/** A fake network: `bodies` maps a URL to its bytes; `fail` decides per request whether it throws. */
export function makeNet(bodies: Record<string, string>, fail: (url: string, n: number) => boolean = () => false) {
  const log: { url: string; cache?: string | undefined }[] = [];
  const counts = new Map<string, number>();
  const fetch = async (url: string, init?: { cache?: string; signal?: AbortSignal }) => {
    log.push({ url, cache: init?.cache });
    const n = (counts.get(url) ?? 0) + 1;
    counts.set(url, n);
    if (init?.signal?.aborted) throw Object.assign(new Error("aborted"), { name: "AbortError" });
    if (fail(url, n)) throw new TypeError("network");
    const body = bodies[url];
    if (body === undefined) return new Response("nope", { status: 404 });
    return new Response(body, { status: 200 });
  };
  return { fetch, log, count: (u: string) => counts.get(u) ?? 0 };
}

export function manifestOf(slug: string, files: { url: string; body: string; kind?: PackManifest["packs"][string]["files"][number]["kind"]; lazy?: boolean }[]): PackManifest {
  const fs = files.map((f) => ({ url: f.url, bytes: new TextEncoder().encode(f.body).length, kind: f.kind ?? "json", lazy: f.lazy ?? false }));
  return { schemaVersion: 1, packs: { [slug]: { bytes: fs.reduce((a, f) => a + f.bytes, 0), files: fs } } };
}
