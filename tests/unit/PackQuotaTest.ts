// LIB 4.3. Requirements LIB-R6.6, LIB-R6.7. Property LIB-P18.
import { describe, expect, it } from "vitest";
import { createPacks, stateLabel } from "../../src/lib/packs";
import { makeCaches, makeNet, manifestOf } from "../helpers/fake-packs";

const FILES = [
  { url: "/data/tales/t.json", body: "tale-json" },
  { url: "/art/t/1.webp", body: "plate-one", kind: "plate" as const },
];
const BODIES = Object.fromEntries(FILES.map((f) => [f.url, f.body]));
const manifest = manifestOf("t", FILES);

describe("full storage (LIB-R6.6)", () => {
  it("a quota error on a write returns no-space, shows Not enough space and leaves another pack intact", async () => {
    const c = makeCaches({ failPutFor: (cache, url) => cache === "tatsuniya-tale-t-v2" && url === "/art/t/1.webp" });
    await (await c.api.open("tatsuniya-tale-other-v2")).put("/o.json", new Response("other"));
    const net = makeNet(BODIES);
    const packs = createPacks({ fetch: net.fetch, caches: c.api, loadManifest: async () => manifest });
    expect(await packs.download("t")).toBe("no-space");
    const s = await packs.state("t");
    expect(s.kind).toBe("no-space");
    expect(stateLabel(s)).toBe("Not enough space");
    expect([...(c.store.get("tatsuniya-tale-other-v2")?.keys() ?? [])]).toEqual(["/o.json"]);
    expect((await (await c.api.open("tatsuniya-tale-other-v2")).match("/o.json"))?.status).toBe(200);
  });

  it("stops at the first quota error: no further file is fetched", async () => {
    const c = makeCaches({ failPutFor: (_c, url) => url === "/data/tales/t.json" });
    const net = makeNet(BODIES);
    const packs = createPacks({ fetch: net.fetch, caches: c.api, loadManifest: async () => manifest });
    expect(await packs.download("t")).toBe("no-space");
    expect(net.count("/art/t/1.webp")).toBe(0);
  });

  it("checks the estimate first and writes nothing when the pack cannot fit", async () => {
    const c = makeCaches();
    const net = makeNet(BODIES);
    const packs = createPacks({
      fetch: net.fetch, caches: c.api, loadManifest: async () => manifest,
      storage: { estimate: async () => ({ quota: 1000, usage: 990 }) },
    });
    expect(await packs.download("t")).toBe("no-space");
    expect(net.log).toEqual([]);
    expect(c.store.size).toBe(0);
  });

  it("downloads when the estimate has room, and when no estimate exists", async () => {
    for (const storage of [{ estimate: async () => ({ quota: 1e9, usage: 0 }) }, undefined, { estimate: async () => { throw new Error("denied"); } }]) {
      const c = makeCaches();
      const packs = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => manifest, storage });
      expect(await packs.download("t")).toBe("ready");
    }
  });

  it("treats a missing or denied Cache Storage as no space, without throwing", async () => {
    const none = createPacks({ fetch: makeNet(BODIES).fetch, caches: undefined, loadManifest: async () => manifest });
    expect(await none.download("t")).toBe("no-space");
    const denied = createPacks({
      fetch: makeNet(BODIES).fetch, loadManifest: async () => manifest,
      caches: { open: async () => { throw Object.assign(new Error("denied"), { name: "SecurityError" }); }, keys: async () => [], delete: async () => false },
    });
    expect(await denied.download("t")).toBe("no-space");
  });

  it("a network failure is not a space failure", async () => {
    const c = makeCaches();
    const packs = createPacks({ fetch: makeNet(BODIES, () => true).fetch, caches: c.api, loadManifest: async () => manifest });
    expect(await packs.download("t")).toBe("retry");
    expect((await packs.state("t")).kind).not.toBe("no-space");
  });
});

describe("persistent storage (LIB-R6.7)", () => {
  const mk = (calls: string[], persisted = false, persistResult = true) => {
    const c = makeCaches();
    return createPacks({
      fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => manifest,
      storage: { persisted: async () => { calls.push("persisted"); return persisted; }, persist: async () => { calls.push("persist"); return persistResult; } },
    });
  };

  it("asks once the first time a pack is requested, not at creation or on state()", async () => {
    const calls: string[] = [];
    const packs = mk(calls);
    await packs.state("t");
    expect(calls).toEqual([]);
    await packs.download("t");
    expect(calls.filter((x) => x === "persist")).toHaveLength(1);
  });

  it("does not ask again on a second download or a retry", async () => {
    const calls: string[] = [];
    const packs = mk(calls);
    await packs.download("t");
    await packs.remove("t");
    await packs.download("t");
    expect(calls.filter((x) => x === "persist")).toHaveLength(1);
  });

  it("does not ask when storage is already persistent", async () => {
    const calls: string[] = [];
    await mk(calls, true).download("t");
    expect(calls).not.toContain("persist");
  });

  it("a denied or throwing request never stops the download", async () => {
    const c = makeCaches();
    const denied = createPacks({ fetch: makeNet(BODIES).fetch, caches: c.api, loadManifest: async () => manifest, storage: { persist: async () => false } });
    expect(await denied.download("t")).toBe("ready");
    const boom = createPacks({ fetch: makeNet(BODIES).fetch, caches: makeCaches().api, loadManifest: async () => manifest, storage: { persist: async () => { throw new Error("no"); } } });
    expect(await boom.download("t")).toBe("ready");
  });
});
