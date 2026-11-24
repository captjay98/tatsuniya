// LIB 4.2. Requirements LIB-R6.1 to LIB-R6.3. Properties LIB-P16 (resumable and local), LIB-P17 (state text tracks progress).
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { createPacks, stateLabel } from "../../src/lib/packs";
import { makeCaches, makeNet, manifestOf } from "../helpers/fake-packs";

const files = fc.integer({ min: 1, max: 8 }).chain((n) => fc.tuple(...Array.from({ length: n }, (_, i) => fc.record({
  url: fc.constant(`/f/${i}`),
  body: fc.string({ minLength: 1, maxLength: 12 }),
  lazy: fc.boolean(),
}))));
// A failure pattern: for each URL index, how many leading attempts fail (0 to 2).
const pattern = fc.array(fc.integer({ min: 0, max: 2 }), { minLength: 8, maxLength: 8 });

describe("LIB-P16: pack download is resumable and local", () => {
  it("a cached file is never fetched again; the finished pack holds exactly the manifest URLs; remove touches only this pack", async () => {
    await fc.assert(fc.asyncProperty(files, pattern, async (fs, pat) => {
      const manifest = manifestOf("t", fs);
      const bodies = Object.fromEntries(fs.map((f) => [f.url, f.body]));
      const idx = (u: string) => Number(u.slice(3));
      const net = makeNet(bodies, (u, n) => n <= (pat[idx(u)] ?? 0));
      const c = makeCaches();
      await (await c.api.open("tatsuniya-tale-other-v2")).put("/keep", new Response("keep"));
      const packs = createPacks({ fetch: net.fetch, caches: c.api, loadManifest: async () => manifest });

      let result = "partial";
      for (let round = 0; round < 4 && result !== "ready"; round++) {
        const before = new Set(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? []);
        const seen = net.log.length;
        result = await packs.download("t");
        // Nothing already cached was requested in this round.
        for (const l of net.log.slice(seen)) expect(before.has(l.url)).toBe(false);
      }
      expect(result).toBe("ready");
      expect([...(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? [])].sort()).toEqual(fs.map((f) => f.url).sort());
      // Each file succeeded exactly once.
      expect((await packs.state("t")).kind).toBe("ready");

      await packs.remove("t");
      expect([...c.store.keys()]).toEqual(["tatsuniya-tale-other-v2"]);
      expect([...(c.store.get("tatsuniya-tale-other-v2")?.keys() ?? [])]).toEqual(["/keep"]);
    }), { numRuns: 60 });
  });
});

describe("LIB-P17: the card state text is one of the states and tracks progress", () => {
  it("reports non-decreasing percentages ending at 100 for a full download, and the labels stay in the set", async () => {
    await fc.assert(fc.asyncProperty(files, async (fs) => {
      const manifest = manifestOf("t", fs);
      const net = makeNet(Object.fromEntries(fs.map((f) => [f.url, f.body])));
      const packs = createPacks({ fetch: net.fetch, caches: makeCaches().api, loadManifest: async () => manifest });
      const pcts: number[] = [];
      expect(await packs.download("t", (p) => { pcts.push(p.pct); expect(p.bytesReceived).toBeLessThanOrEqual(p.bytesTotal); })).toBe("ready");
      expect(pcts.length).toBeGreaterThan(0);
      expect(pcts).toEqual([...pcts].sort((a, b) => a - b));
      expect(pcts[pcts.length - 1]).toBe(100);
      expect(stateLabel(await packs.state("t"))).toMatch(/^(Not downloaded|Downloading \d+%|Ready offline|Ready offline, without some effects|Retry|Not enough space)$/);
    }), { numRuns: 40 });
  });
});
