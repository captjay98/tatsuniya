// IFACE 6.1 (IFACE-R6.1; IFACE-P11). The `iface:service-worker` block of docs/interfaces.md (section 7.1) against public/sw.js and
// public/_headers: file, scope, cache names, shell list, fetch rules, messages and the offline failure. It complements
// ServiceWorkerTest.ts (LIB 3.2), which exercises the worker's behaviour; this file pins the block's every line. Where the block
// and the code differ today the difference is a named DRIFT test with its docs/spec-issues.md entry (IFACE 6.1).
import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { parse } from "../../scripts/lib/interfaces-doc.mjs";

const ROOT = path.resolve(__dirname, "../..");
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), "utf8");
const block = parse(read("docs/interfaces.md")).blocks.get("service-worker") ?? "";
const SRC = read("public/sw.js");
const headers = read("public/_headers");
const ISSUES = read("docs/spec-issues.md");
const ORIGIN = "https://t.example";

type Handler = (e: any) => void;
function boot() {
  const store = new Map<string, Map<string, Response>>();
  const key = (r: Request | string) => (typeof r === "string" ? new URL(r, ORIGIN).href : r.url);
  const mkCache = (m: Map<string, Response>) => ({
    async put(r: Request | string, res: Response) { m.set(key(r), res.clone()); },
    async match(r: Request | string) { return m.get(key(r))?.clone(); },
  });
  const caches = {
    async open(n: string) { if (!store.has(n)) store.set(n, new Map()); return mkCache(store.get(n) as Map<string, Response>); },
    async keys() { return [...store.keys()]; },
    async delete(n: string) { return store.delete(n); },
    async match(r: Request | string) { for (const m of store.values()) { const h = m.get(key(r)); if (h) return h.clone(); } return undefined; },
  };
  const state = { online: true, skipped: false };
  const fetched: string[] = [];
  const fakeFetch = async (r: Request | string) => {
    const u = typeof r === "string" ? new URL(r, ORIGIN).href : r.url;
    fetched.push(u);
    if (!state.online) throw new TypeError("offline");
    return new Response("net:" + new URL(u).pathname, { status: 200 });
  };
  const h: Record<string, Handler> = {};
  const self = {
    location: { origin: ORIGIN },
    addEventListener(t: string, f: Handler) { h[t] = f; },
    skipWaiting() { state.skipped = true; return Promise.resolve(); },
    clients: { claim: () => Promise.resolve() },
  };
  vm.runInNewContext(SRC, { self, caches, fetch: fakeFetch, Response, Request, URL, Promise, console });
  const lifecycle = async (type: "install" | "activate") => { let p: Promise<unknown> = Promise.resolve(); h[type]?.({ waitUntil: (x: Promise<unknown>) => { p = x; } }); await p; };
  const fetchEvent = async (req: Request) => {
    let responded: Promise<Response> | null = null;
    h.fetch?.({ request: req, respondWith: (p: Promise<Response>) => { responded = p; } });
    return responded as Promise<Response> | null;
  };
  return { store, state, fetched, h, self, lifecycle, fetchEvent };
}

describe("iface:service-worker pin: the file and its headers", () => {
  it("the block names public/sw.js, scope /, Service-Worker-Allowed and no-cache; _headers serves them", () => {
    expect(block).toMatch(/File: public\/sw\.js, scope "\/", served with Service-Worker-Allowed: \/ and Cache-Control: no-cache/);
    expect(headers).toMatch(/^\/sw\.js\n\s+Service-Worker-Allowed: \/$/m);
    // no-cache comes from the /* rule and /sw.js does not detach it
    expect(headers).toMatch(/^\/\*\n(?:\s+.*\n)*?\s+Cache-Control: no-cache$/m);
    const swRule = headers.split(/\n(?=\/)/).find((r) => r.startsWith("/sw.js")) ?? "";
    expect(swRule).not.toMatch(/! Cache-Control/);
  });

  it("the shell cache is tatsuniya-shell-v<N>, 'dev' in the template, and a pack cache name is tatsuniya-tale-<slug>-v2", () => {
    expect(block).toMatch(/tatsuniya-shell-v<N>/);
    expect(block).toMatch(/tatsuniya-tale-<slug>-v2/);
    expect(SRC).toMatch(/const SHELL_VERSION = "dev";/);
    expect(SRC).toMatch(/const SHELL_PREFIX = "tatsuniya-shell-v";/);
    expect(read("src/lib/packs.ts")).toMatch(/`tatsuniya-tale-\$\{slug\}-v2`/);
    expect(read("scripts/lib/stamp-sw.mjs")).toMatch(/digest\("hex"\)\.slice\(0, 12\)/); // N is 12 hex
  });
});

