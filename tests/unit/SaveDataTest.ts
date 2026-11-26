// LIB 4.5. Requirements LIB-R8.4, LIB-R6.1. Property LIB-P22 (download includes clips and respects data saving).
import { describe, expect, it } from "vitest";
import { createPacks } from "../../src/lib/packs";
import { askBeforeClips, clipBytes } from "../../src/lib/lazy-plan";
import { makeCaches, makeNet, manifestOf } from "../helpers/fake-packs";

const FILES = [
  { url: "/data/tales/t.json", body: "tale-json" },
  { url: "/art/t/1.webp", body: "plate-one", kind: "plate" as const },
  { url: "/art/t/fx.webm", body: "clip-bytes", kind: "clip" as const, lazy: true },
  { url: "/art/t/fx.png", body: "poster", kind: "poster" as const },
];
const BODIES = Object.fromEntries(FILES.map((f) => [f.url, f.body]));

function setup(saveData: boolean) {
  const c = makeCaches();
  const net = makeNet(BODIES);
  const manifest = manifestOf("t", FILES);
  const packs = createPacks({ fetch: net.fetch, caches: c.api, loadManifest: async () => manifest, saveData: () => saveData });
  return { c, net, manifest, packs };
}

describe("askBeforeClips (LIB-R8.4)", () => {
  it("asks only when the browser says data saving is on", () => {
    expect(askBeforeClips({ saveData: true })).toBe(true);
    expect(askBeforeClips({ saveData: false })).toBe(false);
    expect(askBeforeClips({})).toBe(false);
    expect(askBeforeClips(undefined)).toBe(false);
  });
  it("sums the clip bytes of a pack so the question can name the size", () => {
    const m = manifestOf("t", FILES);
    expect(clipBytes(m.packs.t?.files ?? [])).toBe(new TextEncoder().encode("clip-bytes").length);
    expect(clipBytes([])).toBe(0);
  });
});

describe("download with data saving on (LIB-P22)", () => {
  it("never fetches or stores a clip without the answer, and the pack reads partial", async () => {
    const { packs, net, c } = setup(true);
    expect(await packs.download("t")).toBe("partial");
    expect(net.count("/art/t/fx.webm")).toBe(0);
    expect([...(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? [])]).not.toContain("/art/t/fx.webm");
    expect([...(c.store.get("tatsuniya-tale-t-v2")?.keys() ?? [])]).toContain("/art/t/fx.png");
  });
  it("includes the clips once the reader said yes", async () => {
    const { packs, net } = setup(true);
    expect(await packs.download("t", undefined, undefined, { includeClips: true })).toBe("ready");
    expect(net.count("/art/t/fx.webm")).toBe(1);
  });
  it("with data saving off the clips are part of the download as before", async () => {
    const { packs, net } = setup(false);
    expect(await packs.download("t")).toBe("ready");
    expect(net.count("/art/t/fx.webm")).toBe(1);
  });
  it("a cached lazy file causes no request on the next download (LIB-R8.5)", async () => {
    const { packs, net } = setup(false);
    await packs.download("t");
    const seen = net.log.length;
    expect(await packs.download("t")).toBe("ready");
    expect(net.log.length).toBe(seen);
  });
});
