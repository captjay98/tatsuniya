// LIB 3.2. Requirements LIB-R5.2 to LIB-R5.6. Properties LIB-P14, LIB-P15. docs/interfaces.md 7.1.
// public/sw.js runs here in a Node vm with a fake Cache Storage, a fake fetch and a fake worker scope.
import fs from "node:fs";
import vm from "node:vm";
import { describe, expect, it } from "vitest";
import { SHELF_ENTRIES } from "../../src/lib/shelf-data";

const ORIGIN = "https://tatsuniya.test";
const SRC = fs.readFileSync("public/sw.js", "utf8");

type Handler = (e: Record<string, unknown>) => void;

function makeWorld(opts: { online?: boolean; missing?: string[]; failing?: string[]; broken?: string[]; src?: string; putFails?: boolean } = {}) {
  const store = new Map<string, Map<string, Response>>();
  const fetched: { url: string; method: string }[] = [];
  const state = { online: opts.online ?? true, skipped: false, claimed: false, putArmed: false };
  const missing = new Set(opts.missing ?? []);
  const key = (r: Request | string) => new URL(typeof r === "string" ? r : r.url, ORIGIN).href;
  const mkCache = (m: Map<string, Response>) => ({
    async put(r: Request | string, res: Response) { if (opts.putFails && state.putArmed) throw new Error("QuotaExceededError"); m.set(key(r), res.clone()); },
    async match(r: Request | string) { return m.get(key(r))?.clone(); },
    async keys() { return [...m.keys()].map((u) => new Request(u)); },
    async delete(r: Request | string) { return m.delete(key(r)); },
  });
  const caches = {
    async open(name: string) { if (!store.has(name)) store.set(name, new Map()); return mkCache(store.get(name) as Map<string, Response>); },
    async keys() { return [...store.keys()]; },
    async delete(name: string) { return store.delete(name); },
    async match(r: Request | string, o?: { ignoreVary?: boolean }) {
      // Models the browser: a stored response with `Vary: Origin` does not match a request that carries an Origin header
      // (a module script or a CORS fetch), unless the lookup says ignoreVary. vite preview and many hosts send Vary: Origin.
      const sent = typeof r !== "string" && r.headers.get("origin");
      for (const m of store.values()) {
        const hit = m.get(key(r));
        if (!hit) continue;
        if (!o?.ignoreVary && sent && /origin/i.test(hit.headers.get("vary") ?? "")) continue;
        return hit.clone();
      }
      return undefined;
    },
  };
  const fakeFetch = async (r: Request | string) => {
    const req = typeof r === "string" ? new Request(new URL(r, ORIGIN)) : r;
    fetched.push({ url: req.url, method: req.method });
    if (!state.online) throw new TypeError("offline");
    const path = new URL(req.url).pathname;
    if (opts.failing?.includes(path)) throw new TypeError("network error on " + path);
    if (opts.broken?.includes(path)) return new Response("boom", { status: 503 });
    if (missing.has(path)) return new Response("nope", { status: 404 });
    return new Response(`net:${path}`, { status: 200 });
  };
  const handlers: Record<string, Handler> = {};
  const self = {
    location: { origin: ORIGIN },
    addEventListener(t: string, h: Handler) { handlers[t] = h; },
    skipWaiting() { state.skipped = true; return Promise.resolve(); },
    clients: { claim() { state.claimed = true; return Promise.resolve(); } },
  };
  vm.runInNewContext(opts.src ?? SRC, { self, caches, fetch: fakeFetch, Response, Request, URL, Promise, console });

  const lifecycle = async (type: "install" | "activate") => {
    const waits: Promise<unknown>[] = [];
    handlers[type]?.({ waitUntil: (p: Promise<unknown>) => { waits.push(p); } });
    await Promise.all(waits);
  };
  const request = async (url: string, init: { method?: string; navigate?: boolean; headers?: Record<string, string>; cache?: RequestCache } = {}) => {
    const req = new Request(new URL(url, ORIGIN), { method: init.method ?? "GET", headers: init.headers, ...(init.cache ? { cache: init.cache } : {}) });
    if (init.navigate) Object.defineProperty(req, "mode", { value: "navigate" });
    let responded: Promise<Response> | undefined;
    handlers.fetch?.({ request: req, respondWith: (p: Promise<Response>) => { responded = Promise.resolve(p); } });
    return responded ? await responded : undefined; // undefined: the worker did not intercept
  };
  const shellName = () => [...store.entries()].find(([n, m]) => n.startsWith("tatsuniya-shell-v") && m.size > 0)?.[0];
  const keysOf = (name: string) => [...(store.get(name)?.keys() ?? [])].map((u) => new URL(u).pathname);
  return { arm: () => { state.putArmed = true; }, store, fetched, state, handlers, lifecycle, request, shellName, keysOf, caches, setOnline: (v: boolean) => { state.online = v; } };
}

