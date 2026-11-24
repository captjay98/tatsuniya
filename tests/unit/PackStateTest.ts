// LIB 4.2. Requirements LIB-R6.1 to LIB-R6.3, LIB-R6.5. Properties LIB-P16, LIB-P17. docs/interfaces.md 7.2.
import { describe, expect, it } from "vitest";
import { createPacks, packCacheName, stateLabel, formatMB } from "../../src/lib/packs";
import { makeCaches, makeNet, manifestOf } from "../helpers/fake-packs";

const FILES = [
  { url: "/data/tales/t.json", body: "tale-json" },
  { url: "/art/t/1.webp", body: "plate-one", kind: "plate" as const },
  { url: "/art/t/fx.webm", body: "clip-bytes", kind: "clip" as const, lazy: true },
];
const BODIES = Object.fromEntries(FILES.map((f) => [f.url, f.body]));

function setup(opts: { fail?: (u: string, n: number) => boolean; bodies?: Record<string, string> } = {}) {
  const c = makeCaches();
  const net = makeNet(opts.bodies ?? BODIES, opts.fail);
  const manifest = manifestOf("t", FILES);
  const packs = createPacks({ fetch: net.fetch, caches: c.api, loadManifest: async () => manifest });
  return { c, net, manifest, packs };
}

describe("card state text (one of the five, never colour alone)", () => {
  it("names each state in words", () => {
    expect(stateLabel({ kind: "not-downloaded" })).toBe("Not downloaded");
    expect(stateLabel({ kind: "downloading", pct: 42 })).toBe("Downloading 42%");
    expect(stateLabel({ kind: "ready" })).toBe("Ready offline");
    expect(stateLabel({ kind: "partial" })).toBe("Ready offline, without some effects");
    expect(stateLabel({ kind: "retry" })).toBe("Retry");
    expect(stateLabel({ kind: "no-space" })).toBe("Not enough space");
  });
  it("formats the size on the card in MB", () => {
    expect(formatMB(8_000_000)).toBe("8.0 MB");
    expect(formatMB(250_000)).toBe("0.3 MB");
  });
  it("names the cache after the tale (docs/interfaces.md 7.1)", () => {
    expect(packCacheName("auta-dodo")).toBe("tatsuniya-tale-auta-dodo-v2");
  });
});

describe("state(slug)", () => {
  it("is not downloaded with nothing cached, and for a tale the manifest does not list", async () => {
    const { packs } = setup();
    expect((await packs.state("t")).kind).toBe("not-downloaded");
    expect((await packs.state("other")).kind).toBe("not-downloaded");
  });

  it("is ready after a full download, with every manifest URL cached and the MB cached", async () => {
    const { packs, c, manifest } = setup();
    expect(await packs.download("t")).toBe("ready");
    const s = await packs.state("t");
    expect(s.kind).toBe("ready");
    expect(s.cachedBytes).toBe(manifest.packs.t?.bytes);
    expect([...(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? [])].sort()).toEqual(FILES.map((f) => f.url).sort());
  });

  it("is partial (still readable) when only a lazy file is missing, and says so", async () => {
    const { packs } = setup({ fail: (u) => u.endsWith(".webm") });
    expect(await packs.download("t")).toBe("partial");
    expect((await packs.state("t")).kind).toBe("partial");
  });

  it("is retry when a core file is missing, and a retry fetches only what is missing", async () => {
    const { packs, net } = setup({ fail: (u, n) => u === "/art/t/1.webp" && n === 1 });
    expect(await packs.download("t")).toBe("retry");
    expect((await packs.state("t")).kind).toBe("retry");
    expect(await packs.download("t")).toBe("ready");
    expect(net.count("/data/tales/t.json")).toBe(1);
    expect(net.count("/art/t/fx.webm")).toBe(1);
    expect(net.count("/art/t/1.webp")).toBe(2);
    expect((await packs.state("t")).kind).toBe("ready");
  });

  it("shows Downloading n% while a download runs and reaches 100", async () => {
    const { packs } = setup();
    const seen: number[] = [];
    let mid = "";
    const p = packs.download("t", (pr) => {
      seen.push(pr.pct);
      void packs.state("t").then((s) => { if (s.kind === "downloading") mid = stateLabel(s); });
    });
    await p;
    expect(seen[seen.length - 1]).toBe(100);
    expect(seen).toEqual([...seen].sort((a, b) => a - b));
    expect(mid).toMatch(/^Downloading \d+%$/);
  });

  it("a cancelled download keeps what it has and reads as retry", async () => {
    const { packs } = setup();
    const ctl = new AbortController();
    const r = await packs.download("t", (pr) => { if (pr.filesDone === 1) ctl.abort(); }, ctl.signal);
    expect(r).toBe("partial");
    expect((await packs.state("t")).kind).toBe("retry");
  });
});

