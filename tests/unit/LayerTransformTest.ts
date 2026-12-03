import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { layerTransformStyle } from "../../src/stage/layers.js";
import { validateTale } from "../../src/lib/tale-schema.js";

// 3 Dec 2026 double-Dodo fix: the lair plate was re-rendered with an empty lair and a narrower arch, so the committed
// lair-creature cutout (304x296 at +836+182 in the 1376x768 canvas) is placed by a layer `transform` in the tale data
// (plate pixels). PL-3: the transformed figure must sit inside the arch interior (x 777-973) with its feet at the floor.
const root = path.resolve(__dirname, "../..");
const tale = JSON.parse(readFileSync(path.join(root, "public/data/tales/auta-dodo.json"), "utf8"));
const layer = tale.scenes.lair.layers.find((l: any) => l.id === "dodo-lair");

describe("layer transform", () => {
  it("turns a transform into CSS in plate fractions, scaling about its origin", () => {
    const s = layerTransformStyle({ dx: -137.6, dy: 76.8, scale: 0.5, ox: 688, oy: 384 });
    expect(s).toEqual({ transformOrigin: "50% 50%", transform: "translate(-10%, 10%) scale(0.5)" });
    expect(layerTransformStyle(undefined)).toBeNull();
    expect(layerTransformStyle({ dx: Number.NaN, dy: 0, scale: 1, ox: 0, oy: 0 })).toBeNull();
  });

  it("the tale schema accepts the transform on a layer", () => {
    expect(layer.transform).toBeTruthy();
    expect(JSON.stringify(validateTale(tale))).not.toMatch(/transform/);
  });

  it("PL-3: the transformed lair cutout sits inside the arch and its feet land on the floor", async () => {
    const t = layer.transform;
    const { data, info } = await sharp(path.join(root, "public", layer.src)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    for (let y = 0; y < info.height; y++) for (let x = 0; x < info.width; x++) {
      if ((data[(y * info.width + x) * 4 + 3] ?? 0) > 16) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    }
    const f = (v: number, o: number) => o + (v - o) * t.scale;
    const box = { x0: f(x0, t.ox) + t.dx, x1: f(x1, t.ox) + t.dx, y0: f(y0, t.oy) + t.dy, y1: f(y1, t.oy) + t.dy };
    // arch interior x 777-973 (a 12 px tolerance for a reaching hand), floor about y 520
    expect(box.x0).toBeGreaterThanOrEqual(765);
    expect(box.x1).toBeLessThanOrEqual(985);
    expect(box.y1).toBeGreaterThanOrEqual(505);
    expect(box.y1).toBeLessThanOrEqual(525);
  });

  it("the compound and lair alt text describe the horned beast, not an ogre, skeleton or gaunt humanoid", () => {
    for (const id of ["compound", "lair"]) {
      expect(tale.scenes[id].alt).not.toMatch(/gaunt|night-ogre|ogre|skeleton/i);
      expect(tale.scenes[id].alt).toMatch(/horn/i);
    }
  });
});