const SLUGS = SHELF_ENTRIES.map((e) => e.slug);
const ROUTES = ["/", "/shelf", "/tales", ...SLUGS.map((s) => `/tales/${s}`), "/how-its-made", "/pricing", "/faq", "/press", "/sources", "/judges"];
const TRAILER_SHOTS = (JSON.parse(fs.readFileSync("config/trailer.json", "utf8")) as { shots: { plate?: string | null; creature?: string; capture?: string }[] }).shots;
/** Every image the trailer's shots name (review B-1): offline without the tale's pack, the shot must still draw. */
const TRAILER_FILES = [...new Set(TRAILER_SHOTS.flatMap((s) => [
  ...(s.plate ? [`/art/${s.plate}.avif`, `/art/${s.plate}.webp`] : []),
  ...(s.creature ? [`/art/${s.creature}.avif`, `/art/${s.creature}.webp`] : []),
  ...(s.capture ? [`/${s.capture}`] : []),
]))];
const FILES = [...new Set(["/offline.html", "/404.html", "/manifest.webmanifest", "/data/tales/index.json", "/data/packs.json", "/icons/icon-192.png", "/icons/icon-512.png", "/icons/icon-maskable-192.png", "/icons/icon-maskable-512.png",
  // The home hero's plate and creature (marketing 4.3, review S-3): the home page is in the shell, so its art is too.
  "/art/auta-dodo/lair.avif", "/art/auta-dodo/lair.webp", "/art/auta-dodo/lair-creature.avif", "/art/auta-dodo/lair-creature.webp",
  ...TRAILER_FILES])];
const FONTS = fs.readdirSync("public/fonts").filter((f) => f.endsWith(".woff2")).map((f) => `/fonts/${f}`);

describe("P14: install precaches exactly the shell list", () => {
  it("fills one versioned shell cache with the routes, reader shell, fonts, data, fallback, manifest and icons", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    const name = w.shellName();
    expect(name).toMatch(/^tatsuniya-shell-v[0-9a-z]+$/);
    const got = w.keysOf(name as string).sort();
    const want = [...ROUTES, "/tales/auta-dodo/read", ...FONTS, ...FILES].sort();
    expect(got).toEqual(want);
  });

  it("names every shelf slug (the worker's list cannot drift from the shelf)", () => {
    for (const s of SLUGS) expect(SRC).toContain(`"${s}"`);
  });

  it("lists every .woff2 in public/fonts", () => {
    expect(FONTS.length).toBeGreaterThan(0);
    for (const f of FONTS) expect(SRC).toContain(f.replace("/fonts/", ""));
  });

  it("skips a shell URL that is not built yet but fails the install if the offline page is missing", async () => {
    const some = makeWorld({ missing: ["/faq", "/data/packs.json"] });
    await some.lifecycle("install");
    const got = some.keysOf(some.shellName() as string);
    expect(got).not.toContain("/faq");
    expect(got).toContain("/shelf");
    const bad = makeWorld({ missing: ["/offline.html"] });
    await expect(bad.lifecycle("install")).rejects.toThrow();
  });

  it("does not skip waiting by itself", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    expect(w.state.skipped).toBe(false);
  });

  it("skips waiting on the page's message { type: 'skip-waiting' } and ignores other messages", () => {
    const w = makeWorld();
    w.handlers.message?.({ data: { type: "hello" } });
    expect(w.state.skipped).toBe(false);
    w.handlers.message?.({ data: { type: "skip-waiting" } });
    expect(w.state.skipped).toBe(true);
  });
});

