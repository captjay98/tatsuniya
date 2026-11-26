// LIB 4.5. Requirements LIB-R8.1, LIB-R8.2, LIB-R8.6. Property LIB-P20 (lazy files are lazy).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { clipMode, dueLazy, isLazyKind, type LazyEntry } from "../../src/lib/lazy-plan";

const kinds = ["json", "plate", "layer", "sprite", "shader", "clip", "poster", "scan", "audio"] as const;
const entries = fc.array(
  fc.record({ url: fc.string({ minLength: 1, maxLength: 6 }), kind: fc.constantFrom("sprite", "shader", "clip"), beat: fc.integer({ min: 1, max: 40 }) }),
  { maxLength: 30 },
);

describe("LIB-P20: lazy files are lazy", () => {
  it("lazy is exactly sprite, shader and clip, in every shipped pack list", () => {
    for (const k of kinds) expect(isLazyKind(k)).toBe(k === "sprite" || k === "shader" || k === "clip");
    const packs = JSON.parse(readFileSync("public/data/packs.json", "utf8")) as { packs: Record<string, { files: { kind: (typeof kinds)[number]; lazy: boolean }[] }> };
    for (const p of Object.values(packs.packs)) for (const f of p.files) expect(f.lazy).toBe(isLazyKind(f.kind));
  });

  it("nothing is due before the first gesture", () => {
    fc.assert(fc.property(entries, fc.integer({ min: 1, max: 40 }), fc.integer({ min: 0, max: 5 }), (es, cur, ahead) => {
      expect(dueLazy(es as LazyEntry[], cur, ahead, false)).toEqual([]);
    }), { seed: 20 });
  });

  it("after a gesture exactly the files from this beat to lazyAheadBeats ahead are due", () => {
    fc.assert(fc.property(entries, fc.integer({ min: 1, max: 40 }), fc.integer({ min: 0, max: 5 }), (es, cur, ahead) => {
      const due = dueLazy(es as LazyEntry[], cur, ahead, true);
      const want = (es as LazyEntry[]).filter((e) => e.beat >= cur && e.beat <= cur + ahead);
      expect(due).toEqual(want);
      for (const e of due) expect(e.beat - cur).toBeLessThanOrEqual(ahead);
    }), { seed: 20 });
  });

  it("a non-lazy kind is never returned", () => {
    expect(dueLazy([{ url: "/a.webp", kind: "plate", beat: 1 }, { url: "/a.webm", kind: "clip", beat: 1 }], 1, 2, true).map((e) => e.url)).toEqual(["/a.webm"]);
  });

  it("clips play only after a gesture, outside Gentle and reduced motion; otherwise poster or nothing", () => {
    fc.assert(fc.property(fc.boolean(), fc.boolean(), fc.boolean(), (gentle, reduced, gesture) => {
      const m = clipMode({ gentle, reducedMotion: reduced, gestureSeen: gesture });
      if (!gesture) expect(m).toBe("none");
      else if (gentle || reduced) expect(m).toBe("poster");
      else expect(m).toBe("play");
    }), { seed: 20 });
  });
});
