// CORP 5.1. Property CORP-P15; requirements CORP-R8.1 to R8.5. The scene rule has no cap, and a count outside
// the 5 to 9 guideline only warns.
import { describe, expect, it } from "vitest";
import fc from "fast-check";
import { checkScenes, GUIDELINE } from "../../scripts/lib/scene-rules.mjs";

function makeTale(n: number, per: number) {
  const scenes: Record<string, any> = {};
  const beats: any[] = [];
  for (let i = 1; i <= n; i++) {
    scenes[`s${i}`] = { id: `s${i}`, artSize: { w: 1376, h: 768 }, reason: "location" };
    for (let k = 0; k < per; k++) beats.push({ n: beats.length + 1, sceneId: `s${i}` });
  }
  return { scenes, beats };
}

describe("CORP-P15: scene rule", () => {
  it("any scene count passes without a fault; only a count outside the guideline warns, and a monster tale has no upper bound", () => {
    fc.assert(
      fc.property(fc.integer({ min: 1, max: 60 }), fc.integer({ min: 1, max: 4 }), fc.boolean(), (n, per, monster) => {
        const r = checkScenes(makeTale(n, per), { paragraphCount: n + 1, monster });
        expect(r.faults).toEqual([]);
        const outside = n < GUIDELINE.min || (!monster && n > GUIDELINE.max);
        expect(r.warnings.length).toBe(outside ? 1 : 0);
      }),
    );
  });

  it("a beat naming a missing scene, an unused scene, a scene per paragraph and a wrong artSize each fail with the key named", () => {
    fc.assert(
      fc.property(fc.integer({ min: 3, max: 20 }), fc.nat(), (n, pick) => {
        const i = (pick % n) + 1;
        const missing = makeTale(n, 2);
        missing.beats[pick % missing.beats.length].sceneId = "nowhere";
        expect(checkScenes(missing, {}).faults.map((f: any) => f.path)).toContain(`beats.${pick % missing.beats.length}.sceneId`);

        const unused = makeTale(n, 2);
        unused.scenes.extra = { id: "extra", artSize: { w: 1376, h: 768 }, reason: "location" };
        expect(checkScenes(unused, {}).faults.map((f: any) => f.path)).toContain("scenes.extra");

        expect(checkScenes(makeTale(n, 2), { paragraphCount: n }).faults.map((f: any) => f.path)).toContain("scenes");

        const wide = makeTale(n, 2);
        wide.scenes[`s${i}`].artSize = { w: 1376, h: 769 };
        expect(checkScenes(wide, {}).faults.map((f: any) => f.path)).toContain(`scenes.s${i}.artSize`);
      }),
    );
  });

  it("a scene entered by a change and carrying no reason fails naming scenes.<id>.reason", () => {
    fc.assert(
      fc.property(fc.integer({ min: 2, max: 20 }), fc.nat(), (n, pick) => {
        const t = makeTale(n, 2);
        const i = (pick % (n - 1)) + 2;
        delete t.scenes[`s${i}`].reason;
        expect(checkScenes(t, {}).faults.map((f: any) => f.path)).toContain(`scenes.s${i}.reason`);
      }),
    );
  });
});