describe("P14: fetch rules", () => {
  it("serves a shell URL cache first: no network when the cache has it", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    const before = w.fetched.length;
    const res = await w.request("/shelf", { navigate: true });
    expect(await res?.text()).toBe("net:/shelf"); // the text the precache stored
    expect(w.fetched.length).toBe(before);
  });

  it("serves a pack URL cache first, from the tale's own pack cache", async () => {
    const w = makeWorld();
    const pack = await w.caches.open("tatsuniya-tale-auta-dodo-v2");
    await pack.put("/data/tales/auta-dodo.json", new Response("from pack"));
    const res = await w.request("/data/tales/auta-dodo.json");
    expect(await res?.text()).toBe("from pack");
    expect(w.fetched).toEqual([]);
  });

  it("goes to the network for a shell or pack URL that is not cached, and keeps hashed assets for next time", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    const res = await w.request("/assets/index-Ab12Cd34.js");
    expect(await res?.text()).toBe("net:/assets/index-Ab12Cd34.js");
    w.setOnline(false);
    const again = await w.request("/assets/index-Ab12Cd34.js");
    expect(await again?.text()).toBe("net:/assets/index-Ab12Cd34.js");
  });

  it("uses the network first for other same-origin GETs and falls back to the cache offline", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    const live = await w.request("/api/unknown-thing");
    expect(await live?.text()).toBe("net:/api/unknown-thing");
    w.setOnline(false);
    const off = await w.request("/api/unknown-thing");
    expect(await off?.text()).toBe("net:/api/unknown-thing");
  });

  it("never intercepts a POST (the two server functions), a cross-origin GET, or a non-GET of any kind", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    expect(await w.request("/_serverFn/waitlist", { method: "POST" })).toBeUndefined();
    expect(await w.request("/api/report", { method: "POST" })).toBeUndefined();
    expect(await w.request("/shelf", { method: "PUT" })).toBeUndefined();
    const other = new Request("https://elsewhere.test/x.js");
    let intercepted = false;
    w.handlers.fetch?.({ request: other, respondWith: () => { intercepted = true; } });
    expect(intercepted).toBe(false);
  });

  it("never stores a server-function URL, even on a GET", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    await w.request("/_serverFn/abc");
    expect(w.keysOf(w.shellName() as string)).not.toContain("/_serverFn/abc");
  });
});

describe("P14: activate", () => {
  it("deletes older shell caches, keeps the current one and never deletes a pack cache", async () => {
    const w = makeWorld();
    await w.caches.open("tatsuniya-shell-v0");
    await w.caches.open("tatsuniya-shell-v-old");
    await w.caches.open("tatsuniya-tale-auta-dodo-v2");
    await w.caches.open("tatsuniya-tale-gizo-greedy-birds-v2");
    await w.caches.open("someone-elses-cache");
    await w.lifecycle("install");
    const current = w.shellName();
    await w.lifecycle("activate");
    const names = await w.caches.keys();
    expect(names).toContain(current);
    expect(names).not.toContain("tatsuniya-shell-v0");
    expect(names).not.toContain("tatsuniya-shell-v-old");
    expect(names).toContain("tatsuniya-tale-auta-dodo-v2");
    expect(names).toContain("tatsuniya-tale-gizo-greedy-birds-v2");
    expect(names).toContain("someone-elses-cache");
    expect(w.state.claimed).toBe(true);
  });
});

describe("P15: the offline fallback", () => {
  it("an uncached navigation offline returns /offline.html", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    w.setOnline(false);
    const res = await w.request("/never-visited", { navigate: true });
    expect(await res?.text()).toBe("net:/offline.html");
  });

  it("a reader route offline with no pack still gets the cached reader shell, not the fallback", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    w.setOnline(false);
    const res = await w.request("/tales/gizo-greedy-birds/read", { navigate: true });
    expect(await res?.text()).toBe("net:/tales/auta-dodo/read");
  });

  it("a non-navigation request that fails offline is a network error, not the fallback page", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    w.setOnline(false);
    // respondWith(Response.error()) is how a worker reports a network error to the page.
    const res = await w.request("/never-visited.png");
    expect(res?.type).toBe("error");
  });
});

describe("the fallback page itself", () => {
  const html = fs.readFileSync("public/offline.html", "utf8");
  it("has a plain message and a link to the shelf, no script and no tale text", () => {
    expect(html).toMatch(/href="\/shelf"/);
    expect(html).toMatch(/connection|offline/i);
    expect(html).not.toMatch(/<script/i);
  });
});

// Review SF-1, SF-2, N-4 (23 Nov 2026) and B-1: the worker never turns a good response into an error, precaches the built assets,
// and does not store query-string URLs.
import os from "node:os";
import path from "node:path";
import { stampSw } from "../../scripts/lib/stamp-sw.mjs";

function stampedSource(): { src: string; version: string } {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "sw-dist-"));
  fs.mkdirSync(path.join(d, "assets"));
  fs.writeFileSync(path.join(d, "assets/index-Ab12.js"), "1");
  fs.writeFileSync(path.join(d, "assets/index-Ab12.css"), "b{}");
  const r = stampSw({ template: "public/sw.js", distClient: d });
  return { src: fs.readFileSync(path.join(d, "sw.js"), "utf8"), version: r.version };
}