describe("remove(slug)", () => {
  it("deletes only that tale's cache", async () => {
    const { packs, c } = setup();
    await packs.download("t");
    await (await c.api.open("tatsuniya-tale-other-v2")).put("/x", new Response("x"));
    await (await c.api.open("tatsuniya-shell-vabc")).put("/y", new Response("y"));
    await packs.remove("t");
    expect([...c.store.keys()].sort()).toEqual(["tatsuniya-shell-vabc", "tatsuniya-tale-other-v2"]);
    expect((await packs.state("t")).kind).toBe("not-downloaded");
  });
});

describe("S-4: a changed file reaches a reader who already has the pack", () => {
  it("refetches a cached file whose size no longer matches the manifest, and keeps the matching ones", async () => {
    const { packs, c, net } = setup();
    await packs.download("t");
    // The tale was corrected: the manifest now lists a new size for the tale JSON.
    const fixed = "tale-json-corrected";
    const manifest = manifestOf("t", [{ url: "/data/tales/t.json", body: fixed }, ...FILES.slice(1)]);
    const net2 = makeNet({ ...BODIES, "/data/tales/t.json": fixed });
    const packs2 = createPacks({ fetch: net2.fetch, caches: c.api, loadManifest: async () => manifest });
    expect((await packs2.state("t")).stale).toBe(true);
    expect(await packs2.download("t")).toBe("ready");
    expect(net2.count("/data/tales/t.json")).toBe(1);
    expect(net2.count("/art/t/1.webp")).toBe(0);
    expect(await (await (await c.api.open("tatsuniya-tale-t-v2")).match("/data/tales/t.json"))?.text()).toBe(fixed);
    expect((await packs2.state("t")).stale).toBe(false);
    expect(net.log.length).toBe(3);
  });

  it("deletes a cached file the manifest no longer lists (LIB-P16)", async () => {
    const { packs, c } = setup();
    await packs.download("t");
    const manifest = manifestOf("t", FILES.slice(0, 2));
    const packs2 = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => manifest });
    expect(await packs2.download("t")).toBe("ready");
    expect([...(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? [])].sort()).toEqual(FILES.slice(0, 2).map((f) => f.url).sort());
  });

  it("reports partial-less not-ready when the manifest cannot be loaded (nothing is cached)", async () => {
    const c = makeCaches();
    const packs = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => null });
    expect(await packs.download("t")).toBe("retry");
    expect(c.store.size).toBe(0);
  });

  it("asks the network, not the service worker's cache, for every file (cache: reload)", async () => {
    const { packs, net } = setup();
    await packs.download("t");
    expect(net.log.every((l) => l.cache === "reload")).toBe(true);
  });
});

describe("review round 3: download result and the list state() reads", () => {
  it("returns retry, not partial, when a core file fails (the card then says Retry, matching state)", async () => {
    const { packs } = setup({ fail: (u) => u === "/art/t/1.webp" });
    expect(await packs.download("t")).toBe("retry");
    expect((await packs.state("t")).kind).toBe("retry");
  });

  it("returns partial only when every core file is cached and a lazy one failed", async () => {
    const { packs } = setup({ fail: (u) => u.endsWith(".webm") });
    expect(await packs.download("t")).toBe("partial");
  });

  it("a cancel still returns partial (the 4.2 contract), while the card reads Retry from state()", async () => {
    const { packs } = setup();
    const ctl = new AbortController();
    expect(await packs.download("t", (pr) => { if (pr.filesDone === 1) ctl.abort(); }, ctl.signal)).toBe("partial");
    expect((await packs.state("t")).kind).toBe("retry");
  });

  it("state() reads the fresh list, not the copy the service worker cached at install", async () => {
    const c = makeCaches();
    const old = manifestOf("t", FILES);
    const fixed = "tale-json-corrected";
    const fresh = manifestOf("t", [{ url: "/data/tales/t.json", body: fixed }, ...FILES.slice(1)]);
    const asked: boolean[] = [];
    const seed = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => old });
    expect(await seed.download("t")).toBe("ready");
    // The shell cache still holds the old packs.json (fresh=false); the network has the corrected one (fresh=true).
    const packs = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async (f) => { asked.push(f); return f ? fresh : old; } });
    const s = await packs.state("t");
    expect(asked[0]).toBe(true);
    expect(s.stale).toBe(true);
    expect(s.totalBytes).toBe(fresh.packs.t?.bytes);
  });

  it("state() asks the network once and reuses that list for later cards", async () => {
    const { c } = setup();
    const asked: boolean[] = [];
    const manifest = manifestOf("t", FILES);
    const packs = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async (f) => { asked.push(f); return manifest; } });
    await packs.state("t");
    await packs.state("t");
    await packs.state("other");
    expect(asked).toEqual([true]);
  });

  it("state() falls back to the cached list when the network list cannot be had (offline)", async () => {
    const { c } = setup();
    const manifest = manifestOf("t", FILES);
    const seed = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => manifest });
    await seed.download("t");
    const packs = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async (f) => (f ? null : manifest) });
    expect((await packs.state("t")).kind).toBe("ready");
  });
});