describe("iface:service-worker pin: shell list", () => {
  const shellRoutes = ["/", "/shelf", "/tales", "/how-its-made", "/pricing", "/faq", "/press", "/sources", "/judges"];
  it("the block's routes, the reader shell, fonts, data files, offline page, manifest and icons are precached on install", async () => {
    const b = boot();
    await b.lifecycle("install");
    const cached = new Set([...(b.store.get("tatsuniya-shell-vdev")?.keys() ?? [])].map((u) => new URL(u).pathname));
    for (const p of [...shellRoutes, "/tales/auta-dodo", "/tales/gizo-lion", "/tales/auta-dodo/read", "/data/tales/index.json", "/data/packs.json", "/offline.html", "/manifest.webmanifest", "/icons/icon-192.png"]) {
      expect(cached.has(p), p).toBe(true);
    }
    const woff = fs.readdirSync(path.join(ROOT, "public/fonts")).filter((f) => f.endsWith(".woff2"));
    for (const f of woff) expect(cached.has("/fonts/" + f), f).toBe(true);
  });

  it("every named shell file that is not a prerendered route exists under public/", () => {
    for (const p of ["offline.html", "manifest.webmanifest", "data/tales/index.json", "data/packs.json"]) {
      expect(fs.existsSync(path.join(ROOT, "public", p)), p).toBe(true);
    }
  });

  it("SF-2 closed by MKT 6.9: the block lists 'the 404 page' in the shell, and sw.js precaches /404.html, the file the splat route prerenders", () => {
    expect(block).toMatch(/the 404 page/);
    expect(SRC).toMatch(/"\/404\.html"/);
    expect(fs.existsSync(path.join(ROOT, "src/routes/$.tsx"))).toBe(true);
    expect(ISSUES).toMatch(/IFACE 6\.1 DRIFT SF-2/);
  });
});

describe("iface:service-worker pin: fetch, messages, failure", () => {
  it("a shell URL is served cache first, without a network call", async () => {
    const b = boot();
    await b.lifecycle("install");
    b.fetched.length = 0;
    const res = await b.fetchEvent(new Request(ORIGIN + "/shelf"));
    expect(await (res as Response).text()).toBe("net:/shelf"); // the copy stored on install
    expect(b.fetched).toEqual([]);
  });

  it("another same-origin GET goes to the network first and falls back to the cache", async () => {
    const b = boot();
    const res = await b.fetchEvent(new Request(ORIGIN + "/something-else"));
    expect(await (res as Response).text()).toBe("net:/something-else");
    expect(b.fetched).toHaveLength(1);
  });

  it("a POST, a cross-origin GET and a /_serverFn/ GET are never intercepted", async () => {
    const b = boot();
    expect(await b.fetchEvent(new Request(ORIGIN + "/_serverFn/x", { method: "POST", body: "{}" }))).toBeNull();
    expect(await b.fetchEvent(new Request("https://other.example/a.js"))).toBeNull();
    expect(await b.fetchEvent(new Request(ORIGIN + "/_serverFn/x"))).toBeNull();
  });

  it("a URL with a query string is never stored", async () => {
    const b = boot();
    await (await b.fetchEvent(new Request(ORIGIN + "/something?x=1")) as Response).text();
    const shell = b.store.get("tatsuniya-shell-vdev");
    expect([...(shell?.keys() ?? [])].some((u) => u.includes("?"))).toBe(false);
  });

  it("the only message is { type: 'skip-waiting' }", () => {
    const b = boot();
    b.h.message?.({ data: { type: "other" } });
    expect(b.state.skipped).toBe(false);
    b.h.message?.({ data: { type: "skip-waiting" } });
    expect(b.state.skipped).toBe(true);
    expect(SRC.match(/event\.data\.type === "([^"]+)"/g)).toEqual(['event.data.type === "skip-waiting"']);
  });

  it("activate deletes an old shell cache and keeps a tale pack cache", async () => {
    const b = boot();
    b.store.set("tatsuniya-shell-vold", new Map());
    b.store.set("tatsuniya-tale-auta-dodo-v2", new Map());
    await b.lifecycle("activate");
    expect([...b.store.keys()].sort()).toEqual(["tatsuniya-tale-auta-dodo-v2"]);
  });

  it("an uncached navigation offline answers /offline.html, which links to /", async () => {
    const b = boot();
    await b.lifecycle("install");
    b.state.online = false;
    const req = new Request(ORIGIN + "/not-cached", { headers: {} });
    Object.defineProperty(req, "mode", { value: "navigate" });
    const res = await b.fetchEvent(req);
    expect(await (res as Response).text()).toBe("net:/offline.html");
    expect(read("public/offline.html")).toMatch(/href="\/"/);
  });
});