describe("review fixes", () => {
  it("SF-1: a cache.put that throws (quota) still returns the network response", async () => {
    const w = makeWorld({ putFails: true });
    await w.lifecycle("install");
    w.arm();
    const asset = await w.request("/assets/x-1.js");
    expect(await asset?.text()).toBe("net:/assets/x-1.js");
    const other = await w.request("/api/thing");
    expect(await other?.text()).toBe("net:/api/thing");
  });

  it("SF-2 and B-1: the stamped worker names its cache from the build hash and precaches the built js and css", async () => {
    const { src, version } = stampedSource();
    const w = makeWorld({ src });
    await w.lifecycle("install");
    expect(w.shellName()).toBe("tatsuniya-shell-v" + version);
    const keys = w.keysOf(w.shellName() as string);
    expect(keys).toContain("/assets/index-Ab12.js");
    expect(keys).toContain("/assets/index-Ab12.css");
  });

  it("B-1: an older build's shell cache is deleted when the new worker activates", async () => {
    const { src, version } = stampedSource();
    const w = makeWorld({ src });
    await w.caches.open("tatsuniya-shell-vdeadbeef0000");
    await w.lifecycle("install");
    await w.lifecycle("activate");
    const names = await w.caches.keys();
    expect(names).toContain("tatsuniya-shell-v" + version);
    expect(names).not.toContain("tatsuniya-shell-vdeadbeef0000");
  });

  it("SF-2 (found in the production run): a precached asset still matches a module request that sends Origin when the host answers Vary: Origin", async () => {
    const w = makeWorld();
    const cache = await w.caches.open("tatsuniya-shell-vtest");
    await cache.put("/assets/read-1.js", new Response("cached read", { headers: { vary: "Origin" } }));
    w.setOnline(false);
    const res = await w.request("/assets/read-1.js", { headers: { origin: ORIGIN } });
    expect(await res?.text()).toBe("cached read");
  });

  it("N-4: a same-origin GET with a query string is served but not stored", async () => {
    const w = makeWorld();
    await w.lifecycle("install");
    const res = await w.request("/api/thing?x=1");
    expect(await res?.text()).toBe("net:/api/thing");
    expect(w.keysOf(w.shellName() as string).some((k) => k.includes("thing"))).toBe(false);
  });
});

describe("S-1: a core shell file that fails does not leave a half-built install", () => {
  it("rejects the install when /shelf cannot be fetched (network error), so the browser retries", async () => {
    await expect(makeWorld({ failing: ["/shelf"] }).lifecycle("install")).rejects.toThrow();
  });
  it("rejects the install on a server error for the reader shell or a built asset", async () => {
    await expect(makeWorld({ broken: ["/tales/auta-dodo/read"] }).lifecycle("install")).rejects.toThrow();
    const { src } = stampedSource();
    await expect(makeWorld({ src, broken: ["/assets/index-Ab12.js"] }).lifecycle("install")).rejects.toThrow();
  });
  it("still skips a file the host does not have (404), the way a page not built yet is skipped", async () => {
    const w = makeWorld({ missing: ["/faq", "/press"] });
    await w.lifecycle("install");
    expect(w.keysOf(w.shellName() as string)).toContain("/shelf");
  });
});

describe("S-4: the pack code can force a network fetch past the cache-first answer", () => {
  it("a request with cache: reload goes to the network even when a pack cache holds the URL", async () => {
    const w = makeWorld();
    const pack = await w.caches.open("tatsuniya-tale-auta-dodo-v2");
    await pack.put("/data/tales/auta-dodo.json", new Response("old copy"));
    const normal = await w.request("/data/tales/auta-dodo.json");
    expect(await normal?.text()).toBe("old copy");
    const fresh = await w.request("/data/tales/auta-dodo.json", { cache: "reload" });
    expect(await fresh?.text()).toBe("net:/data/tales/auta-dodo.json");
  });
  it("a reload request fails as a network error when offline; it never answers from the cache", async () => {
    const w = makeWorld();
    const pack = await w.caches.open("tatsuniya-tale-auta-dodo-v2");
    await pack.put("/data/tales/auta-dodo.json", new Response("old copy"));
    w.setOnline(false);
    const res = await w.request("/data/tales/auta-dodo.json", { cache: "reload" });
    expect(res?.type).toBe("error");
  });
});
